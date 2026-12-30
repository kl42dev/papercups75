import React from 'react';
import {Alert, Text} from '../common';

// The demos chat with this instance's own admin account.
const DemoUnavailable = () => (
  <Alert
    message={
      <Text>
        The demo chat is not available because{' '}
        <Text code>REACT_APP_ADMIN_ACCOUNT_ID</Text> is not set for this
        instance.
      </Text>
    }
    type="info"
    showIcon
  />
);

export default DemoUnavailable;
