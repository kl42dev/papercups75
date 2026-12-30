export const isDev = Boolean(
  window.location.hostname === 'localhost' ||
    // [::1] is the IPv6 localhost address.
    window.location.hostname === '[::1]' ||
    // 127.0.0.0/8 are considered localhost for IPv4.
    window.location.hostname.match(
      /^127(?:\.(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)){3}$/
    )
);

// In production, Phoenix injects window.__ENV__ (see PageController). In dev it
// is undefined and the fallbacks below apply. Vite has no `process.env`, so
// runtime config comes solely from window.__ENV__. NB: an unset setting arrives
// as null, so destructuring defaults (`{KEY = 'default'}`) do not apply to it.
const serverEnvData = (window as any).__ENV__ || {};

// Loosely typed (as it was under CRA, where the spread was `any`) so this
// tooling migration doesn't surface unrelated latent type issues at call sites.
export const env: Record<string, any> = {
  ...serverEnvData,
};

export const isEuEdition =
  env.REACT_APP_EU_EDITION === 'true' || env.REACT_APP_EU_EDITION === '1';

// The workspace on this instance that receives support chats and Storytime
// sessions from dashboard users. Both are off unless it is configured.
export const ADMIN_ACCOUNT_ID: string | null =
  env.REACT_APP_ADMIN_ACCOUNT_ID || null;
export const ADMIN_INBOX_ID: string | null =
  env.REACT_APP_ADMIN_INBOX_ID || null;

export const isSupportChatEnabled = Boolean(ADMIN_ACCOUNT_ID);

export const isStorytimeEnabled =
  Boolean(ADMIN_ACCOUNT_ID) &&
  (env.REACT_APP_STORYTIME_ENABLED === 'true' ||
    env.REACT_APP_STORYTIME_ENABLED === '1');

export const isUserInvitationEmailEnabled =
  env.REACT_APP_USER_INVITATION_EMAIL_ENABLED === 'true' ||
  env.REACT_APP_USER_INVITATION_EMAIL_ENABLED === '1';

const getBaseUrl = () => {
  if (isDev) {
    return 'http://localhost:4000';
  }

  // Without an explicit host, the app is served by the instance itself.
  return env.REACT_APP_URL
    ? `https://${env.REACT_APP_URL}`
    : window.location.origin;
};

export const BASE_URL = getBaseUrl();

// In the dev environment, we use port 3000 and proxy API requests to 4000
export const FRONTEND_BASE_URL = isDev ? 'http://localhost:3000' : BASE_URL;

// Public identifiers of this instance's own OAuth apps. There are no defaults:
// without them the corresponding integration cannot be connected.
export const SLACK_CLIENT_ID: string | null =
  env.REACT_APP_SLACK_CLIENT_ID || null;
export const HUBSPOT_CLIENT_ID: string | null =
  env.REACT_APP_HUBSPOT_CLIENT_ID || null;
export const INTERCOM_CLIENT_ID: string | null =
  env.REACT_APP_INTERCOM_CLIENT_ID || null;
export const GITHUB_APP_NAME: string | null =
  env.REACT_APP_GITHUB_APP_NAME || null;
