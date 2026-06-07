import { createNavigationContainerRef } from '@react-navigation/native';
import { ROUTES } from '../constants/routes';

export const navigationRef = createNavigationContainerRef();

export function navigate(name, params) {
  if (navigationRef.isReady()) {
    navigationRef.navigate(name, params);
  }
}

export function resetToAuth() {
  if (navigationRef.isReady()) {
    navigationRef.reset({
      index: 0,
      routes: [{ name: ROUTES.PHONE_ENTRY }],
    });
  }
}
