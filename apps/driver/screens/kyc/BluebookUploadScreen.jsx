import React, { useState } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Button, LoadingOverlay } from '@sawari-sathi/shared-ui';
import * as kycService from '../../services/kycService';
import { THEME } from '../../constants/config';

export default function BluebookUploadScreen({ navigation }) {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const pickImage = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      setError('Camera permission is required');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      allowsEditing: true,
    });
    if (!result.canceled) {
      setImage(result.assets[0]);
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!image) {
      setError('Please take a photo of your vehicle bluebook');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await kycService.uploadBluebook(
        image.uri,
        image.fileName || 'bluebook.jpg',
        image.mimeType || 'image/jpeg'
      );
      navigation.goBack();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={loading} />
      <Text style={styles.instructions}>
        Take a clear photo of your vehicle registration (bluebook)
      </Text>

      {image && (
        <Image source={{ uri: image.uri }} style={styles.preview} resizeMode="cover" />
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button title="Take Photo" variant="secondary" onPress={pickImage} />
      <Button title="Upload Bluebook" onPress={handleUpload} loading={loading} style={styles.uploadBtn} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.COLORS.background,
    padding: THEME.SPACING.lg,
  },
  instructions: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.textSecondary,
    marginBottom: THEME.SPACING.lg,
  },
  preview: {
    width: '100%',
    height: 200,
    borderRadius: THEME.BORDER_RADIUS.md,
    marginBottom: THEME.SPACING.lg,
  },
  error: {
    color: THEME.COLORS.error,
    fontSize: THEME.FONTS.sizes.sm,
    marginBottom: THEME.SPACING.md,
  },
  uploadBtn: {
    marginTop: THEME.SPACING.md,
  },
});
