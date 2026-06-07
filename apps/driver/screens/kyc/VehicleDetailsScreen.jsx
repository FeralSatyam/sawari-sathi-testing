import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Input, Button, LoadingOverlay } from '@sawari-sathi/shared-ui';
import * as kycService from '../../services/kycService';
import { THEME } from '../../constants/config';

const VEHICLE_TYPES = ['bike', 'scooty', 'electric'];

export default function VehicleDetailsScreen({ navigation }) {
  const [vehicleType, setVehicleType] = useState('bike');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [vehicleYear, setVehicleYear] = useState('');
  const [vehicleCC, setVehicleCC] = useState('');
  const [vehicleColour, setVehicleColour] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!vehiclePlate || !vehicleModel) {
      setError('Plate number and model are required');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await kycService.updateVehicleDetails({
        vehicleType,
        vehiclePlate: vehiclePlate.toUpperCase(),
        vehicleModel,
        vehicleYear: vehicleYear ? parseInt(vehicleYear, 10) : undefined,
        vehicleCC: vehicleCC ? parseInt(vehicleCC, 10) : undefined,
        vehicleColour,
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
      <LoadingOverlay visible={loading} />
      <Text style={styles.label}>Vehicle type</Text>
      <View style={styles.typeRow}>
        {VEHICLE_TYPES.map((type) => (
          <TouchableOpacity
            key={type}
            style={[styles.typeChip, vehicleType === type && styles.typeChipActive]}
            onPress={() => setVehicleType(type)}
          >
            <Text style={[styles.typeText, vehicleType === type && styles.typeTextActive]}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Input label="Plate number" value={vehiclePlate} onChangeText={setVehiclePlate} placeholder="Ba 1 Pa 1234" />
      <Input label="Model" value={vehicleModel} onChangeText={setVehicleModel} placeholder="Honda Activa" />
      <Input label="Year" value={vehicleYear} onChangeText={setVehicleYear} keyboardType="number-pad" placeholder="2022" />
      <Input label="CC" value={vehicleCC} onChangeText={setVehicleCC} keyboardType="number-pad" placeholder="125" />
      <Input label="Colour" value={vehicleColour} onChangeText={setVehicleColour} placeholder="Red" />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button title="Save Vehicle Details" onPress={handleSave} loading={loading} />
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
  label: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.sm,
    fontWeight: '600',
  },
  typeRow: {
    flexDirection: 'row',
    gap: THEME.SPACING.sm,
    marginBottom: THEME.SPACING.lg,
  },
  typeChip: {
    paddingHorizontal: THEME.SPACING.md,
    paddingVertical: THEME.SPACING.sm,
    borderRadius: THEME.BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
    backgroundColor: THEME.COLORS.surface,
  },
  typeChipActive: {
    borderColor: THEME.COLORS.secondary,
    backgroundColor: THEME.COLORS.secondary,
  },
  typeText: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.text,
  },
  typeTextActive: {
    color: THEME.COLORS.white,
    fontWeight: '600',
  },
  error: {
    color: THEME.COLORS.error,
    fontSize: THEME.FONTS.sizes.sm,
    marginBottom: THEME.SPACING.md,
  },
});
