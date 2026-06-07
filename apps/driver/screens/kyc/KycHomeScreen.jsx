import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button, LoadingOverlay } from '@sawari-sathi/shared-ui';
import * as kycService from '../../services/kycService';
import { ROUTES } from '../../constants/routes';
import { THEME } from '../../constants/config';

const STEPS = [
  { key: 'nid', route: ROUTES.NID_UPLOAD, label: 'National ID (NID)', field: 'nid' },
  { key: 'licence', route: ROUTES.LICENCE_UPLOAD, label: 'Driving Licence', field: 'licence' },
  { key: 'vehicle', route: ROUTES.VEHICLE_DETAILS, label: 'Vehicle Details', field: 'vehicle' },
  { key: 'bluebook', route: ROUTES.BLUEBOOK_UPLOAD, label: 'Bluebook', field: 'bluebook' },
  { key: 'vehiclePhoto', route: ROUTES.VEHICLE_PHOTO, label: 'Vehicle Photo', field: 'vehiclePhoto' },
];

export default function KycHomeScreen({ navigation }) {
  const [kycData, setKycData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadKyc();
  }, []);

  async function loadKyc() {
    setLoading(true);
    try {
      const data = await kycService.getKycStatus();
      setKycData(data);
      if (data.kycStatus === 'pending' && isAllDocumentsUploaded(data)) {
        navigation.replace(ROUTES.KYC_PENDING);
      }
    } catch {
      setKycData({ kycStatus: 'pending', documents: {} });
    } finally {
      setLoading(false);
    }
  }

  function isAllDocumentsUploaded(data) {
    const docs = data?.documents ?? {};
    const vehicle = data?.vehicle ?? {};
    return (
      docs.nid &&
      docs.licence &&
      docs.bluebook &&
      docs.vehiclePhoto &&
      vehicle.vehiclePlate &&
      vehicle.vehiclePlate !== 'PENDING'
    );
  }

  function isStepComplete(step) {
    if (step.key === 'vehicle') {
      const v = kycData?.vehicle;
      return v?.vehiclePlate && v.vehiclePlate !== 'PENDING';
    }
    return Boolean(kycData?.documents?.[step.field]);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <LoadingOverlay visible={loading} />
      <Text style={styles.title}>Complete your verification</Text>
      <Text style={styles.subtitle}>
        Upload documents to start accepting rides
      </Text>

      {STEPS.map((step) => {
        const done = isStepComplete(step);
        return (
          <View key={step.key} style={styles.stepCard}>
            <View style={styles.stepInfo}>
              <Text style={styles.stepLabel}>{step.label}</Text>
              <Text style={[styles.stepStatus, done && styles.stepDone]}>
                {done ? '✓ Uploaded' : 'Required'}
              </Text>
            </View>
            <Button
              title={done ? 'Update' : 'Upload'}
              variant={done ? 'secondary' : 'primary'}
              onPress={() => navigation.navigate(step.route)}
            />
          </View>
        );
      })}

      {kycData && isAllDocumentsUploaded(kycData) && (
        <Button
          title="Submit for Review"
          onPress={() => navigation.navigate(ROUTES.KYC_PENDING)}
          style={styles.submitBtn}
        />
      )}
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
    marginBottom: THEME.SPACING.xs,
  },
  subtitle: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.textSecondary,
    marginBottom: THEME.SPACING.xl,
  },
  stepCard: {
    backgroundColor: THEME.COLORS.surface,
    borderRadius: THEME.BORDER_RADIUS.md,
    padding: THEME.SPACING.md,
    marginBottom: THEME.SPACING.md,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
  },
  stepInfo: {
    marginBottom: THEME.SPACING.sm,
  },
  stepLabel: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '600',
    color: THEME.COLORS.text,
  },
  stepStatus: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.textSecondary,
    marginTop: THEME.SPACING.xs,
  },
  stepDone: {
    color: THEME.COLORS.success,
  },
  submitBtn: {
    marginTop: THEME.SPACING.lg,
  },
});
