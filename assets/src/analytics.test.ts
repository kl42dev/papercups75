import posthog from 'posthog-js';

vi.mock('posthog-js', () => ({
  default: {init: vi.fn(), identify: vi.fn(), people: {set: vi.fn()}},
}));

const loadAnalytics = async (env: Record<string, any>) => {
  vi.resetModules();
  vi.doMock('./config', () => ({isDev: false, env}));

  return import('./analytics');
};

describe('analytics', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // The server injects null for an unset setting; the dev server injects
  // nothing at all.
  test.each([
    ['null', {REACT_APP_POSTHOG_TOKEN: null}],
    ['missing', {}],
  ])('sends nothing to PostHog when the token is %s', async (_label, env) => {
    const analytics = await loadAnalytics(env);

    analytics.init();
    analytics.identify('user-1', 'user@example.test');

    expect(posthog.init).not.toHaveBeenCalled();
    expect(posthog.identify).not.toHaveBeenCalled();
    expect(posthog.people.set).not.toHaveBeenCalled();
  });

  test('uses the configured PostHog project', async () => {
    const analytics = await loadAnalytics({
      REACT_APP_POSTHOG_TOKEN: 'our-token',
      REACT_APP_POSTHOG_API_HOST: null,
    });

    analytics.init();
    analytics.identify('user-1', 'user@example.test');

    expect(posthog.init).toHaveBeenCalledWith('our-token', {
      api_host: 'https://app.posthog.com',
    });
    expect(posthog.identify).toHaveBeenCalledWith('user-1');
  });
});
