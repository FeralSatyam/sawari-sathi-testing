import { io } from 'socket.io-client';
import { SOCKET_URL } from '../constants/config';

let socket = null;
let reconnectAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 5;

function getStore() {
  return require('../store').store;
}

function getBackoffDelay(attempt) {
  return Math.min(1000 * 2 ** attempt, 30000);
}

function registerDefaultListeners(sock) {
  const {
    setMatchedDriver,
    updateRideStatus,
    setCurrentRide,
  } = require('../store/rideSlice');
  const { setDriverLocation } = require('../store/locationSlice');

  sock.on('driver_matched', (data) => {
    const store = getStore();
    store.dispatch(setMatchedDriver(data.driver));
    if (data.tripId) {
      const current = store.getState().ride.currentRide;
      store.dispatch(
        setCurrentRide({
          ...current,
          _id: data.tripId,
          status: 'matched',
        })
      );
    }
    store.dispatch(updateRideStatus('matched'));
  });

  sock.on('driver_location', (data) => {
    getStore().dispatch(
      setDriverLocation({
        driverId: data.driverId,
        lat: data.lat,
        lng: data.lng,
        heading: data.heading,
      })
    );
  });

  sock.on('ride_status_update', (data) => {
    getStore().dispatch(updateRideStatus(data.status));
  });

  sock.on('ride_completed', () => {
    getStore().dispatch(updateRideStatus('completed'));
  });
}

export function connect() {
  if (socket?.connected) return socket;

  const token = getStore().getState().auth.token;
  if (!token) return null;

  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ['websocket'],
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
        if (!socket?.connected) {
          disconnect();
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
  }
  reconnectAttempts = 0;
}

export function emit(event, data) {
  if (socket?.connected) {
    socket.emit(event, data);
  }
}

export function on(event, handler) {
  socket?.on(event, handler);
}

export function off(event, handler) {
  socket?.off(event, handler);
}

export function isConnected() {
  return Boolean(socket?.connected);
}
