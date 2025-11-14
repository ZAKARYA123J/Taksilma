// screens/ReservationHistoryScreen.tsx
import { format } from 'date-fns';
import React from 'react';
import {
    FlatList,
    SafeAreaView,
    StyleSheet,
    Text,
    View
} from 'react-native';
import { Reservation, useRideStore } from '../store/rideStore';

export const ReservationHistoryScreen: React.FC = () => {
  const { reservationHistory, activeReservation } = useRideStore();

  const getStatusColor = (status: Reservation['status']) => {
    switch (status) {
      case 'confirmed':
      case 'completed':
        return '#10b981';
      case 'pending':
        return '#f59e0b';
      case 'driver_assigned':
      case 'picked_up':
        return '#3b82f6';
      case 'cancelled':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const getStatusText = (status: Reservation['status']) => {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'confirmed':
        return 'Confirmé';
      case 'driver_assigned':
        return 'Chauffeur assigné';
      case 'picked_up':
        return 'En cours';
      case 'completed':
        return 'Terminé';
      case 'cancelled':
        return 'Annulé';
      default:
        return status;
    }
  };

  const renderReservationItem = ({ item }: { item: Reservation }) => {
    const isActive = activeReservation?.id === item.id;

    return (
      <View style={[styles.reservationCard, isActive && styles.activeCard]}>
        {isActive && (
          <View style={styles.activeBadge}>
            <Text style={styles.activeBadgeText}>ACTIF</Text>
          </View>
        )}

        <View style={styles.cardHeader}>
          <Text style={styles.reservationId}>#{item.id.slice(-8)}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
          </View>
        </View>

        <View style={styles.cardBody}>
          {/* Driver Info */}
          <View style={styles.driverSection}>
            <View style={styles.driverAvatarSmall}>
              <Text style={styles.driverAvatarTextSmall}>
                {item.taxi.driver.charAt(0)}
              </Text>
            </View>
            <View style={styles.driverInfo}>
              <Text style={styles.driverNameText}>{item.taxi.driver}</Text>
              <Text style={styles.carInfoText}>
                {item.taxi.car} • {item.taxi.plate}
              </Text>
            </View>
            <Text style={styles.ratingText}>⭐ {item.taxi.rating}</Text>
          </View>

          {/* Route Info */}
          <View style={styles.routeSection}>
            <View style={styles.routeRow}>
              <View style={styles.pickupDotSmall} />
              <Text style={styles.locationText} numberOfLines={1}>
                {item.pickup.name || item.pickup.address}
              </Text>
            </View>

            <View style={styles.routeLine} />

            <View style={styles.routeRow}>
              <View style={styles.dropoffPinSmall}>
                <View style={styles.pinCircleSmall} />
                <View style={styles.pinPointSmall} />
              </View>
              <Text style={styles.locationText} numberOfLines={1}>
                {item.dropoff.name || item.dropoff.address}
              </Text>
            </View>
          </View>

          {/* Trip Details */}
          <View style={styles.tripDetailsSection}>
            <View style={styles.tripDetailItem}>
              <Text style={styles.tripDetailLabel}>Distance</Text>
              <Text style={styles.tripDetailValue}>{item.distance.toFixed(2)} km</Text>
            </View>
            <View style={styles.tripDetailItem}>
              <Text style={styles.tripDetailLabel}>Prix</Text>
              <Text style={styles.tripDetailValue}>{item.price.toFixed(2)} DH</Text>
            </View>
            <View style={styles.tripDetailItem}>
              <Text style={styles.tripDetailLabel}>Temps</Text>
              <Text style={styles.tripDetailValue}>~{item.estimatedTime} min</Text>
            </View>
          </View>

          {/* Date */}
          <Text style={styles.dateText}>
            {format(new Date(item.createdAt), 'dd MMM yyyy • HH:mm')}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Historique des Réservations</Text>
        <Text style={styles.headerSubtitle}>
          {reservationHistory.length} réservation(s)
        </Text>
      </View>

      <FlatList
        data={reservationHistory}
        keyExtractor={(item) => item.id}
        renderItem={renderReservationItem}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyTitle}>Aucune réservation</Text>
            <Text style={styles.emptySubtitle}>
              Vos réservations apparaîtront ici
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  listContainer: {
    padding: 16,
  },
  reservationCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  activeCard: {
    borderWidth: 2,
    borderColor: '#3b82f6',
  },
  activeBadge: {
    position: 'absolute',
    top: -8,
    right: 16,
    backgroundColor: '#3b82f6',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 1,
  },
  activeBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  reservationId: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  cardBody: {
    gap: 16,
  },
  driverSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  driverAvatarSmall: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  driverAvatarTextSmall: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  driverInfo: {
    flex: 1,
  },
  driverNameText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 4,
  },
  carInfoText: {
    fontSize: 14,
    color: '#6b7280',
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
  },
  routeSection: {
    paddingLeft: 4,
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pickupDotSmall: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#10b981',
    backgroundColor: '#d1fae5',
    marginRight: 12,
  },
  dropoffPinSmall: {
    width: 16,
    height: 20,
    marginRight: 12,
    alignItems: 'center',
  },
  pinCircleSmall: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#ef4444',
  },
  pinPointSmall: {
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#ef4444',
    marginTop: -3,
  },
  locationText: {
    flex: 1,
    fontSize: 14,
    color: '#1f2937',
  },
  routeLine: {
    width: 2,
    height: 24,
    backgroundColor: '#d1d5db',
    marginLeft: 7,
    marginVertical: 4,
  },
  tripDetailsSection: {
    flexDirection: 'row',
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 12,
    justifyContent: 'space-around',
  },
  tripDetailItem: {
    alignItems: 'center',
  },
  tripDetailLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  tripDetailValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1f2937',
  },
  dateText: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
});