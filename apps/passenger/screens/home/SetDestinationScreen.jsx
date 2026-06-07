import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Input, Button, LoadingOverlay } from '@sawari-sathi/shared-ui';
import { useDispatch, useSelector } from 'react-redux';
import { MapViewComponent } from '../../components/MapViewComponent';
import { searchPlaces, getPlaceDetails } from '../../hooks/useLocation';
import { setDestination } from '../../store/rideSlice';
import { ROUTES } from '../../constants/routes';
import { GOOGLE_MAPS_KEY, THEME } from '../../constants/config';

export default function SetDestinationScreen({ navigation }) {
  const dispatch = useDispatch();
  const { pickup, recentDestinations } = useSelector((state) => state.ride);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (query.length < 2) {
      setSuggestions([]);
      return undefined;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      const results = await searchPlaces(query, GOOGLE_MAPS_KEY, pickup);
      setSuggestions(results);
      setLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, [query, pickup]);

  const selectPlace = async (placeId, description) => {
    setLoading(true);
    const details = await getPlaceDetails(placeId, GOOGLE_MAPS_KEY);
    if (details) {
      setSelected({ ...details, address: description || details.address });
    }
    setLoading(false);
  };

  const handleConfirm = () => {
    if (!selected) return;
    dispatch(setDestination(selected));
    navigation.navigate(ROUTES.FARE_ESTIMATE);
  };

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={loading} />
      <View style={styles.searchSection}>
        <Input
          placeholder="Search destination"
          value={query}
          onChangeText={setQuery}
        />
      </View>

      {selected && (
        <View style={styles.mapPreview}>
          <MapViewComponent
            pickup={pickup}
            destination={selected}
            showUser={false}
            style={styles.map}
          />
        </View>
      )}

      <FlatList
        data={query.length < 2 ? recentDestinations : suggestions}
        keyExtractor={(item, i) => item.place_id || `${item.lat}-${i}`}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.item}
            onPress={() => {
              if (item.place_id) {
                selectPlace(item.place_id, item.description);
              } else {
                setSelected(item);
              }
            }}
          >
            <Text style={styles.itemIcon}>📍</Text>
            <Text style={styles.itemText} numberOfLines={2}>
              {item.description || item.address || `${item.lat}, ${item.lng}`}
            </Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {query.length < 2 ? 'Recent places will appear here' : 'No results found'}
          </Text>
        }
      />

      <View style={styles.footer}>
        <Button
          title="Confirm Destination"
          onPress={handleConfirm}
          disabled={!selected}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.COLORS.background,
  },
  searchSection: {
    padding: THEME.SPACING.md,
  },
  mapPreview: {
    height: 160,
    marginHorizontal: THEME.SPACING.md,
    borderRadius: THEME.BORDER_RADIUS.md,
    overflow: 'hidden',
    marginBottom: THEME.SPACING.sm,
  },
  map: {
    flex: 1,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: THEME.SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: THEME.COLORS.border,
    backgroundColor: THEME.COLORS.surface,
  },
  itemIcon: {
    marginRight: THEME.SPACING.sm,
  },
  itemText: {
    flex: 1,
    fontSize: THEME.FONTS.sizes.md,
    color: THEME.COLORS.text,
  },
  empty: {
    textAlign: 'center',
    color: THEME.COLORS.textSecondary,
    padding: THEME.SPACING.lg,
  },
  footer: {
    padding: THEME.SPACING.md,
    backgroundColor: THEME.COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: THEME.COLORS.border,
  },
});
