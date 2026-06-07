import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  sendOtp,
  verifyOtp,
  updateProfile,
  fetchProfile,
  logout as logoutAction,
  saveLanguage,
  clearError,
} from '../store/authSlice';
import * as authService from '../services/authService';
import * as socketService from '../services/socketService';

export function useAuth() {
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth);

  const handleSendOtp = useCallback(
    (phone) => dispatch(sendOtp(phone)),
    [dispatch]
  );

  const handleVerifyOtp = useCallback(
    (phone, otp) => dispatch(verifyOtp({ phone, otp })),
    [dispatch]
  );

  const handleUpdateProfile = useCallback(
    (data) => dispatch(updateProfile(data)),
    [dispatch]
  );

  const handleFetchProfile = useCallback(
    () => dispatch(fetchProfile()),
    [dispatch]
  );

  const handleLogout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Proceed with local logout even if API fails
    }
    socketService.disconnect();
    dispatch(logoutAction());
  }, [dispatch]);

  const handleSetLanguage = useCallback(
    (language) => dispatch(saveLanguage(language)),
    [dispatch]
  );

  const isProfileComplete = Boolean(
    auth.user?.name && auth.user.name.length >= 2
  );

  return {
    ...auth,
    sendOtp: handleSendOtp,
    verifyOtp: handleVerifyOtp,
    updateProfile: handleUpdateProfile,
    fetchProfile: handleFetchProfile,
    logout: handleLogout,
    setLanguage: handleSetLanguage,
    clearError: () => dispatch(clearError()),
    isProfileComplete,
  };
}
