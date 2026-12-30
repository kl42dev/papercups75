import React from 'react';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {MemoryRouter, Route, Routes} from 'react-router-dom';
import * as API from '../../api';

vi.mock('../../api');

const mockFetchSlackAuthorization = API.fetchSlackAuthorization as ReturnType<
  typeof vi.fn
>;
const mockListSlackAuthorizations = API.listSlackAuthorizations as ReturnType<
  typeof vi.fn
>;
const mockDeleteSlackAuthorization = API.deleteSlackAuthorization as ReturnType<
  typeof vi.fn
>;

const CONFIGURED = {
  REACT_APP_SLACK_CLIENT_ID: 'our-slack-id',
  REACT_APP_HUBSPOT_CLIENT_ID: 'our-hubspot-id',
  REACT_APP_INTERCOM_CLIENT_ID: 'our-intercom-id',
  REACT_APP_GITHUB_APP_NAME: 'our-github-app',
};
const UNSET = Object.fromEntries(
  Object.keys(CONFIGURED).map((key) => [key, null])
);

// The client IDs are read when `config` is first imported.
const withSettings = (env: Record<string, any>) => {
  vi.resetModules();
  vi.stubGlobal('__ENV__', env);
};

const loadButton = {
  github: () => import('./GithubAuthorizationButton'),
  hubspot: () => import('./HubspotAuthorizationButton'),
  intercom: () => import('./IntercomAuthorizationButton'),
};
const loadSlackPage = {
  reply: () => import('./SlackReplyIntegrationDetails'),
  support: () => import('./SlackSyncIntegrationDetails'),
};

const externalLinks = () =>
  screen
    .queryAllByRole('link')
    .map((link) => link.getAttribute('href') || '')
    .filter((href) => /^https?:/.test(href));

const confirmDisconnect = async () => {
  await userEvent.click(screen.getByRole('button', {name: 'Disconnect'}));
  await userEvent.click(await screen.findByRole('button', {name: 'Yes'}));
};

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe.each([
  ['github', 'REACT_APP_GITHUB_APP_NAME', '/apps/our-github-app/'],
  ['hubspot', 'REACT_APP_HUBSPOT_CLIENT_ID', 'client_id=our-hubspot-id'],
  ['intercom', 'REACT_APP_INTERCOM_CLIENT_ID', 'client_id=our-intercom-id'],
] as const)('%s authorization button', (name, setting, expectedUrlPart) => {
  test('cannot leave the app when the setting is unset', async () => {
    withSettings(UNSET);
    const {default: AuthorizationButton} = await loadButton[name]();

    render(<AuthorizationButton onDisconnect={vi.fn()} />);

    expect(screen.getByRole('button', {name: 'Connect'})).toBeDisabled();
    expect(screen.getByText(setting)).toBeInTheDocument();
    expect(externalLinks()).toEqual([]);
  });

  test('can still disconnect when the setting is unset', async () => {
    withSettings(UNSET);
    const {default: AuthorizationButton} = await loadButton[name]();
    const onDisconnect = vi.fn();

    render(
      <AuthorizationButton
        isConnected
        authorizationId="auth-1"
        onDisconnect={onDisconnect}
      />
    );

    expect(screen.getByRole('button', {name: 'Reconnect'})).toBeDisabled();
    expect(externalLinks()).toEqual([]);

    await confirmDisconnect();
    expect(onDisconnect).toHaveBeenCalledWith('auth-1');
  });

  test('links to our own app when the setting is set', async () => {
    withSettings(CONFIGURED);
    const {default: AuthorizationButton} = await loadButton[name]();

    render(<AuthorizationButton onDisconnect={vi.fn()} />);

    expect(screen.getByRole('button', {name: 'Connect'})).toBeEnabled();
    expect(externalLinks()).toEqual([expect.stringContaining(expectedUrlPart)]);
  });
});

describe.each(['reply', 'support'] as const)('Slack %s page', (type) => {
  const renderPage = async (path: string) => {
    const {default: Page} = await loadSlackPage[type]();

    render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/integrations/slack" element={<Page />} />
          <Route path="/inboxes/:inbox_id/slack" element={<Page />} />
        </Routes>
      </MemoryRouter>
    );
  };

  const mockAuthorization = (authorization: any) => {
    mockFetchSlackAuthorization.mockResolvedValue(authorization);
    mockListSlackAuthorizations.mockResolvedValue(
      authorization ? [authorization] : []
    );
  };

  test.each(['/integrations/slack', '/inboxes/inbox-1/slack'])(
    '%s cannot leave the app when the client ID is unset',
    async (path) => {
      withSettings(UNSET);
      mockAuthorization(null);
      await renderPage(path);

      expect(
        await screen.findByRole('button', {name: 'Connect'})
      ).toBeDisabled();
      expect(screen.getByText('REACT_APP_SLACK_CLIENT_ID')).toBeInTheDocument();
      expect(externalLinks()).toEqual([]);
    }
  );

  test('can still disconnect when the client ID is unset', async () => {
    withSettings(UNSET);
    mockAuthorization({id: 'auth-1', team_name: 'Team', settings: {}});
    mockDeleteSlackAuthorization.mockResolvedValue({});
    await renderPage('/integrations/slack');

    const reconnect = await screen.findByRole('button', {
      name: /Reconnect|Add workspace/,
    });

    expect(reconnect).toBeDisabled();
    expect(externalLinks()).toEqual([]);

    await confirmDisconnect();
    expect(mockDeleteSlackAuthorization).toHaveBeenCalledWith('auth-1');
  });

  test('links to our own Slack app and keeps the inbox', async () => {
    withSettings(CONFIGURED);
    mockAuthorization(null);
    await renderPage('/inboxes/inbox-1/slack');

    expect(await screen.findByRole('button', {name: 'Connect'})).toBeEnabled();

    const [href] = externalLinks();
    const {searchParams} = new URL(href);

    expect(searchParams.get('client_id')).toBe('our-slack-id');
    expect(searchParams.get('state')).toBe(`${type}:inbox-1`);
  });
});
