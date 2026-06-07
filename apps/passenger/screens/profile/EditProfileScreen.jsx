import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Input, Button, LoadingOverlay } from '@sawari-sathi/shared-ui';
import { validateName } from '@sawari-sathi/shared-utils';
import { useAuth } from '../../hooks/useAuth';
import { THEME } from '../../constants/config';

export default function EditProfileScreen({ navigation }) {
  const { user, updateProfile, isLoading } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [photo, setPhoto] = useState(user?.profilePhoto || null);
  const [emergencyName, setEmergencyName] = useState(user?.emergencyContact?.name || '');
  const [emergencyPhone, setEmergencyPhone] = useState(user?.emergencyContact?.phone || '');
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

  const handleSave = async () => {
    const validation = validateName(name);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }
    setError('');

    const data = { name: name.trim() };
    if (photo) data.profilePhoto = photo;
    if (emergencyName && emergencyPhone) {
      data.emergencyContact = { name: emergencyName, phone: emergencyPhone };
    }

    const result = await updateProfile(data);
    if (!result.error) {
      navigation.goBack();
    } else {
      setError(result.payload);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <LoadingOverlay visible={isLoading} />
      <TouchableOpacity style={styles.photoBtn} onPress={pickPhoto}>
        {photo ? (
          <Image source={{ uri: photo }} style={styles.photo} />
        ) : (
          <Text style={styles.photoPlaceholder}>📷 Change Photo</Text>
        )}
      </TouchableOpacity>

      <Input placeholder="Full name" value={name} onChangeText={setName} />
      <Input
        placeholder="Emergency contact name"
        value={emergencyName}
        onChangeText={setEmergencyName}
      />
      <Input
        placeholder="Emergency contact phone"
        value={emergencyPhone}
        onChangeText={setEmergencyPhone}
        keyboardType="phone-pad"
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title="Save Changes" onPress={handleSave} loading={isLoading} />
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
  error: {
    color: THEME.COLORS.error,
    fontSize: THEME.FONTS.sizes.sm,
    marginBottom: THEME.SPACING.md,
  },
});
