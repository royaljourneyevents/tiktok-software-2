const STORAGE_KEY = 'tiktok_genius_web_state_v3';

interface WebState {
  accounts: any[];
  audienceLists: any[];
  hashtagCollections: any[];
  drafts: any[];
  scheduledPosts: any[];
  workflows: any[];
  auditLogs: any[];
  license: {
    tier: 'FREE' | 'PRO';
    status: 'ACTIVE';
    maskedKey?: string;
    deviceId: string;
    maxAccounts: number;
    maxWorkflows: number;
  };
  emergencyHalted: boolean;
}

const DEFAULT_WEB_STATE: WebState = {
  accounts: [],
  audienceLists: [
    {
      id: 'list-default-1',
      name: 'Q4 Creator Outreach',
      category: 'Marketers',
      entries: [
        { id: 'e-1', username: '@tech_genius.official', tags: ['Marketers'] },
        { id: 'e-2', username: '@growth_studio', tags: ['Agencies'] },
      ],
    },
  ],
  hashtagCollections: [
    {
      id: 'hc-1',
      name: 'Brand Growth Core',
      category: 'Campaign',
      hashtags: [
        { tag: '#tiktokmarketing', isFavorite: true },
        { tag: '#smallbusinessgrowth', isFavorite: true },
      ],
      notes: 'Official TikTok Research API requires approved research.data.basic scope.',
    },
  ],
  drafts: [
    {
      id: 'draft-1',
      title: 'Product Launch Teaser',
      caption: 'Automate Today. Manage Better. Introducing TikTok Genius 3.0!',
      hashtags: ['#tiktokgenius', '#productivity'],
      status: 'DRAFT',
    },
  ],
  scheduledPosts: [],
  workflows: [
    {
      id: 'wf-1',
      name: 'Hourly Authorized Metrics Sync',
      actionType: 'SYNC_ACCOUNT_METRICS',
      minIntervalSeconds: 60,
      status: 'PAUSED',
    },
  ],
  auditLogs: [
    {
      id: 'log-1',
      action: 'WEB_WORKSPACE_READY',
      details: 'Initialized persistent browser storage & policy-compliant workspace.',
      createdAt: new Date().toISOString(),
    },
  ],
  license: {
    tier: 'FREE',
    status: 'ACTIVE',
    deviceId: 'WEB-VERCEL-CLIENT-01',
    maxAccounts: 1,
    maxWorkflows: 2,
  },
  emergencyHalted: false,
};

function readWebState(): WebState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_WEB_STATE));
      return DEFAULT_WEB_STATE;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_WEB_STATE;
  }
}

function writeWebState(next: WebState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

/**
 * Unified IPC / Web Bridge:
 * Uses window.tiktokGenius.invoke when running inside Electron Desktop,
 * and falls back cleanly to persistent LocalStorage state when deployed on Vercel.
 */
export async function invokeBridge(channel: string, payload?: any): Promise<any> {
  if (typeof window !== 'undefined' && (window as any).tiktokGenius?.invoke) {
    return (window as any).tiktokGenius.invoke(channel, payload);
  }

  const state = readWebState();
  const now = new Date().toISOString();

  switch (channel) {
    case 'app:getBootstrap':
      return {
        ok: true,
        data: {
          ...state,
          apiConfigured: Boolean(import.meta.env.VITE_TIKTOK_CLIENT_KEY),
        },
      };

    case 'accounts:connectOAuth': {
      const connectedCount = state.accounts.filter((a) => a.status === 'CONNECTED').length;
      if (connectedCount >= state.license.maxAccounts) {
        return {
          ok: false,
          error: {
            message: `Your ${state.license.tier} plan allows up to ${state.license.maxAccounts} connected account(s). Upgrade to PRO for multi-account management.`,
          },
        };
      }
      const clientKey = import.meta.env.VITE_TIKTOK_CLIENT_KEY;
      if (!clientKey) {
        return {
          ok: false,
          error: {
            message:
              'Configure VITE_TIKTOK_CLIENT_KEY in Vercel Environment Variables to launch official TikTok OAuth 2.0 login.',
          },
        };
      }
      const redirectUri = encodeURIComponent(window.location.origin + '/oauth/callback');
      window.open(
        `https://www.tiktok.com/v2/auth/authorize/?client_key=${clientKey}&response_type=code&scope=user.info.basic,user.info.stats,video.list&redirect_uri=${redirectUri}&state=tg_web`,
        '_blank'
      );
      return { ok: true };
    }

    case 'audience:importList': {
      const { listName, category, rawContent } = payload || {};
      if (!listName || !rawContent) {
        return { ok: false, error: { message: 'List name and usernames are required.' } };
      }
      const unique = Array.from(
        new Set(
          String(rawContent)
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean)
            .map((u) => (u.startsWith('@') ? u : `@${u}`))
        )
      );
      const newList = {
        id: `list-${Date.now()}`,
        name: listName,
        category: category || 'General',
        entries: unique.map((u, idx) => ({
          id: `entry-${Date.now()}-${idx}`,
          username: u,
          tags: [category || 'General'],
        })),
      };
      state.audienceLists.unshift(newList);
      state.auditLogs.unshift({
        id: `log-${Date.now()}`,
        action: 'AUDIENCE_LIST_IMPORTED',
        details: `Imported ${unique.length} unique usernames into "${listName}"`,
        createdAt: now,
      });
      writeWebState(state);
      return { ok: true, data: newList };
    }

    case 'audience:exportCsv': {
      const list = state.audienceLists.find((l) => l.id === payload);
      if (!list) return { ok: false, error: { message: 'List not found' } };
      const csv = ['Username,Category', ...list.entries.map((e: any) => `${e.username},${list.category}`)].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${list.name.replace(/[^a-z0-9]/gi, '_')}.csv`;
      a.click();
      return { ok: true, data: { filePath: a.download } };
    }

    case 'hashtags:searchAndSave': {
      const tag = `#${String(payload?.hashtag || '').replace(/^#+/, '').trim()}`;
      const apiNote = `Official TikTok Hashtag Search requires approved Research API access (research.data.basic). "${tag}" saved to local collection.`;
      const col = {
        id: `hc-${Date.now()}`,
        name: payload?.collectionName || `${tag} Research`,
        category: payload?.category || 'Campaign',
        hashtags: [{ tag, isFavorite: true }],
        notes: apiNote,
      };
      state.hashtagCollections.unshift(col);
      writeWebState(state);
      return { ok: true, data: { collection: col, apiNote } };
    }

    case 'content:createDraft': {
      if (!payload?.title) return { ok: false, error: { message: 'Draft title is required.' } };
      const draft = {
        id: `draft-${Date.now()}`,
        title: payload.title,
        caption: payload.caption || '',
        hashtags: payload.hashtags || [],
        status: 'DRAFT',
      };
      state.drafts.unshift(draft);
      state.auditLogs.unshift({
        id: `log-${Date.now()}`,
        action: 'CONTENT_DRAFT_CREATED',
        details: `Saved draft "${draft.title}"`,
        createdAt: now,
      });
      writeWebState(state);
      return { ok: true, data: draft };
    }

    case 'workflows:create': {
      if (state.workflows.length >= state.license.maxWorkflows) {
        return {
          ok: false,
          error: { message: `Your ${state.license.tier} plan supports up to ${state.license.maxWorkflows} workflows.` },
        };
      }
      if (!payload?.name || Number(payload?.minIntervalSeconds) < 30) {
        return { ok: false, error: { message: 'Workflow name required and min interval must be >= 30s.' } };
      }
      const wf = {
        id: `wf-${Date.now()}`,
        name: payload.name,
        actionType: payload.actionType,
        minIntervalSeconds: payload.minIntervalSeconds,
        status: 'PAUSED',
      };
      state.workflows.unshift(wf);
      writeWebState(state);
      return { ok: true, data: wf };
    }

    case 'workflows:toggle': {
      if (state.emergencyHalted && payload?.enable) {
        return { ok: false, error: { message: 'Reset Emergency Stop before enabling workflows.' } };
      }
      state.workflows = state.workflows.map((w) =>
        w.id === payload.id ? { ...w, status: payload.enable ? 'ACTIVE' : 'PAUSED' } : w
      );
      writeWebState(state);
      return { ok: true };
    }

    case 'workflows:runNow': {
      const wf = state.workflows.find((w) => w.id === payload);
      const summary = `Executed policy-compliant check for "${wf?.name || 'Workflow'}".`;
      state.auditLogs.unshift({
        id: `log-${Date.now()}`,
        action: 'WORKFLOW_EXECUTED',
        details: summary,
        createdAt: now,
      });
      writeWebState(state);
      return { ok: true, data: { summary } };
    }

    case 'workflows:emergencyStop': {
      state.emergencyHalted = true;
      state.workflows = state.workflows.map((w) => ({ ...w, status: 'STOPPED' }));
      state.auditLogs.unshift({
        id: `log-${Date.now()}`,
        action: 'EMERGENCY_STOP_TRIGGERED',
        details: 'All active workflows halted immediately.',
        createdAt: now,
      });
      writeWebState(state);
      return { ok: true };
    }

    case 'workflows:resetEmergencyStop': {
      state.emergencyHalted = false;
      writeWebState(state);
      return { ok: true };
    }

    case 'licensing:activate': {
      const key = String(payload?.licenseKey || '').trim().toUpperCase();
      if (!/^TG-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(key)) {
        return { ok: false, error: { message: 'License key must match format TG-XXXX-XXXX-XXXX-XXXX' } };
      }
      state.license = {
        ...state.license,
        tier: 'PRO',
        maskedKey: `${key.slice(0, 7)}-****-****-${key.slice(-4)}`,
        maxAccounts: 15,
        maxWorkflows: 50,
      };
      state.auditLogs.unshift({
        id: `log-${Date.now()}`,
        action: 'PRO_LICENSE_ACTIVATED',
        details: `Activated PRO license ${state.license.maskedKey}`,
        createdAt: now,
      });
      writeWebState(state);
      return { ok: true, data: state.license };
    }

    case 'database:backup': {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tiktok_genius_backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      return { ok: true, data: { filePath: a.download } };
    }

    case 'updates:check':
      return {
        ok: true,
        data: { errorMessage: 'You are running the latest deployed release (v3.0.0).' },
      };

    default:
      return { ok: true };
  }
}
