export const BRAND = {
  name: 'TikTok Genius',
  subtitle: 'Smart Tools, Smarter Growth',
  tagline: 'Automate Today. Manage Better.',
  version: '3.0.0',
} as const;

export const SUPPORTED_WORKFLOW_ACTIONS = [
  {
    id: 'SYNC_ACCOUNT_METRICS',
    label: 'Sync Authorized Account Analytics',
    description: 'Fetches official follower, likes, and video metrics via TikTok Display API.',
  },
  {
    id: 'PUBLISH_SCHEDULED_POST',
    label: 'Publish Approved Scheduled Videos',
    description: 'Publishes queued drafts via official TikTok Content Posting API.',
  },
  {
    id: 'EXPORT_ANALYTICS_REPORT',
    label: 'Generate Scheduled CSV Analytics Digest',
    description: 'Exports authorized performance snapshots to CSV.',
  },
  {
    id: 'COMMENT_REMINDER_DIGEST',
    label: 'Unanswered Comment Review Reminder',
    description: 'Checks authorized video comment queues for manual user reply approval.',
  },
] as const;

export const UNSUPPORTED_POLICY_ACTIONS = [
  'Automated bulk follow / unfollow (Prohibited by TikTok Platform Policy & unavailable in official API)',
  'Automated mass liking or synthetic commenting (Prohibited anti-spam policy)',
  'Private follower/following scraping (Restricted; only authorized account-level aggregates supported)',
  'Unsolicited bulk Direct Messages (Prohibited; TikTok Business Messaging requires user-initiated opt-in)',
] as const;
