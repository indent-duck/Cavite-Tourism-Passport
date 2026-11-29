import { ItineraryProgressCard } from '@/components/explore/ItineraryProgressCard';
import { TimelineStopCard } from '@/components/explore/TimelineStopCard';
import { CaviteMap, type MapPin, type MapRoute } from '@/components/map/CaviteMap';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import type { Site } from '@/data/types';
import { useItineraryById } from '@/hooks/useItineraryById';
import { useSites } from '@/hooks/useSites';
import { useStamps } from '@/hooks/useStamps';
import { colors, spacing, typography } from '@/theme';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/theme/categories';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

const MAP_HEIGHT = 260;

/**
 * Itinerary Detail Screen
 *
 * Shows detailed information about a specific itinerary including:
 * - Header with tour type, stop count, title, and description
 * - Progress card with stamps and points tracking
 * - Map of the stops, numbered in visiting order and joined by a dashed line
 * - Timeline with all stops (with dashed connectors and stop cards)
 *
 * Validates: Requirements 4.1, 4.2.1, 4.2.2, 4.2.3
 */
export default function ItineraryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // The page doesn't scroll while the map is being dragged
  const [isMapInteracting, setIsMapInteracting] = useState(false);

  // Fetch itinerary, stamps, and sites data
  const { 
    data: itinerary, 
    isLoading: isLoadingItinerary, 
    error: itineraryError, 
    refetch: refetchItinerary 
  } = useItineraryById(id);
  const { data: stamps = [], isLoading: isLoadingStamps } = useStamps();
  const { data: sites = [], isLoading: isLoadingSites } = useSites();

  const isLoading = isLoadingItinerary || isLoadingStamps || isLoadingSites;

  // Handle back navigation
  const handleBackPress = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/explore');
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <ScreenContainer
        showHeader
        headerTitle="Itinerary Detail"
        onBackPress={handleBackPress}
        edges={['top', 'left', 'right', 'bottom']}
      >
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </ScreenContainer>
    );
  }

  // Error state
  if (itineraryError) {
    return (
      <ScreenContainer
        showHeader
        headerTitle="Itinerary Detail"
        onBackPress={handleBackPress}
        edges={['top', 'left', 'right', 'bottom']}
      >
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
          <Text style={styles.errorTitle}>Unable to load itinerary</Text>
          <Text style={styles.errorMessage}>
            {itineraryError?.message || 'An error occurred'}
          </Text>
          <Button title="Retry" onPress={() => refetchItinerary()} variant="primary" />
        </View>
      </ScreenContainer>
    );
  }

  // Not found state
  if (!itinerary) {
    return (
      <ScreenContainer
        showHeader
        headerTitle="Itinerary Detail"
        onBackPress={handleBackPress}
        edges={['top', 'left', 'right', 'bottom']}
      >
        <View style={styles.centerContainer}>
          <Ionicons name="map-outline" size={48} color={colors.textSecondary} />
          <Text style={styles.emptyTitle}>Itinerary not found</Text>
          <Text style={styles.emptyMessage}>
            The itinerary you&apos;re looking for could not be found.
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  // One-time lookups instead of scanning sites/stamps per stop
  const sitesById = new Map(sites.map(site => [site.id, site]));
  const visitedSiteIds = new Set(stamps.map(stamp => stamp.siteId));

  // Derive stop sites from itinerary.siteIds (in order)
  const stopSites = itinerary.siteIds
    .map(siteId => sitesById.get(siteId))
    .filter((site): site is Site => site !== undefined);

  const stampedSites = stopSites.filter(site => visitedSiteIds.has(site.id));

  // Calculate progress values. Only the stops the app can show: a stop on a
  // hidden site isn't in `sites`, so counting it would leave the tour one
  // short of complete forever (and disagree with the Explore card's count)
  const totalStops = stopSites.length;

  const stampedCount = stampedSites.length;

  const pointsAvailable = stopSites.reduce(
    (sum, site) => sum + site.points,
    0
  );

  const pointsCollected = stampedSites.reduce(
    (sum, site) => sum + site.points,
    0
  );

  const openSite = (siteId: string) => router.push(`/sites/${siteId}`);

  // Map: the stops numbered in visiting order (same as the timeline), in
  // their category colors, joined in that order by a dashed line
  const stopPins: MapPin[] = stopSites.map((site, index) => {
    const isStamped = visitedSiteIds.has(site.id);
    return {
      id: site.id,
      latitude: site.latitude,
      longitude: site.longitude,
      color: CATEGORY_COLORS[site.category],
      icon: CATEGORY_ICONS[site.category],
      text: String(index + 1),
      visited: isStamped,
      accessibilityLabel: `Stop ${index + 1}, ${site.name}${isStamped ? ', stamped' : ''}`,
    };
  });

  const stopRoutes: MapRoute[] =
    stopSites.length > 1
      ? [
          {
            id: 'stop-order',
            color: colors.primary,
            dashed: true,
            geometry: {
              type: 'LineString',
              coordinates: stopSites.map(site => [site.longitude, site.latitude]),
            },
          },
        ]
      : [];

  return (
    <ScreenContainer
      scrollable
      scrollEnabled={!isMapInteracting}
      showHeader
      headerTitle="Itinerary Detail"
      onBackPress={handleBackPress}
      edges={['top', 'left', 'right', 'bottom']}
      contentContainerStyle={styles.contentContainer}
    >
      {/* Header Chips */}
      <View style={styles.chipsRow}>
        <Chip
          label={itinerary.type}
          size="small"
          icon={
            <Ionicons
              name={itinerary.type === 'Day Tour' ? 'sunny' : 'moon'}
              size={14}
              color={itinerary.type === 'Day Tour' ? colors.textTertiary : colors.primary}
            />
          }
          backgroundColor={itinerary.type === 'Day Tour' ? '#FFF3E0' : '#D4E3FF'}
          textColor={itinerary.type === 'Day Tour' ? colors.textTertiary : colors.primary}
        />
        <Chip
          label={`${totalStops} curated stops`}
          size="small"
          icon={
            <Ionicons
              name="location"
              size={14}
              color={colors.primary}
            />
          }
          backgroundColor="#D4E3FF"
          textColor={colors.primary}
        />
      </View>

      {/* Title */}
      <Text style={styles.title}>{itinerary.title}</Text>

      {/* Description */}
      {itinerary.description && (
        <Text style={styles.description}>{itinerary.description}</Text>
      )}

      {/* Progress Card */}
      <ItineraryProgressCard
        stampedCount={stampedCount}
        totalStops={totalStops}
        pointsAvailable={pointsAvailable}
        pointsCollected={pointsCollected}
      />

      {/* Map of the stops; opens framed on all of them */}
      {stopPins.length > 0 && (
        <View style={styles.mapContainer}>
          <CaviteMap
            height={MAP_HEIGHT}
            pins={stopPins}
            onPinPress={openSite}
            routes={stopRoutes}
            fitOnLoad
            onMapInteractionChange={setIsMapInteracting}
          />
        </View>
      )}

      {/* Timeline */}
      <View style={styles.timelineContainer}>
        <Text style={styles.timelineTitle}>Itinerary Timeline</Text>
        {stopSites.map((site, index) => {
          const isStamped = visitedSiteIds.has(site.id);
          const stopNumber = index + 1;
          const showConnector = index > 0;

          return (
            <TimelineStopCard
              key={site.id}
              stop={site}
              stopNumber={stopNumber}
              isStamped={isStamped}
              showConnector={showConnector}
              onPress={() => openSite(site.id)}
              testID={`timeline-stop-${site.id}`}
            />
          );
        })}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    paddingBottom: spacing.xl,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.base,
  },
  title: {
    ...typography.headlineLarge,
    color: colors.text,
    fontFamily: 'Inter_700Bold',
    marginBottom: spacing.sm,
  },
  description: {
    ...typography.bodyLarge,
    color: colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    lineHeight: 24,
    marginBottom: spacing.lg,
  },
  mapContainer: {
    marginTop: spacing.lg,
  },
  timelineContainer: {
    marginTop: spacing.lg,
  },
  timelineTitle: {
    ...typography.titleMedium,
    color: colors.text,
    fontFamily: 'Inter_700Bold',
    marginBottom: spacing.lg,
  },
  errorTitle: {
    ...typography.headlineSmall,
    color: colors.text,
    fontFamily: 'Inter_700Bold',
    marginTop: spacing.md,
  },
  errorMessage: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  emptyTitle: {
    ...typography.headlineSmall,
    color: colors.text,
    fontFamily: 'Inter_700Bold',
    marginTop: spacing.md,
  },
  emptyMessage: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
    paddingHorizontal: spacing.lg,
  },
});
