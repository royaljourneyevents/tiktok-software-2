import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  UserCheck,
  Users,
  Hash,
  BarChart3,
  MessageSquareHeart,
  Mail,
  Video,
  Workflow,
  Sliders,
  Crown,
  HelpCircle,
  ShieldCheck,
  AlertTriangle,
  OctagonAlert,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';
import { BRAND, SUPPORTED_WORKFLOW_ACTIONS, UNSUPPORTED_POLICY_ACTIONS } from '../shared/constants/brand';
import { invokeBridge } from './services/storageBridge';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

type NavTab =
  | 'dashboard'
  | 'accounts'
  | 'audience'
  | 'hashtags'
  | 'analytics'
  | 'engagement'
  | 'messages'
  | 'content'
  | 'workflows'
  | 'settings'
  | 'licensing'
  | 'help';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [state, setState] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{ type: 'success' | 'error' | 'warning'; text: string } | null>(null);

  const [importListName, setImportListName] = useState('');
  const [importCategory, setImportCategory] = useState('Marketers');
  const [importRaw, setImportRaw] = useState('');
  const [hashtagInput, setHashtagInput] = useState('');
  const [hashtagCollection, setHashtagCollection] = useState('');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftCaption, setDraftCaption] = useState('');
  const [draftHashtags, setDraftHashtags] = useState('');
  const [wfName, setWfName] = useState('');
  const [wfAction, setWfAction] = useState<string>('SYNC_ACCOUNT_METRICS');
  const [wfInterval, setWfInterval] = useState(60);
  const [licenseKey, setLicenseKey] = useState('');
  const [licenseEmail, setLicenseEmail] = useState('');

  const loadBootstrap = async () => {
    setLoading(true);
    try {
      const res = await invokeBridge('app:getBootstrap');
      if (res?.ok) setState(res.data);
    } catch (e: any) {
      setBanner({ type: 'error', text: e.message || 'Failed to initialize workspace.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBootstrap();
  }, []);

  const notify = (type: 'success' | 'error' | 'warning', text: string) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 6500);
  };

  const navItems: Array<{ id: NavTab; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'accounts', label: 'TikTok Accounts', icon: <UserCheck className="w-4 h-4" /> },
    { id: 'audience', label: 'Audience Lists', icon: <Users className="w-4 h-4" /> },
    { id: 'hashtags', label: 'Hashtag Research', icon: <Hash className="w-4 h-4" /> },
    { id: 'analytics', label: 'Follower Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'engagement', label: 'Engagement Hub', icon: <MessageSquareHeart className="w-4 h-4" /> },
    { id: 'messages', label: 'Direct Messages', icon: <Mail className="w-4 h-4" /> },
    { id: 'content', label: 'Content Studio', icon: <Video className="w-4 h-4" /> },
    { id: 'workflows', label: 'Automation Workflows', icon: <Workflow className="w-4 h-4" /> },
    { id: 'settings', label: 'Delay & Settings', icon: <Sliders className="w-4 h-4" /> },
    { id: 'licensing', label: 'PRO Version', icon: <Crown className="w-4 h-4" /> },
    { id: 'help', label: 'Help & Support', icon: <HelpCircle className="w-4 h-4" /> },
  ];

  if (loading && !state) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F7FB]">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#32128F] text-white flex items-center justify-center mx-auto animate-pulse">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <p className="font-bold text-[#32128F] text-lg">Initializing TikTok Genius...</p>
        </div>
      </div>
    );
  }

  const connectedAccounts = state?.accounts?.filter((a: any) => a.status === 'CONNECTED') || [];
  const totalFollowers = connectedAccounts.reduce((acc: number, a: any) => acc + (a.followerCount || 0), 0);

  return (
    <div className="min-h-screen flex bg-[#F7F7FB] text-[#171717]">
      <aside className="w-64 bg-white border-r border-[#32128F]/10 flex flex-col justify-between shrink-0">
        <div>
          <div className="p-5 bg-gradient-to-br from-[#32128F] to-[#5126B8] text-white">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center font-black text-lg">
                TG
              </div>
              <div>
                <h1 className="font-extrabold tracking-tight text-base leading-tight">{BRAND.name}</h1>
                <p className="text-[11px] text-[#EEE9FA] font-medium">{BRAND.subtitle}</p>
              </div>
            </div>
            <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-semibold">
              <Crown className="w-3.5 h-3.5 text-[#EAA329]" />
              {state?.license?.tier || 'FREE'} EDITION • v{BRAND.version}
            </div>
          </div>

          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    active
                      ? 'bg-[#32128F] text-white shadow-sm'
                      : 'text-neutral-700 hover:bg-[#EEE9FA] hover:text-[#32128F]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#32128F]/10 space-y-2">
          <button
            onClick={async () => {
              await invokeBridge('workflows:emergencyStop');
              notify('warning', 'Emergency Stop activated: all running workflows halted.');
              loadBootstrap();
            }}
            className="w-full btn-danger justify-center text-xs py-2.5"
          >
            <OctagonAlert className="w-4 h-4" />
            EMERGENCY STOP
          </button>
          <p className="text-[11px] text-center text-neutral-500 font-medium">{BRAND.tagline}</p>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#32128F]/10 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-[#EEE9FA] text-[#32128F]">
              Official TikTok API Mode
            </span>
            {!state?.apiConfigured && (
              <span className="text-xs font-medium text-[#EAA329] bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                Set VITE_TIKTOK_CLIENT_KEY in Vercel to enable OAuth
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button onClick={loadBootstrap} className="btn-secondary text-xs py-1.5 px-3">
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh State
            </button>
            <button onClick={() => setActiveTab('licensing')} className="btn-primary text-xs py-1.5 px-3.5">
              <Crown className="w-3.5 h-3.5 text-[#EAA329]" />
              {state?.license?.tier === 'PRO' ? 'PRO Active' : 'Upgrade to PRO'}
            </button>
          </div>
        </header>

        {banner && (
          <div
            className={`mx-6 mt-4 px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-between ${
              banner.type === 'success'
                ? 'bg-green-50 text-[#16A34A] border border-green-200'
                : banner.type === 'warning'
                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                : 'bg-red-50 text-[#DC2626] border border-red-200'
            }`}
          >
            <span>{banner.text}</span>
            <button onClick={() => setBanner(null)} className="text-xs underline">
              Dismiss
            </button>
          </div>
        )}

        <main className="p-6 space-y-6 overflow-y-auto flex-1">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-extrabold text-[#32128F]">Command Dashboard</h2>
                  <p className="text-sm text-neutral-600">
                    Centralized overview of authorized TikTok accounts, scheduled content, and policy-compliant automation.
                  </p>
                </div>
                <button
                  onClick={async () => {
                    const res = await invokeBridge('accounts:connectOAuth');
                    if (res.ok) {
                      notify('success', 'Launched TikTok OAuth authorization!');
                      loadBootstrap();
                    } else {
                      notify('error', res.error.message);
                    }
                  }}
                  className="btn-primary"
                >
                  <UserCheck className="w-4 h-4" />
                  Connect TikTok Account
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="card-surface p-5">
                  <p className="text-xs font-semibold text-neutral-500 uppercase">Connected Accounts</p>
                  <p className="text-3xl font-extrabold text-[#32128F] mt-1">{connectedAccounts.length}</p>
                  <p className="text-xs text-neutral-500 mt-1">Plan Limit: {state?.license?.maxAccounts ?? 1}</p>
                </div>
                <div className="card-surface p-5">
                  <p className="text-xs font-semibold text-neutral-500 uppercase">Authorized Followers</p>
                  <p className="text-3xl font-extrabold text-[#171717] mt-1">{totalFollowers.toLocaleString()}</p>
                  <p className="text-xs text-[#16A34A] mt-1">Official Display API Metric</p>
                </div>
                <div className="card-surface p-5">
                  <p className="text-xs font-semibold text-neutral-500 uppercase">Content Drafts</p>
                  <p className="text-3xl font-extrabold text-[#5126B8] mt-1">{state?.drafts?.length ?? 0}</p>
                  <p className="text-xs text-neutral-500 mt-1">Scheduled: {state?.scheduledPosts?.length ?? 0}</p>
                </div>
                <div className="card-surface p-5">
                  <p className="text-xs font-semibold text-neutral-500 uppercase">Automation Engine</p>
                  <p className="text-xl font-extrabold mt-2 text-[#16A34A]">
                    {state?.emergencyHalted ? 'HALTED' : 'READY & COMPLIANT'}
                  </p>
                  <p className="text-xs text-neutral-500 mt-1">
                    Active Workflows: {state?.workflows?.filter((w: any) => w.status === 'ACTIVE').length ?? 0}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="card-surface p-5 lg:col-span-2">
                  <h3 className="font-bold text-[#32128F] mb-1">Authorized Account Performance</h3>
                  <p className="text-xs text-neutral-500 mb-4">
                    Charts populate strictly from verified TikTok Display API snapshots.
                  </p>
                  {connectedAccounts.length === 0 ? (
                    <div className="h-56 rounded-xl bg-[#F7F7FB] border border-dashed border-[#32128F]/20 flex flex-col items-center justify-center text-center p-6">
                      <p className="font-semibold text-neutral-700">No Authorized Account Metrics Yet</p>
                      <p className="text-xs text-neutral-500 max-w-md mt-1">
                        Connect an official TikTok account via OAuth 2.0 to stream verified follower, likes, and video performance metrics.
                      </p>
                    </div>
                  ) : (
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={connectedAccounts.map((a: any) => ({
                            name: `@${a.username}`,
                            followers: a.followerCount,
                          }))}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#EEE9FA" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Area type="monotone" dataKey="followers" stroke="#32128F" fill="#EEE9FA" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>

                <div className="card-surface p-5 space-y-3">
                  <h3 className="font-bold text-[#32128F]">Recent Audit & Activity Logs</h3>
                  <div className="space-y-2.5 max-h-64 overflow-y-auto">
                    {(state?.auditLogs || []).slice(0, 8).map((log: any) => (
                      <div key={log.id} className="p-2.5 rounded-xl bg-[#F7F7FB] text-xs space-y-0.5">
                        <div className="flex items-center justify-between font-semibold text-[#32128F]">
                          <span>{log.action}</span>
                          <span className="text-[10px] text-neutral-400">
                            {new Date(log.createdAt).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-neutral-600">{log.details}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'audience' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-extrabold text-[#32128F]">Audience List Organizer</h2>
                <p className="text-sm text-neutral-600">
                  Import TXT/CSV username lists, deduplicate entries, tag segments, and export clean CSV files.
                </p>
              </div>
              <div className="card-surface p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    value={importListName}
                    onChange={(e) => setImportListName(e.target.value)}
                    placeholder="Audience List Name"
                    className="border border-neutral-300 rounded-xl px-3.5 py-2 text-sm"
                  />
                  <input
                    value={importCategory}
                    onChange={(e) => setImportCategory(e.target.value)}
                    placeholder="Category (e.g. Marketers, Influencers)"
                    className="border border-neutral-300 rounded-xl px-3.5 py-2 text-sm"
                  />
                </div>
                <textarea
                  rows={4}
                  value={importRaw}
                  onChange={(e) => setImportRaw(e.target.value)}
                  placeholder="Enter usernames separated by new line (e.g. @creator_one)"
                  className="w-full border border-neutral-300 rounded-xl p-3 text-sm font-mono"
                />
                <button
                  onClick={async () => {
                    const res = await invokeBridge('audience:importList', {
                      listName: importListName,
                      category: importCategory,
                      rawContent: importRaw,
                    });
                    if (res.ok) {
                      setImportListName('');
                      setImportRaw('');
                      notify('success', `Imported ${res.data.entries.length} deduplicated entries!`);
                      loadBootstrap();
                    } else {
                      notify('error', res.error.message);
                    }
                  }}
                  className="btn-primary"
                >
                  Import & Deduplicate List
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(state?.audienceLists || []).map((list: any) => (
                  <div key={list.id} className="card-surface p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-[#32128F]">{list.name}</h4>
                        <p className="text-xs text-neutral-500">
                          Category: {list.category} • {list.entries.length} unique entries
                        </p>
                      </div>
                      <button
                        onClick={async () => {
                          const res = await invokeBridge('audience:exportCsv', list.id);
                          if (res.ok) notify('success', `Downloaded ${res.data.filePath}`);
                        }}
                        className="btn-secondary text-xs"
                      >
                        Export CSV
                      </button>
                    </div>
                    <div className="max-h-36 overflow-y-auto divide-y text-xs">
                      {list.entries.map((e: any) => (
                        <div key={e.id} className="py-1.5 flex justify-between">
                          <span className="font-mono font-semibold">{e.username}</span>
                          <span className="text-neutral-400">{(e.tags || []).join(', ')}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'hashtags' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-extrabold text-[#32128F]">Hashtag Research & Collections</h2>
                <p className="text-sm text-neutral-600">
                  Organize campaign hashtag collections with transparent TikTok Research API permission disclosures.
                </p>
              </div>
              <div className="card-surface p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    value={hashtagInput}
                    onChange={(e) => setHashtagInput(e.target.value)}
                    placeholder="Enter hashtag (e.g. #tiktokmarketing)"
                    className="border border-neutral-300 rounded-xl px-3.5 py-2 text-sm"
                  />
                  <input
                    value={hashtagCollection}
                    onChange={(e) => setHashtagCollection(e.target.value)}
                    placeholder="Collection Name"
                    className="border border-neutral-300 rounded-xl px-3.5 py-2 text-sm"
                  />
                </div>
                <button
                  onClick={async () => {
                    const res = await invokeBridge('hashtags:searchAndSave', {
                      hashtag: hashtagInput,
                      collectionName: hashtagCollection,
                    });
                    if (res.ok) {
                      setHashtagInput('');
                      notify('warning', res.data.apiNote);
                      loadBootstrap();
                    }
                  }}
                  className="btn-primary"
                >
                  Query & Save to Collection
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(state?.hashtagCollections || []).map((col: any) => (
                  <div key={col.id} className="card-surface p-5 space-y-2">
                    <h4 className="font-bold text-[#32128F]">{col.name}</h4>
                    <div className="flex flex-wrap gap-2">
                      {(col.hashtags || []).map((h: any, idx: number) => (
                        <span key={idx} className="px-2.5 py-1 rounded-lg bg-[#EEE9FA] text-[#32128F] text-xs font-bold">
                          {h.tag}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-neutral-500">{col.notes}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'content' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-extrabold text-[#32128F]">Content Studio & Scheduler</h2>
                <p className="text-sm text-neutral-600">
                  Create video drafts and manage captions & hashtags for official Content Posting API releases.
                </p>
              </div>
              <div className="card-surface p-5 space-y-4">
                <input
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="Video Draft Title"
                  className="w-full border border-neutral-300 rounded-xl px-3.5 py-2 text-sm"
                />
                <textarea
                  rows={3}
                  value={draftCaption}
                  onChange={(e) => setDraftCaption(e.target.value)}
                  placeholder="Write engaging TikTok caption..."
                  className="w-full border border-neutral-300 rounded-xl p-3 text-sm"
                />
                <input
                  value={draftHashtags}
                  onChange={(e) => setDraftHashtags(e.target.value)}
                  placeholder="Comma-separated hashtags (e.g. #growth, #business)"
                  className="w-full border border-neutral-300 rounded-xl px-3.5 py-2 text-sm"
                />
                <button
                  onClick={async () => {
                    const res = await invokeBridge('content:createDraft', {
                      title: draftTitle,
                      caption: draftCaption,
                      hashtags: draftHashtags
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    });
                    if (res.ok) {
                      setDraftTitle('');
                      setDraftCaption('');
                      setDraftHashtags('');
                      notify('success', 'Content draft saved!');
                      loadBootstrap();
                    } else {
                      notify('error', res.error.message);
                    }
                  }}
                  className="btn-primary"
                >
                  Save Content Draft
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(state?.drafts || []).map((d: any) => (
                  <div key={d.id} className="card-surface p-5 space-y-2">
                    <div className="flex justify-between items-center">
                      <h4 className="font-bold text-[#32128F]">{d.title}</h4>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-[#EEE9FA] text-[#32128F] font-semibold">
                        {d.status}
                      </span>
                    </div>
                    <p className="text-sm text-neutral-700">{d.caption}</p>
                    <p className="text-xs text-[#5126B8] font-medium">{(d.hashtags || []).join(' ')}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'workflows' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-extrabold text-[#32128F]">Automation Workflow Manager</h2>
                  <p className="text-sm text-neutral-600">
                    Schedule policy-compliant workflows with rate-limit intervals and Emergency Stop protection.
                  </p>
                </div>
                {state?.emergencyHalted && (
                  <button
                    onClick={async () => {
                      await invokeBridge('workflows:resetEmergencyStop');
                      notify('success', 'Emergency Stop reset.');
                      loadBootstrap();
                    }}
                    className="btn-primary"
                  >
                    Reset Emergency Stop
                  </button>
                )}
              </div>

              <div className="card-surface p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    value={wfName}
                    onChange={(e) => setWfName(e.target.value)}
                    placeholder="Workflow Name"
                    className="border border-neutral-300 rounded-xl px-3.5 py-2 text-sm"
                  />
                  <select
                    value={wfAction}
                    onChange={(e) => setWfAction(e.target.value)}
                    className="border border-neutral-300 rounded-xl px-3.5 py-2 text-sm"
                  >
                    {SUPPORTED_WORKFLOW_ACTIONS.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={30}
                    value={wfInterval}
                    onChange={(e) => setWfInterval(Number(e.target.value))}
                    className="border border-neutral-300 rounded-xl px-3.5 py-2 text-sm"
                  />
                </div>
                <button
                  onClick={async () => {
                    const res = await invokeBridge('workflows:create', {
                      name: wfName,
                      actionType: wfAction,
                      minIntervalSeconds: wfInterval,
                    });
                    if (res.ok) {
                      setWfName('');
                      notify('success', 'Workflow created in PAUSED state.');
                      loadBootstrap();
                    } else {
                      notify('error', res.error.message);
                    }
                  }}
                  className="btn-primary"
                >
                  Create Workflow
                </button>
              </div>

              <div className="space-y-3">
                {(state?.workflows || []).map((wf: any) => (
                  <div key={wf.id} className="card-surface p-5 flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-[#32128F]">{wf.name}</h4>
                      <p className="text-xs text-neutral-500">
                        Action: {wf.actionType} • Min Interval: {wf.minIntervalSeconds}s • Status: {wf.status}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={async () => {
                          const res = await invokeBridge('workflows:runNow', wf.id);
                          notify(res.ok ? 'success' : 'error', res.data?.summary || 'Executed');
                          loadBootstrap();
                        }}
                        className="btn-secondary text-xs"
                      >
                        Run Now
                      </button>
                      <button
                        onClick={async () => {
                          const res = await invokeBridge('workflows:toggle', {
                            id: wf.id,
                            enable: wf.status !== 'ACTIVE',
                          });
                          if (res.ok) loadBootstrap();
                          else notify('error', res.error.message);
                        }}
                        className="btn-primary text-xs"
                      >
                        {wf.status === 'ACTIVE' ? 'Pause' : 'Enable'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="card-surface p-5 bg-[#EEE9FA]/40">
                <h4 className="font-bold text-[#32128F] text-sm mb-2">Platform Policy Safeguards</h4>
                <ul className="text-xs text-neutral-700 space-y-1 list-disc pl-4">
                  {UNSUPPORTED_POLICY_ACTIONS.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'licensing' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-extrabold text-[#32128F]">PRO Version & Commercial Licensing</h2>
                <p className="text-sm text-neutral-600">
                  Manage your workstation license activation, device binding, and subscription tier.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="card-surface p-6 space-y-3">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#EEE9FA] text-[#32128F]">
                    CURRENT PLAN: {state?.license?.tier}
                  </span>
                  <h3 className="text-xl font-extrabold">Workstation License Status</h3>
                  <p className="text-xs text-neutral-500 font-mono">Device ID: {state?.license?.deviceId}</p>
                  <ul className="text-sm space-y-1.5 pt-2">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                      Connected TikTok Accounts: Up to {state?.license?.maxAccounts}
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                      Active Workflows: Up to {state?.license?.maxWorkflows}
                    </li>
                  </ul>
                </div>

                <div className="card-surface p-6 space-y-4">
                  <h3 className="font-bold text-[#32128F]">Activate PRO License Key</h3>
                  <input
                    value={licenseEmail}
                    onChange={(e) => setLicenseEmail(e.target.value)}
                    placeholder="Registered Account Email"
                    className="w-full border border-neutral-300 rounded-xl px-3.5 py-2 text-sm"
                  />
                  <input
                    value={licenseKey}
                    onChange={(e) => setLicenseKey(e.target.value.toUpperCase())}
                    placeholder="TG-XXXX-XXXX-XXXX-XXXX"
                    className="w-full border border-neutral-300 rounded-xl px-3.5 py-2 text-sm font-mono"
                  />
                  <button
                    onClick={async () => {
                      const res = await invokeBridge('licensing:activate', {
                        licenseKey,
                        email: licenseEmail,
                      });
                      if (res.ok) {
                        notify('success', 'PRO License Activated!');
                        loadBootstrap();
                      } else {
                        notify('error', res.error.message);
                      }
                    }}
                    className="btn-primary"
                  >
                    Validate & Activate PRO
                  </button>
                </div>
              </div>
            </div>
          )}

          {(['accounts', 'analytics', 'engagement', 'messages', 'settings', 'help'] as NavTab[]).includes(activeTab) && (
            <div className="card-surface p-6 space-y-4">
              <h2 className="text-2xl font-extrabold text-[#32128F] capitalize">{activeTab} Workspace</h2>
              <p className="text-sm text-neutral-600">
                All operations in this module strictly respect official TikTok API scopes, manual reply approvals, and persistent workspace storage.
              </p>
              {activeTab === 'accounts' && (
                <button
                  onClick={async () => {
                    const res = await invokeBridge('accounts:connectOAuth');
                    if (!res.ok) notify('error', res.error.message);
                  }}
                  className="btn-primary"
                >
                  <UserCheck className="w-4 h-4" />
                  Authorize via TikTok OAuth
                </button>
              )}
              {activeTab === 'settings' && (
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={async () => {
                      const res = await invokeBridge('database:backup');
                      if (res.ok) notify('success', `Exported backup ${res.data.filePath}`);
                    }}
                    className="btn-primary"
                  >
                    Export Workspace Backup
                  </button>
                  <button
                    onClick={async () => {
                      const res = await invokeBridge('updates:check');
                      if (res.ok && res.data.errorMessage) notify('warning', res.data.errorMessage);
                    }}
                    className="btn-secondary"
                  >
                    Check Release Version
                  </button>
                </div>
              )}
              {activeTab === 'help' && (
                <div className="space-y-2 text-sm text-neutral-700">
                  <p>
                    <strong>1. Vercel Environment Setup:</strong> Add <code>VITE_TIKTOK_CLIENT_KEY</code> in your Vercel Project Settings &rarr; Environment Variables.
                  </p>
                  <p>
                    <strong>2. Policy Compliance:</strong> TikTok Genius prohibits unauthorized scraping, bulk unsolicited DMs, and artificial likes/follows.
                  </p>
                  <p>
                    <strong>3. Support Contact:</strong> Tech Genius Support • +92 319 4100749
                  </p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
