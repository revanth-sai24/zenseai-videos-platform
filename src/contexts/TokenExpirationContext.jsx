'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { logout, refreshToken } from '@/store/slices/authSlice';

const TokenExpirationContext = createContext({});

export const useTokenExpiration = () => {
  const context = useContext(TokenExpirationContext);
  if (!context) {
    throw new Error('useTokenExpiration must be used within a TokenExpirationProvider');
  }
  return context;
};

export const TokenExpirationProvider = ({ children }) => {
  const dispatch = useDispatch();
  const { accessToken, expiresAt } = useSelector((state) => state.auth);
  
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [showExpiryModal, setShowExpiryModal] = useState(false);
  const intervalRef = useRef(null);
  const lastUpdateRef = useRef(0);

  // COMPLETELY DISABLED - NO AUTOMATIC TOKEN MONITORING
  const updateTimeRemaining = useCallback(() => {
    console.log('TokenExpirationContext: DISABLED - No automatic monitoring');
    // Do nothing - completely manual system
    return;
  }, []);

  useEffect(() => {
    console.log('TokenExpirationContext useEffect: COMPLETELY DISABLED');
    // Clear any existing intervals
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    // DO NOT START ANY NEW INTERVALS - COMPLETELY MANUAL SYSTEM
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []);

  const handleRefreshToken = useCallback(async () => {
    try {
      const result = await dispatch(refreshToken()).unwrap();
      if (result) {
        setShowExpiryModal(false);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Token refresh failed:', error);
      return false;
    }
  }, [dispatch]);

  const dismissModal = useCallback(() => {
    setShowExpiryModal(false);
  }, []);

  const formatTimeRemaining = useCallback((ms) => {
    if (!ms || ms <= 0) return '00:00';
    
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }, []);

  const contextValue = {
    timeRemaining,
    showExpiryModal,
    handleRefreshToken,
    dismissModal,
    formatTimeRemaining
  };

  return (
    <TokenExpirationContext.Provider value={contextValue}>
      {children}
    </TokenExpirationContext.Provider>
  );
};

export default TokenExpirationProvider;