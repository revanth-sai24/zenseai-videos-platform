'use client';

import React, { memo } from 'react';

const AuthenticatedLayout = memo(({ children }) => {
  return (
    <>
      {children}
      {/* TokenExpirationModal is rendered globally in AuthProvider to prevent duplicates */}
    </>
  );
});

export default AuthenticatedLayout;