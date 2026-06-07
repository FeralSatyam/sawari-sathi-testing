import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import * as socketService from '../services/socketService';

export function useSocket() {
  const { isAuthenticated, token } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      socketService.disconnect();
      return undefined;
    }

    socketService.connect();

    return () => {
      socketService.disconnect();
    };
  }, [isAuthenticated, token]);

  return {
    connect: socketService.connect,
    disconnect: socketService.disconnect,
    emit: socketService.emit,
    on: socketService.on,
    off: socketService.off,
    isConnected: socketService.isConnected,
    emitLocationUpdate: socketService.emitLocationUpdate,
    acceptRideSocket: socketService.acceptRideSocket,
    declineRideSocket: socketService.declineRideSocket,
    updateRideStatusSocket: socketService.updateRideStatusSocket,
    completeRideSocket: socketService.completeRideSocket,
  };
}
