'use client';

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { checkAuthStatus } from '@/store/slices/authSlice';

export const useAuthInitializer = () => {
  const dispatch = useDispatch();
  const { isInitialized, isAuthenticated } = useSelector(state => state.auth);

  useEffect(() => {
    if (!isInitialized) {
      dispatch(checkAuthStatus());
    }
  }, [dispatch, isInitialized]);

  return { isInitialized, isAuthenticated };
};

export default useAuthInitializer;