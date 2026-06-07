import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import authReducer from './authSlice';
import rideReducer from './rideSlice';
import locationReducer from './locationSlice';

const persistConfig = {
  key: 'passenger-root',
  storage: AsyncStorage,
  whitelist: ['auth', 'ride'],
};

const rootReducer = combineReducers({
  auth: authReducer,
  ride: rideReducer,
  location: locationReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

export const persistor = persistStore(store);
