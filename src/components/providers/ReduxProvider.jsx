"use client";

import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from '@/store';

export function ReduxProvider({ children }) {
  // Add this check
  if (!store || !persistor) {
    console.error('Redux store or persistor not properly configured');
    return <div>Store configuration error</div>;
  }

  return (
    <Provider store={store}>
      <PersistGate loading={<div>Loading...</div>} persistor={persistor}>
        {children}
      </PersistGate>
    </Provider>
  );
}
