import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useSelector } from 'react-redux';
import { Input, Button, LoadingOverlay } from '@sawari-sathi/shared-ui';
import api from '../../services/api';
import { API_ENDPOINTS } from '../../constants/api';
import { THEME } from '../../constants/config';

const CATEGORIES = [
  { key: 'fare', label: 'Wrong fare' },
  { key: 'behaviour', label: 'Rude behaviour' },
  { key: 'route', label: 'Wrong route' },
  { key: 'safety', label: 'Safety concern' },
  { key: 'other', label: 'Other' },
];

export default function DisputeReportScreen({ navigation }) {
  const { currentRide } = useSelector((state) => state.ride);
  const [category, setCategory] = useState('fare');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });
    if (!result.canceled) {
      setPhoto(result.assets[0]);
    }
  };

  const handleSubmit = async () => {
    if (description.length < 10) {
      setError('Please provide at least 10 characters');
      return;
    }
    if (!currentRide?._id) {
      setError('No trip selected for dispute');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('tripId', currentRide._id);
      formData.append('category', category);
      formData.append('description', description);
      if (photo) {
        formData.append('photo', {
          uri: photo.uri,
          type: photo.mimeType || 'image/jpeg',
          name: photo.fileName || 'dispute.jpg',
        });
      }

      await api.post(API_ENDPOINTS.SAFETY.DISPUTE, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      navigation.goBack();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <LoadingOverlay visible={loading} message="Submitting report..." />
      <Text style={styles.title}>Report an issue</Text>

      <Text style={styles.label}>Category</Text>
      <View style={styles.categoryRow}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.key}
            style={[styles.chip, category === cat.key && styles.chipActive]}
            onPress={() => setCategory(cat.key)}
          >
            <Text
              style={[
                styles.chipText,
                category === cat.key && styles.chipTextActive,
              ]}
            >
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Input
        placeholder="Describe what happened (min 10 characters)"
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={4}
        style={styles.textArea}
      />

      <TouchableOpacity style={styles.photoBtn} onPress={pickPhoto}>
        {photo ? (
          <Image source={{ uri: photo.uri }} style={styles.photo} />
        ) : (
          <Text style={styles.photoText}>📷 Attach photo (optional)</Text>
        )}
      </TouchableOpacity>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button title="Submit Report" onPress={handleSubmit} loading={loading} />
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
  label: {
    fontSize: THEME.FONTS.sizes.md,
    fontWeight: '600',
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.sm,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: THEME.SPACING.sm,
    marginBottom: THEME.SPACING.md,
  },
  chip: {
    paddingHorizontal: THEME.SPACING.md,
    paddingVertical: THEME.SPACING.sm,
    borderRadius: THEME.BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
    backgroundColor: THEME.COLORS.surface,
  },
  chipActive: {
    backgroundColor: THEME.COLORS.primary,
    borderColor: THEME.COLORS.primary,
  },
  chipText: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.text,
  },
  chipTextActive: {
    color: THEME.COLORS.white,
    fontWeight: '600',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: THEME.SPACING.md,
  },
  photoBtn: {
    backgroundColor: THEME.COLORS.surface,
    borderRadius: THEME.BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
    padding: THEME.SPACING.lg,
    alignItems: 'center',
    marginBottom: THEME.SPACING.lg,
    overflow: 'hidden',
  },
  photo: {
    width: '100%',
    height: 160,
    borderRadius: THEME.BORDER_RADIUS.md,
  },
  photoText: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.textSecondary,
  },
  error: {
    color: THEME.COLORS.error,
    fontSize: THEME.FONTS.sizes.sm,
    marginBottom: THEME.SPACING.md,
  },
});
