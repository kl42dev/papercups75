export {}; // This file only uses dynamic imports; make it a module.

// Production gets its settings as JSON in `window.__ENV__`, so an unset
// setting arrives as null (not undefined).
const ORIGIN = 'http://chat.example.test:4000';
const SETTINGS = [
  'REACT_APP_URL',
  'REACT_APP_SLACK_CLIENT_ID',
  'REACT_APP_HUBSPOT_CLIENT_ID',
  'REACT_APP_INTERCOM_CLIENT_ID',
  'REACT_APP_GITHUB_APP_NAME',
  'REACT_APP_ADMIN_ACCOUNT_ID',
  'REACT_APP_ADMIN_INBOX_ID',
];
const UNSET = Object.fromEntries(SETTINGS.map((key) => [key, null]));

const loadConfig = async (env: Record<string, any>, origin = ORIGIN) => {
  vi.resetModules();
  vi.stubGlobal('__ENV__', env);
  vi.stubGlobal('location', new URL(origin));

  return import('./config');
};

describe('config', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('unset settings fall back to our own origin or to nothing', async () => {
    const config = await loadConfig(UNSET);

    expect(config.BASE_URL).toBe(ORIGIN);
    expect(config.FRONTEND_BASE_URL).toBe(ORIGIN);
    expect(config.SLACK_CLIENT_ID).toBeNull();
    expect(config.HUBSPOT_CLIENT_ID).toBeNull();
    expect(config.INTERCOM_CLIENT_ID).toBeNull();
    expect(config.GITHUB_APP_NAME).toBeNull();
    expect(config.ADMIN_ACCOUNT_ID).toBeNull();
    expect(config.ADMIN_INBOX_ID).toBeNull();
    expect(config.isSupportChatEnabled).toBe(false);
  });

  test('configured settings are used as is', async () => {
    const config = await loadConfig({
      REACT_APP_URL: 'support.example.test',
      REACT_APP_SLACK_CLIENT_ID: 'slack-id',
      REACT_APP_HUBSPOT_CLIENT_ID: 'hubspot-id',
      REACT_APP_INTERCOM_CLIENT_ID: 'intercom-id',
      REACT_APP_GITHUB_APP_NAME: 'github-app',
      REACT_APP_ADMIN_ACCOUNT_ID: 'admin-account',
      REACT_APP_ADMIN_INBOX_ID: 'admin-inbox',
    });

    expect(config.BASE_URL).toBe('https://support.example.test');
    expect(config.FRONTEND_BASE_URL).toBe('https://support.example.test');
    expect(config.SLACK_CLIENT_ID).toBe('slack-id');
    expect(config.HUBSPOT_CLIENT_ID).toBe('hubspot-id');
    expect(config.INTERCOM_CLIENT_ID).toBe('intercom-id');
    expect(config.GITHUB_APP_NAME).toBe('github-app');
    expect(config.ADMIN_ACCOUNT_ID).toBe('admin-account');
    expect(config.ADMIN_INBOX_ID).toBe('admin-inbox');
    expect(config.isSupportChatEnabled).toBe(true);
  });

  test('Storytime needs both its flag and an admin account', async () => {
    const flag = {REACT_APP_STORYTIME_ENABLED: '1'};
    const account = {REACT_APP_ADMIN_ACCOUNT_ID: 'admin-account'};

    expect((await loadConfig({...UNSET, ...flag})).isStorytimeEnabled).toBe(
      false
    );
    expect((await loadConfig({...UNSET, ...account})).isStorytimeEnabled).toBe(
      false
    );
    expect(
      (await loadConfig({...UNSET, ...flag, ...account})).isStorytimeEnabled
    ).toBe(true);
  });

  test('local development keeps using the local servers', async () => {
    const config = await loadConfig({}, 'http://localhost:3000');

    expect(config.BASE_URL).toBe('http://localhost:4000');
    expect(config.FRONTEND_BASE_URL).toBe('http://localhost:3000');
  });
});
