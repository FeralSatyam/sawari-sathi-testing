import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as ImagePicker from 'expo-image-picker';
import { Input, Button, LoadingOverlay } from '@sawari-sathi/shared-ui';
import { validateName } from '@sawari-sathi/shared-utils';
import { useAuth } from '../../hooks/useAuth';
import { useLocation } from '../../hooks/useLocation';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';

export default function ProfileSetupScreen({ navigation }) {
  const { updateProfile, isLoading } = useAuth();
  const { currentLocation } = useLocation();
  const [name, setName] = useState('');
  const [photo, setPhoto] = useState(null);
  const [radius, setRadius] = useState(2);
  const [homeLocation, setHomeLocation] = useState(null);
  const [error, setError] = useState('');

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });
    if (!result.canceled) {
      setPhoto(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    const validation = validateName(name);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }
    setError('');

    const location = homeLocation || currentLocation;
    const profileData = {
      name: name.trim(),
      pickupRadiusKm: radius,
    };
    if (photo) profileData.profilePhoto = photo;
    if (location) {
      profileData.homeLocation = {
        lat: location.lat,
        lng: location.lng,
      };
    }

    const result = await updateProfile(profileData);
    if (result.error) {
      setError(result.payload);
    }
  };

  const mapRegion = homeLocation || currentLocation
    ? {
        latitude: (homeLocation || currentLocation).lat,
        longitude: (homeLocation || currentLocation).lng,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }
    : {
        latitude: 27.7172,
        longitude: 85.324,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <LoadingOverlay visible={isLoading} />
      <Text style={styles.title}>Set up your profile</Text>

      <TouchableOpacity style={styles.photoBtn} onPress={pickPhoto}>
        {photo ? (
          <Image source={{ uri: photo }} style={styles.photo} />
        ) : (
          <Text style={styles.photoPlaceholder}>📷 Add Photo</Text>
        )}
      </TouchableOpacity>

      <Input placeholder="Full name" value={name} onChangeText={setName} />
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Text style={styles.label}>Home location</Text>
      <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
          provider={PROVIDER_GOOGLE}
          region={mapRegion}
          onPress={(e) => {
            const { latitude, longitude } = e.nativeEvent.coordinate;
            setHomeLocation({ lat: latitude, lng: longitude });
          }}
        >
          {(homeLocation || currentLocation) && (
            <Marker
              coordinate={{
                latitude: (homeLocation || currentLocation).lat,
                longitude: (homeLocation || currentLocation).lng,
              }}
            />
          )}
        </MapView>
      </View>

      <Text style={styles.label}>Pickup radius: {radius} km</Text>
      <View style={styles.radiusRow}>
        {[0.5, 1, 2, 3, 5].map((r) => (
          <TouchableOpacity
            key={r}
            style={[styles.radiusChip, radius === r && styles.radiusActive]}
            onPress={() => setRadius(r)}
          >
            <Text style={[styles.radiusText, radius === r && styles.radiusTextActive]}>
              {r} km
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Button title="Complete Setup" onPress={handleSubmit} loading={isLoading} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.COLORS.background,
  },
  content: {
    padding: THEME.SPACING.lg,
    paddingBottom: THEME.SPACING.xxl,
  },
  title: {
    fontSize: THEME.FONTS.sizes.xxl,
    fontWeight: '700',
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.lg,
  },
  photoBtn: {
    width: 100,
    height: 100,
    borderRadius: THEME.BORDER_RADIUS.full,
    backgroundColor: THEME.COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: THEME.SPACING.lg,
    borderWidth: 2,
    borderColor: THEME.COLORS.border,
    overflow: 'hidden',
  },
  photo: {
    width: 100,
    height: 100,
  },
  photoPlaceholder: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.textSecondary,
  },
  label: {
    fontSize: THEME.FONTS.sizes.md,
    fontWeight: '600',
    color: THEME.COLORS.text,
    marginTop: THEME.SPACING.md,
    marginBottom: THEME.SPACING.sm,
  },
  mapContainer: {
    height: 180,
    borderRadius: THEME.BORDER_RADIUS.md,
    overflow: 'hidden',
    marginBottom: THEME.SPACING.md,
  },
  map: {
    flex: 1,
  },
  radiusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: THEME.SPACING.sm,
    marginBottom: THEME.SPACING.lg,
  },
  radiusChip: {
    paddingHorizontal: THEME.SPACING.md,
    paddingVertical: THEME.SPACING.sm,
    borderRadius: THEME.BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
    backgroundColor: THEME.COLORS.surface,
  },
  radiusActive: {
    backgroundColor: THEME.COLORS.primary,
    borderColor: THEME.COLORS.primary,
  },
  radiusText: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.text,
  },
  radiusTextActive: {
    color: THEME.COLORS.white,
    fontWeight: '600',
  },
  error: {
    color: THEME.COLORS.error,
    fontSize: THEME.FONTS.sizes.sm,
    marginBottom: THEME.SPACING.sm,
  },
});
