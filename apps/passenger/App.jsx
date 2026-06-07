import React from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LoadingOverlay } from '@sawari-sathi/shared-ui';
import { ErrorBoundary } from './components/ErrorBoundary';
import { store, persistor } from './store';
import RootNavigator from './navigation';
import { navigationRef } from './navigation/navigationRef';
import { THEME } from './constants/config';

export default function App() {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <PersistGate
          loading={<LoadingOverlay visible />}
          persistor={persistor}
        >
          <SafeAreaProvider>
            <NavigationContainer ref={navigationRef}>
              <StatusBar style="dark" backgroundColor={THEME.COLORS.background} />
              <RootNavigator />
            </NavigationContainer>
          </SafeAreaProvider>
        </PersistGate>
      </Provider>
    </ErrorBoundary>
  );
}
