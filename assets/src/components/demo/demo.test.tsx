import React from 'react';
import {render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import * as API from '../../api';

const widget = vi.hoisted(() => vi.fn((_props: any) => null));

vi.mock('../../api');
vi.mock('@papercups-io/chat-widget', () => ({
  default: widget,
  ChatWidget: widget,
}));

const loadPage = {
  '/demo': () => import('./Demo'),
  '/bot/demo': () => import('./BotDemo'),
};

const renderPage = async (
  path: keyof typeof loadPage,
  env: Record<string, any>
) => {
  vi.resetModules();
  vi.stubGlobal('__ENV__', env);

  const {default: Page} = await loadPage[path]();

  render(
    <MemoryRouter>
      <Page />
    </MemoryRouter>
  );
};

describe.each(['/demo', '/bot/demo'] as const)('%s', (path) => {
  beforeEach(() => {
    vi.clearAllMocks();
    (API.me as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('401'));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('renders a notice instead of the widget without an admin account', async () => {
    await renderPage(path, {
      REACT_APP_ADMIN_ACCOUNT_ID: null,
      REACT_APP_ADMIN_INBOX_ID: null,
    });

    expect(screen.getByRole('button', {name: /Sign up/})).toBeInTheDocument();
    expect(screen.getByText('REACT_APP_ADMIN_ACCOUNT_ID')).toBeInTheDocument();
    expect(widget).not.toHaveBeenCalled();
  });

  test('renders the widget of the configured admin account', async () => {
    await renderPage(path, {REACT_APP_ADMIN_ACCOUNT_ID: 'admin-account'});

    expect(widget.mock.calls[0][0]).toMatchObject({
      accountId: 'admin-account',
      baseUrl: 'http://localhost:4000',
    });
  });
});
