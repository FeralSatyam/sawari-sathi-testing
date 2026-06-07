import { io } from 'socket.io-client';
import { SOCKET_URL } from '../constants/config';
import { store } from '../store';
import {
  setIncomingRequest,
  clearIncomingRequest,
  setCurrentTrip,
  updateStatus,
  clearTrip,
} from '../store/tripSlice';
import { navigate } from '../navigation/navigationRef';
import { ROUTES } from '../constants/routes';

let socket = null;
let reconnectAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 5;

function getBackoffDelay(attempt) {
  return Math.min(1000 * 2 ** attempt, 30000);
}

function registerDefaultListeners(sock) {
  sock.on('incoming_request', (data) => {
    store.dispatch(setIncomingRequest(data));
  });

  sock.on('ride_status_update', (data) => {
    store.dispatch(updateStatus(data.status));
    const current = store.getState().trip.currentTrip;
    if (current) {
      store.dispatch(
        setCurrentTrip({ ...current, _id: data.tripId ?? current._id, status: data.status })
      );
    }
  });

  sock.on('ride_completed', (data) => {
    store.dispatch(updateStatus('completed'));
    const current = store.getState().trip.currentTrip;
    if (current) {
      store.dispatch(
        setCurrentTrip({ ...current, _id: data.tripId ?? current._id, status: 'completed' })
      );
    }
    navigate(ROUTES.MAIN_TABS, { screen: ROUTES.DRIVER_HOME });
    setTimeout(() => store.dispatch(clearTrip()), 2000);
  });

  sock.on('search_timeout', () => {
    store.dispatch(clearIncomingRequest());
  });
}

export function connect() {
  const token = store.getState().auth.token;
  if (!token) return null;

  if (socket?.connected) return socket;

  if (socket) {
    socket.auth = { token };
    socket.connect();
    return socket;
  }

  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ['websocket', 'polling'],
    autoConnect: true,
    reconnection: false,
  });

  registerDefaultListeners(socket);

  socket.on('connect', () => {
    reconnectAttempts = 0;
  });

  socket.on('disconnect', () => {
    if (reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
      const delay = getBackoffDelay(reconnectAttempts);
      reconnectAttempts += 1;
      setTimeout(() => {
        if (store.getState().auth.token) {
          connect();
        }
      }, delay);
    }
  });

  return socket;
}

export function disconnect() {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
    reconnectAttempts = 0;
  }
}

export function emit(event, payload, callback) {
  if (!socket?.connected) return false;
  socket.emit(event, payload, callback);
  return true;
}

export function on(event, handler) {
  if (!socket) return;
  socket.on(event, handler);
}

export function off(event, handler) {
  if (!socket) return;
  socket.off(event, handler);
}

export function isConnected() {
  return Boolean(socket?.connected);
}

export function emitLocationUpdate(lat, lng, heading) {
  return emit('driver_location_update', { lat, lng, heading });
}

export function acceptRideSocket(tripId, callback) {
  return emit('accept_ride', { tripId }, (response) => {
    if (response?.success && response.trip) {
      store.dispatch(clearIncomingRequest());
      store.dispatch(setCurrentTrip(response.trip));
      store.dispatch(updateStatus('matched'));
    }
    callback?.(response);
  });
}

export function declineRideSocket(tripId, callback) {
  return emit('decline_ride', { tripId }, (response) => {
    if (response?.success) {
      store.dispatch(clearIncomingRequest());
    }
    callback?.(response);
  });
}

export function updateRideStatusSocket(tripId, status, callback) {
  return emit('ride_status_update', { tripId, status }, callback);
}

export function completeRideSocket(tripId, callback) {
  return emit('ride_completed', { tripId }, (response) => {
    if (response?.success) {
      store.dispatch(updateStatus('completed'));
      store.dispatch(clearTrip());
    }
    callback?.(response);
  });
}
