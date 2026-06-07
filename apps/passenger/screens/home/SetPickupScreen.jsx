import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';
import { Button, LoadingOverlay } from '@sawari-sathi/shared-ui';
import { useDispatch } from 'react-redux';
import { useLocation, reverseGeocode } from '../../hooks/useLocation';
import { setPickup } from '../../store/rideSlice';
import { ROUTES } from '../../constants/routes';
import { GOOGLE_MAPS_KEY, THEME } from '../../constants/config';

export default function SetPickupScreen({ navigation }) {
  const dispatch = useDispatch();
  const { currentLocation } = useLocation();
  const [region, setRegion] = useState(null);
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (currentLocation && !region) {
      setRegion({
        latitude: currentLocation.lat,
        longitude: currentLocation.lng,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
      reverseGeocode(currentLocation.lat, currentLocation.lng, GOOGLE_MAPS_KEY).then(
        setAddress
      );
    }
  }, [currentLocation, region]);

  const handleRegionChange = async (newRegion) => {
    setRegion(newRegion);
    setLoading(true);
    const addr = await reverseGeocode(
      newRegion.latitude,
      newRegion.longitude,
      GOOGLE_MAPS_KEY
    );
    setAddress(addr);
    setLoading(false);
  };

  const handleConfirm = () => {
    if (!region) return;
    const pickup = {
      lat: region.latitude,
      lng: region.longitude,
      address,
    };
    dispatch(setPickup(pickup));
    navigation.navigate(ROUTES.SET_DESTINATION);
  };

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={loading} />
      {region && (
        <MapView
          style={styles.map}
          provider={PROVIDER_GOOGLE}
          region={region}
          onRegionChangeComplete={handleRegionChange}
        />
      )}
      <View style={styles.pinContainer} pointerEvents="none">
        <Text style={styles.pin}>📍</Text>
      </View>
      <View style={styles.footer}>
        <Text style={styles.address} numberOfLines={2}>
          {address || 'Move map to set pickup'}
        </Text>
        <Button title="Confirm Pickup" onPress={handleConfirm} disabled={!region} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  pinContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -20,
    marginTop: -40,
  },
  pin: {
    fontSize: 40,
  },
  footer: {
    backgroundColor: THEME.COLORS.surface,
    padding: THEME.SPACING.md,
    borderTopWidth: 1,
    borderTopColor: THEME.COLORS.border,
  },
  address: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.md,
  },
});
