import React from 'react';
import {render} from '@testing-library/react';

const widget = vi.hoisted(() => vi.fn((_props: any) => null));

vi.mock('@papercups-io/chat-widget', () => ({ChatWidget: widget}));

const loadSupportChat = async (env: Record<string, any>) => {
  vi.resetModules();
  vi.stubGlobal('__ENV__', env);
  vi.stubGlobal('location', new URL('http://chat.example.test:4000'));

  return import('./SupportChat');
};

describe('SupportChat', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('is displayed only when an admin account is configured', async () => {
    const unset = await loadSupportChat({REACT_APP_ADMIN_ACCOUNT_ID: null});

    expect(unset.shouldDisplaySupportChat('/conversations/all')).toBe(false);

    const configured = await loadSupportChat({
      REACT_APP_ADMIN_ACCOUNT_ID: 'admin-account',
    });

    expect(configured.shouldDisplaySupportChat('/conversations/all')).toBe(
      true
    );
  });

  // These pages render their own widget as a preview, and all widgets on a page
  // react to the same toggle event.
  test.each([
    '/settings/chat-widget',
    '/settings/chat-widget/',
    '/inboxes/inbox-1/chat-widget',
  ])('is not displayed next to the widget preview on %s', async (pathname) => {
    const {shouldDisplaySupportChat} = await loadSupportChat({
      REACT_APP_ADMIN_ACCOUNT_ID: 'admin-account',
    });

    expect(shouldDisplaySupportChat(pathname)).toBe(false);
  });

  test.each([null, 'true'])(
    'talks to our own server (EU edition: %s)',
    async (euEdition) => {
      const {SupportChat} = await loadSupportChat({
        REACT_APP_ADMIN_ACCOUNT_ID: 'admin-account',
        REACT_APP_EU_EDITION: euEdition,
        REACT_APP_URL: null,
      });

      render(
        <SupportChat
          currentUser={{id: 1, email: 'user@example.test'} as any}
          account={null}
        />
      );

      expect(widget.mock.lastCall?.[0]).toMatchObject({
        accountId: 'admin-account',
        baseUrl: 'http://chat.example.test:4000',
      });
    }
  );
});
