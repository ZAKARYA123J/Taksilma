import { LocationSearchInput } from '@/components/LocationSearchInput';
import GeocodingService from '@/services/geocodingService';
import { useRideStore } from '@/store/rideStore';
import { calculatePrice } from "@/utils/calculatePrice";
import { CalculateDistance } from "@/utils/distance";
import BottomSheet, { BottomSheetFlatList } from "@gorhom/bottom-sheet";
import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  Alert,
  Modal,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import MapView, { Marker, Polyline } from 'react-native-maps';

export default function RideShareApp() {

  const {
    currentLocation,
    pickupLocation,
    dropoffLocation,
    selectedTaxi,
    availableTaxis,
    distance,
    price,
    estimatedTime,
    activeReservation,
    setCurrentLocation,
    setPickupLocation,
    setDropoffLocation,
    selectTaxi,
    setAvailableTaxis,
    updateTripDetails,
    createReservation,
    updateReservationStatus,
    cancelReservation,
  } = useRideStore();

  const mapRef = useRef<MapView>(null);
  const sheetRef = useRef<BottomSheet>(null);
  const [showReservationModal, setShowReservationModal] = React.useState(false);

  const [region, setRegion] = React.useState({
    latitude: 33.5731,
    longitude: -7.5898,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });

  // Mock taxis data
  const mockTaxis = useMemo(() => [
    {
      id: 1,
      driver: 'Ahmed Benali',
      car: 'Dacia Logan',
      rating: 4.8,
      plate: 'A-12345',
      latitude: 33.5750,
       address:"",
      longitude: -7.5920,
      phone: '+212 6XX-XXXXXX',
    },
    {
      id: 2,
      driver: 'Fatima Alaoui',
      address:"",
      car: 'Peugeot 208',
      rating: 4.9,
      plate: 'B-67890',
      latitude: 33.5715,
      longitude: -7.5880,
      phone: '+212 6XX-XXXXXX',
    },
    {
      id: 3,
      driver: 'Mohamed Idrissi',
      car: 'Renault Clio',
       address:"",
      rating: 4.7,
      plate: 'C-24680',
      latitude: 33.5760,
      longitude: -7.5910,
      phone: '+212 6XX-XXXXXX',
    },
    {
      id: 4,
      driver: 'Khadija Bouazza',
      car: 'Hyundai i10',
      rating: 4.6,
      plate: 'D-13579',
      latitude: 33.5720,
      longitude: -7.5865,
      phone: '+212 6XX-XXXXXX',
    },
  ], []);

  const snapPoints = useMemo(() => ["30%", "50%", "75%"], []);

  // Initialize location and taxis
 // In your main component, update the useEffect
useEffect(() => {
  const initializeApp = async () => {
    try {
      // Get current location with reverse geocoding
      const initialCoords = { latitude: 33.5731, longitude: -7.5898 };
      
      // Use the service directly
      const locationData = await GeocodingService.reverseGeocode(
        initialCoords.latitude,
        initialCoords.longitude
      );

      if (locationData) {
        setCurrentLocation(locationData);
        setPickupLocation(locationData);
      }

      setRegion({
        ...initialCoords,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });

      // Load taxis
      setAvailableTaxis(mockTaxis);
    } catch (error) {
      console.error('Initialization error:', error);
      // Fallback: set default location even if geocoding fails
      const defaultLocation = {
        name: 'Casablanca, Morocco',
        address:"",
        latitude: 33.5731,
        longitude: -7.5898,
      };
      setCurrentLocation(defaultLocation);
      setPickupLocation(defaultLocation);
      setAvailableTaxis(mockTaxis);
    }
  };

  initializeApp();
}, []);

  // Calculate trip details when locations change
  useEffect(() => {
    if (pickupLocation && dropoffLocation) {
      const dist = CalculateDistance(
        { latitude: pickupLocation.latitude, longitude: pickupLocation.longitude },
        { latitude: dropoffLocation.latitude, longitude: dropoffLocation.longitude }
      );
      const calculatedPrice = calculatePrice(dist);
      const eta = Math.ceil(dist * 3); // 3 minutes per km estimate

      updateTripDetails(dist, calculatedPrice, eta);

      // Animate map to show both points
      if (mapRef.current) {
        mapRef.current.fitToCoordinates(
          [
            { latitude: pickupLocation.latitude, longitude: pickupLocation.longitude },
            { latitude: dropoffLocation.latitude, longitude: dropoffLocation.longitude },
          ],
          {
            edgePadding: { top: 100, right: 50, bottom: 300, left: 50 },
            animated: true,
          }
        );
      }
    }
  }, [pickupLocation, dropoffLocation]);

  const recenterMap = () => {
    if (currentLocation) {
      mapRef.current?.animateToRegion({
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }, 1000);
    }
  };

  const handleTaxiSelect = (taxi: typeof mockTaxis[0]) => {
    selectTaxi(taxi);
    sheetRef.current?.snapToIndex(2);
  };

  const handleReservation = () => {
    if (selectedTaxi && pickupLocation && dropoffLocation) {
      setShowReservationModal(true);
    }
  };

  const confirmReservation = () => {
    if (selectedTaxi && pickupLocation && dropoffLocation) {
      createReservation({
        taxiId: selectedTaxi.id,
        taxi: selectedTaxi,
        pickup: pickupLocation,
        dropoff: dropoffLocation,
        distance,
        price,
        estimatedTime,
        paymentMethod: 'cash',
      });

      setShowReservationModal(false);
      
      Alert.alert(
        '✅ Réservation Confirmée',
        `${selectedTaxi.driver} arrive dans ${estimatedTime} minutes!\n\nRéférence: ${activeReservation?.id}`,
        [{ 
          text: 'OK',
          onPress: () => {
            selectTaxi(null);
            sheetRef.current?.snapToIndex(0);
          }
        }]
      );
    }
  };

  const cancelReservationHandler = () => {
    setShowReservationModal(false);
  };

  const renderTaxiItem = useCallback(({ item }: any) => {
    const taxiDistance = pickupLocation 
      ? CalculateDistance(
          { latitude: pickupLocation.latitude, longitude: pickupLocation.longitude },
          { latitude: item.latitude, longitude: item.longitude }
        )
      : 0;

    return (
      <TouchableOpacity 
        style={[
          styles.taxiCard,
          selectedTaxi?.id === item.id && styles.selectedTaxiCard
        ]}
        onPress={() => handleTaxiSelect(item)}
      >
        <View style={styles.taxiInfo}>
          <Text style={styles.driverName}>{item.driver}</Text>
          <Text style={styles.carModel}>{item.car} • {item.plate}</Text>
          <View style={styles.ratingContainer}>
            <Text style={styles.rating}>⭐ {item.rating}</Text>
            <Text style={styles.distanceText}> • {taxiDistance.toFixed(2)} km</Text>
          </View>
        </View>
        <View style={styles.taxiPrice}>
          <Text style={styles.priceText}>{calculatePrice(taxiDistance).toFixed(2)} DH</Text>
          <Text style={styles.etaText}>~{Math.ceil(taxiDistance * 3)} min</Text>
        </View>
      </TouchableOpacity>
    );
  }, [pickupLocation, selectedTaxi]);

  return (
    <GestureHandlerRootView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={region}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {/* Route Line */}
        {pickupLocation && dropoffLocation && (
          <Polyline
            coordinates={[
              { latitude: pickupLocation.latitude, longitude: pickupLocation.longitude },
              { latitude: dropoffLocation.latitude, longitude: dropoffLocation.longitude }
            ]}
            strokeColor="#3b82f6"
            strokeWidth={4}
            lineDashPattern={[1]}
          />
        )}

        {/* Pickup Marker */}
        {pickupLocation && (
          <Marker
            coordinate={{ latitude: pickupLocation.latitude, longitude: pickupLocation.longitude }}
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View style={styles.pickupMarker}>
              <View style={styles.pickupMarkerInner} />
            </View>
          </Marker>
        )}

        {/* Dropoff Marker */}
        {dropoffLocation && (
          <Marker
            coordinate={{ latitude: dropoffLocation.latitude, longitude: dropoffLocation.longitude }}
            anchor={{ x: 0.5, y: 1 }}
          >
            <View style={styles.markerContainer}>
              <View style={styles.marker}>
                <Text style={styles.markerText}>🎯</Text>
              </View>
              <View style={styles.markerArrow} />
            </View>
          </Marker>
        )}

        {/* Taxi Markers */}
        {availableTaxis.map((taxi:any) => (
          <Marker
            key={taxi.id}
            coordinate={{ latitude: taxi.latitude, longitude: taxi.longitude }}
            onPress={() => handleTaxiSelect(taxi)}
          >
            <View style={[
              styles.taxiMarker,
              selectedTaxi?.id === taxi.id && styles.selectedTaxiMarker
            ]}>
              <Text style={styles.taxiEmoji}>🚕</Text>
            </View>
          </Marker>
        ))}
      </MapView>

      <View style={styles.avatarContainer}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>👤</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.recenterButton}
        onPress={recenterMap}
      >
        <View style={styles.recenterIcon}>
          <View style={styles.recenterDot} />
        </View>
      </TouchableOpacity>

      {pickupLocation && dropoffLocation && (
        <View style={styles.infoCard}>
          <Text style={styles.infoText}>Distance: {distance.toFixed(2)} km</Text>
          <Text style={styles.priceInfo}>Prix: {price.toFixed(2)} DH</Text>
          <Text style={styles.etaInfo}>Temps: ~{estimatedTime} min</Text>
        </View>
      )}

      <BottomSheet
        ref={sheetRef}
        snapPoints={snapPoints}
        index={0}
        enablePanDownToClose={false}
      >
        <View style={styles.sheetContent}>
          {/* Location Inputs */}
          <View style={styles.locationSection}>
            <Text style={styles.label}>PICKUP</Text>
            <LocationSearchInput
              value={pickupLocation?.name || ''}
              onLocationSelect={setPickupLocation}
              placeholder="Enter pickup location"
              userLocation={currentLocation}
              type="pickup"
            />
          </View>

          <View style={styles.dottedLineContainer}>
            <View style={styles.dottedLine} />
          </View>

          <View style={styles.locationSection}>
            <Text style={styles.label}>DROP-OFF</Text>
            <LocationSearchInput
              value={dropoffLocation?.name || ''}
              onLocationSelect={setDropoffLocation}
              placeholder="Enter destination"
              userLocation={currentLocation}
              type="dropoff"
            />
          </View>

          {/* Available Taxis List */}
          <Text style={styles.sectionTitle}>
            Taxis Disponibles ({availableTaxis.length})
          </Text>
          
          <BottomSheetFlatList
            data={availableTaxis}
            keyExtractor={(item: any) => item.id.toString()}
            renderItem={renderTaxiItem}
            contentContainerStyle={styles.taxiList}
          />

          {/* Reservation Button */}
          {selectedTaxi && pickupLocation && dropoffLocation && (
            <TouchableOpacity 
              style={styles.reserveButton}
              onPress={handleReservation}
            >
              <Text style={styles.reserveButtonText}>
                Réserver - {price.toFixed(2)} DH
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </BottomSheet>

      {/* Reservation Modal */}
      <Modal
        visible={showReservationModal}
        transparent={true}
        animationType="fade"
        onRequestClose={cancelReservationHandler}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Confirmer la Réservation</Text>
              <TouchableOpacity onPress={cancelReservationHandler}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            {selectedTaxi && pickupLocation && dropoffLocation && (
              <>
                <View style={styles.driverCard}>
                  <View style={styles.driverAvatar}>
                    <Text style={styles.driverAvatarText}>
                      {selectedTaxi.driver.charAt(0)}
                    </Text>
                  </View>
                  <View style={styles.driverDetails}>
                    <Text style={styles.driverNameModal}>{selectedTaxi.driver}</Text>
                    <Text style={styles.carModelModal}>{selectedTaxi.car}</Text>
                    <View style={styles.ratingRow}>
                      <Text style={styles.ratingModal}>⭐ {selectedTaxi.rating}</Text>
                      <Text style={styles.plateModal}> • {selectedTaxi.plate}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.tripDetails}>
                  <View style={styles.tripRow}>
                    <Text style={styles.tripLabel}>📍 Départ</Text>
                    <Text style={styles.tripValue} numberOfLines={1}>
                      {pickupLocation.name}
                    </Text>
                  </View>
                  
                  <View style={styles.tripDivider} />
                  
                  <View style={styles.tripRow}>
                    <Text style={styles.tripLabel}>🎯 Arrivée</Text>
                    <Text style={styles.tripValue} numberOfLines={1}>
                      {dropoffLocation.name}
                    </Text>
                  </View>
                  
                  <View style={styles.tripDivider} />
                  
                  <View style={styles.tripRow}>
                    <Text style={styles.tripLabel}>📏 Distance</Text>
                    <Text style={styles.tripValue}>{distance.toFixed(2)} km</Text>
                  </View>
                  
                  <View style={styles.tripDivider} />
                  
                  <View style={styles.tripRow}>
                    <Text style={styles.tripLabel}>⏱️ Temps estimé</Text>
                    <Text style={styles.tripValue}>~{estimatedTime} min</Text>
                  </View>
                </View>

                <View style={styles.priceSummary}>
                  <View style={styles.priceRow}>
                    <Text style={styles.priceLabel}>Prise en charge</Text>
                    <Text style={styles.priceAmount}>7 DH</Text>
                  </View>
                  <View style={styles.priceRow}>
                    <Text style={styles.priceLabel}>
                      Trajet ({distance.toFixed(2)} km × 3 DH)
                    </Text>
                    <Text style={styles.priceAmount}>{(distance * 3).toFixed(2)} DH</Text>
                  </View>
                  <View style={styles.totalDivider} />
                  <View style={styles.priceRow}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalAmount}>{price.toFixed(2)} DH</Text>
                  </View>
                </View>

                <View style={styles.modalActions}>
                  <TouchableOpacity 
                    style={styles.cancelButton}
                    onPress={cancelReservationHandler}
                  >
                    <Text style={styles.cancelButtonText}>Annuler</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.confirmButton}
                    onPress={confirmReservation}
                  >
                    <Text style={styles.confirmButtonText}>Confirmer</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  map: {
    flex: 1,
  },
  avatarContainer: {
    position: 'absolute',
    top: 60,
    left: 20,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarText: {
    fontSize: 24,
  },
  markerContainer: {
    alignItems: 'center',
  },
  marker: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    borderWidth: 3,
    borderColor: '#fff',
  },
  markerText: {
    fontSize: 24,
  },
  markerArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderTopWidth: 14,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#ef4444',
    marginTop: -3,
  },
  pickupMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#10b981',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  pickupMarkerInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#fff',
  },
  taxiMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    borderWidth: 2,
    borderColor: '#fbbf24',
  },
  selectedTaxiMarker: {
    borderColor: '#3b82f6',
    borderWidth: 3,
    transform: [{ scale: 1.2 }],
  },
  taxiEmoji: {
    fontSize: 20,
  },
  recenterButton: {
    position: 'absolute',
    top: 120,
    right: 20,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  recenterIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#1f2937',
    justifyContent: 'center',
    alignItems: 'center',
  },
  recenterDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3b82f6',
  },
  infoCard: {
    position: 'absolute',
    top: 60,
    right: 20,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoText: {
    fontSize: 14,
    color: '#1f2937',
    fontWeight: '600',
  },
  priceInfo: {
    fontSize: 16,
    color: '#10b981',
    fontWeight: '700',
    marginTop: 4,
  },
  etaInfo: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  sheetContent: {
    flex: 1,
    paddingHorizontal: 24,
  },
  locationSection: {
    marginBottom: 20,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: '#9ca3af',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  dottedLineContainer: {
    marginLeft: 10,
    marginBottom: 20,
  },
  dottedLine: {
    width: 2,
    height: 32,
    borderLeftWidth: 2,
    borderLeftColor: '#d1d5db',
    borderStyle: 'dashed',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12,
    marginTop: 12,
  },
  taxiList: {
    paddingBottom: 100,
  },
  taxiCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedTaxiCard: {
    borderColor: '#3b82f6',
    backgroundColor: '#eff6ff',
  },
  taxiInfo: {
    flex: 1,
  },
  driverName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 4,
  },
  carModel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontSize: 14,
    color: '#1f2937',
  },
  distanceText: {
    fontSize: 14,
    color: '#6b7280',
  },
  taxiPrice: {
    alignItems: 'flex-end',
  },
  priceText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#10b981',
  },
  etaText: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  reserveButton: {
    position: 'absolute',
    bottom: 20,
    left: 24,
    right: 24,
    backgroundColor: '#3b82f6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  reserveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
  },
  closeButton: {
    fontSize: 28,
    color: '#6b7280',
    fontWeight: '300',
  },
  driverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  driverAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  driverAvatarText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
  },
  driverDetails: {
    flex: 1,
  },
  driverNameModal: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 4,
  },
  carModelModal: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingModal: {
    fontSize: 14,
    color: '#1f2937',
  },
  plateModal: {
    fontSize: 14,
    color: '#6b7280',
  },
  tripDetails: {
    backgroundColor: '#f9fafb',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  tripRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  tripLabel: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '600',
    flex: 1,
  },
  tripValue: {
    fontSize: 14,
    color: '#1f2937',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  tripDivider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 4,
  },
  priceSummary: {
    backgroundColor: '#eff6ff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  priceLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  priceAmount: {
    fontSize: 14,
    color: '#1f2937',
    fontWeight: '600',
  },
  totalDivider: {
    height: 2,
    backgroundColor: '#3b82f6',
    marginVertical: 8,
  },
  totalLabel: {
    fontSize: 18,
    color: '#1f2937',
    fontWeight: '700',
  },
  totalAmount: {
    fontSize: 20,
    color: '#3b82f6',
    fontWeight: '700',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#6b7280',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButton: {
    flex: 1,
    backgroundColor: '#3b82f6',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});