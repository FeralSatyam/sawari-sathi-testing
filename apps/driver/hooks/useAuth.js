import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  sendOtp,
  verifyOtp,
  fetchProfile,
  logout as logoutAction,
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

  return {
    ...auth,
    sendOtp: handleSendOtp,
    verifyOtp: handleVerifyOtp,
    fetchProfile: handleFetchProfile,
    logout: handleLogout,
    clearError: () => dispatch(clearError()),
  };
}
