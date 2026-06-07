import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import authReducer from './authSlice';
import tripReducer from './tripSlice';
import earningsReducer from './earningsSlice';
import onlineReducer from './onlineSlice';

const persistConfig = {
  key: 'driver-root',
  storage: AsyncStorage,
  whitelist: ['auth', 'online'],
};

const rootReducer = combineReducers({
  auth: authReducer,
  trip: tripReducer,
  earnings: earningsReducer,
  online: onlineReducer,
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
