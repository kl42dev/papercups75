import React from 'react';
import {Box, Flex} from '../ui';
import {Button, Popconfirm} from '../common';
import {getIntercomAuthUrl} from './support';
import AuthorizationLink from './AuthorizationLink';

export const IntercomAuthorizationButton = ({
  isConnected,
  authorizationId,
  onDisconnect,
}: {
  isConnected?: boolean;
  authorizationId?: string | null;
  onDisconnect: (id: string) => void;
}) => {
  const url = getIntercomAuthUrl();

  return (
    <>
      {authorizationId && isConnected ? (
        <Flex mx={-1}>
          <Box mx={1}>
            <AuthorizationLink
              url={url}
              setting="REACT_APP_INTERCOM_CLIENT_ID"
              target="_blank"
            >
              Reconnect
            </AuthorizationLink>
          </Box>
          <Box mx={1}>
            <Popconfirm
              title="Are you sure you want to disconnect from Intercom?"
              okText="Yes"
              cancelText="No"
              placement="topLeft"
              onConfirm={() => onDisconnect(authorizationId)}
            >
              <Button danger>Disconnect</Button>
            </Popconfirm>
          </Box>
        </Flex>
      ) : (
        <AuthorizationLink
          url={url}
          setting="REACT_APP_INTERCOM_CLIENT_ID"
          target="_blank"
        >
          Connect
        </AuthorizationLink>
      )}
    </>
  );
};

export default IntercomAuthorizationButton;
