import React from 'react';
import {Box} from '../ui';
import {Button, Text} from '../common';

// Sends the user to a third-party authorization page. Without a `url` (i.e.
// this instance has no app of its own configured for that provider), the button
// is disabled and names the setting that is missing.
export const AuthorizationLink = ({
  url,
  setting,
  target,
  children,
  ...buttonProps
}: {
  url: string | null;
  setting: string;
  target?: '_blank';
} & Pick<
  React.ComponentProps<typeof Button>,
  'type' | 'size' | 'icon' | 'children'
>) => {
  if (!url) {
    return (
      <Box sx={{textAlign: 'right'}}>
        <Button {...buttonProps} disabled>
          {children}
        </Button>
        <Box mt={1}>
          <Text type="secondary">
            Set <Text code>{setting}</Text> to enable.
          </Text>
        </Box>
      </Box>
    );
  }

  return (
    <a
      href={url}
      target={target}
      rel={target === '_blank' ? 'noopener noreferrer' : undefined}
    >
      <Button {...buttonProps}>{children}</Button>
    </a>
  );
};

export default AuthorizationLink;
