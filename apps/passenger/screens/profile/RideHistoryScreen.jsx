import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { LoadingOverlay } from '@sawari-sathi/shared-ui';
import { formatCurrency, formatDate } from '@sawari-sathi/shared-utils';
import { fetchRideHistory } from '../../store/rideSlice';
import { THEME } from '../../constants/config';

export default function RideHistoryScreen() {
  const dispatch = useDispatch();
  const { rideHistory, historyPagination, isLoading } = useSelector(
    (state) => state.ride
  );
  const [refreshing, setRefreshing] = React.useState(false);

  const loadHistory = useCallback(
    (page = 1) => dispatch(fetchRideHistory(page)),
    [dispatch]
  );

  useEffect(() => {
    loadHistory(1);
  }, [loadHistory]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHistory(1);
    setRefreshing(false);
  };

  const loadMore = () => {
    const { page, totalPages } = historyPagination;
    if (!isLoading && page < totalPages) {
      loadHistory(page + 1);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.date}>{formatDate(item.createdAt)}</Text>
      <Text style={styles.route} numberOfLines={1}>
        {item.pickup?.address || 'Pickup'} → {item.destination?.address || 'Destination'}
      </Text>
      <View style={styles.row}>
        <Text style={styles.fare}>{formatCurrency(item.finalFare)}</Text>
        <Text style={styles.status}>{item.status}</Text>
      </View>
      {item.passengerRating && (
        <Text style={styles.rating}>Your rating: {'★'.repeat(item.passengerRating)}</Text>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={isLoading && rideHistory.length === 0} />
      <FlatList
        data={rideHistory}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.3}
        ListEmptyComponent={
          !isLoading ? (
            <Text style={styles.empty}>No rides yet. Book your first ride!</Text>
          ) : null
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
    fontWeight: '500',
    marginBottom: THEME.SPACING.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fare: {
    fontSize: THEME.FONTS.sizes.lg,
    fontWeight: '700',
    color: THEME.COLORS.primary,
  },
  status: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.textSecondary,
    textTransform: 'capitalize',
  },
  rating: {
    fontSize: THEME.FONTS.sizes.sm,
    color: THEME.COLORS.warning,
    marginTop: THEME.SPACING.xs,
  },
  empty: {
    textAlign: 'center',
    color: THEME.COLORS.textSecondary,
    padding: THEME.SPACING.xl,
    fontSize: THEME.FONTS.sizes.md,
  },
});
