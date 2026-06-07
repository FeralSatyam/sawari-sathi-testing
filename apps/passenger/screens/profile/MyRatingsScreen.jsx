import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { LoadingOverlay } from '@sawari-sathi/shared-ui';
import { formatDate } from '@sawari-sathi/shared-utils';
import { RatingStars } from '../../components/RatingStars';
import { fetchRideHistory } from '../../store/rideSlice';
import { useDispatch, useSelector } from 'react-redux';
import { THEME } from '../../constants/config';

export default function MyRatingsScreen() {
  const dispatch = useDispatch();
  const { rideHistory, isLoading } = useSelector((state) => state.ride);
  const [ratedTrips, setRatedTrips] = useState([]);

  useEffect(() => {
    dispatch(fetchRideHistory(1));
  }, [dispatch]);

  useEffect(() => {
    setRatedTrips(rideHistory.filter((t) => t.passengerRating));
  }, [rideHistory]);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.date}>{formatDate(item.createdAt)}</Text>
      <Text style={styles.route} numberOfLines={1}>
        {item.pickup?.address} → {item.destination?.address}
      </Text>
      <RatingStars value={item.passengerRating} readonly size={20} />
    </View>
  );

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={isLoading} />
      <FlatList
        data={ratedTrips}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.empty}>No ratings given yet</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.COLORS.background,
  },
  card: {
    backgroundColor: THEME.COLORS.surface,
    marginHorizontal: THEME.SPACING.md,
    marginVertical: THEME.SPACING.xs,
    padding: THEME.SPACING.md,
    borderRadius: THEME.BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
  },
  date: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.textSecondary,
    marginBottom: THEME.SPACING.xs,
  },
  route: {
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.text,
    marginBottom: THEME.SPACING.sm,
  },
  empty: {
    textAlign: 'center',
    color: THEME.COLORS.textSecondary,
    padding: THEME.SPACING.xl,
  },
});
