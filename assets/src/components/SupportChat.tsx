import React from 'react';
import {matchPath} from 'react-router-dom';
import {ChatWidget} from '@papercups-io/chat-widget';
import {
  ADMIN_ACCOUNT_ID,
  BASE_URL,
  isEuEdition,
  isSupportChatEnabled,
} from '../config';
import {formatUserExternalId} from '../utils';
import {Account, User} from '../types';

// These pages render their own chat widget as a preview.
const WIDGET_PREVIEW_PATHS = [
  '/settings/chat-widget',
  '/inboxes/:inbox_id/chat-widget',
];

export const shouldDisplaySupportChat = (pathname: string) => {
  return (
    isSupportChatEnabled &&
    !WIDGET_PREVIEW_PATHS.some((path) => matchPath(path, pathname))
  );
};

// Lets dashboard users chat with this instance's own admin account.
export const SupportChat = ({
  currentUser,
  account,
}: {
  currentUser: User;
  account?: Account | null;
}) => {
  if (!ADMIN_ACCOUNT_ID) {
    return null;
  }

  return (
    <ChatWidget
      token={ADMIN_ACCOUNT_ID}
      accountId={ADMIN_ACCOUNT_ID}
      title="Need help with anything?"
      subtitle="Ask us in the chat window below 😊"
      greeting="Hi there! Send us a message and we'll get back to you as soon as we can."
      primaryColor="#1890ff"
      hideToggleButton
      baseUrl={BASE_URL}
      customer={{
        external_id: formatUserExternalId(currentUser),
        email: currentUser.email,
        metadata: {
          company_name: account?.company_name,
          subscription_plan: account?.subscription_plan,
          edition: isEuEdition ? 'EU' : 'US',
        },
      }}
    />
  );
};

export default SupportChat;
