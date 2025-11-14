// hooks/useReservation.ts
import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { Reservation, useRideStore } from '../store/rideStore';

export const useReservation = () => {
  const {
    activeReservation,
    selectedTaxi,
    pickupLocation,
    dropoffLocation,
    distance,
    price,
    estimatedTime,
    createReservation,
    updateReservationStatus,
    cancelReservation,
    clearActiveReservation,
  } = useRideStore();

  const [isProcessing, setIsProcessing] = useState(false);

  // Check if all required data is available for booking
  const canBook = useCallback(() => {
    return Boolean(
      selectedTaxi &&
      pickupLocation &&
      dropoffLocation &&
      distance > 0
    );
  }, [selectedTaxi, pickupLocation, dropoffLocation, distance]);

  // Create a new reservation
  const bookRide = useCallback(
    async (paymentMethod: 'cash' | 'card' | 'wallet' = 'cash') => {
      if (!canBook()) {
        Alert.alert('Error', 'Please select pickup, dropoff, and a taxi');
        return null;
      }

      setIsProcessing(true);

      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));

        const reservationData = {
          taxiId: selectedTaxi!.id,
          taxi: selectedTaxi!,
          pickup: pickupLocation!,
          dropoff: dropoffLocation!,
          distance,
          price,
          estimatedTime,
          paymentMethod,
        };

        createReservation(reservationData);

        // Simulate driver confirmation
        setTimeout(() => {
          if (activeReservation) {
            updateReservationStatus(activeReservation.id, 'confirmed');
          }
        }, 2000);

        setIsProcessing(false);
        return true;
      } catch (error) {
        setIsProcessing(false);
        Alert.alert('Error', 'Failed to create reservation');
        return false;
      }
    },
    [
      canBook,
      selectedTaxi,
      pickupLocation,
      dropoffLocation,
      distance,
      price,
      estimatedTime,
      createReservation,
      activeReservation,
      updateReservationStatus,
    ]
  );

  // Cancel the active reservation
  const cancelActiveReservation = useCallback(() => {
    if (!activeReservation) return;

    Alert.alert(
      'Cancel Reservation',
      'Are you sure you want to cancel this reservation?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes',
          style: 'destructive',
          onPress: () => {
            cancelReservation(activeReservation.id);
            Alert.alert('Success', 'Reservation cancelled');
          },
        },
      ]
    );
  }, [activeReservation, cancelReservation]);

  // Complete the reservation
  const completeReservation = useCallback(() => {
    if (!activeReservation) return;

    updateReservationStatus(activeReservation.id, 'completed');
    
    Alert.alert(
      '✅ Trip Completed',
      `Total: ${activeReservation.price.toFixed(2)} DH\n\nThank you for using our service!`,
      [
        {
          text: 'OK',
          onPress: () => clearActiveReservation(),
        },
      ]
    );
  }, [activeReservation, updateReservationStatus, clearActiveReservation]);

  // Simulate driver tracking
  const trackDriver = useCallback(() => {
    if (!activeReservation) return null;

    // In real app, this would fetch real-time driver location
    return {
      lat: activeReservation.taxi.latitude,
      lng: activeReservation.taxi.longitude,
      eta: activeReservation.estimatedTime,
    };
  }, [activeReservation]);

  return {
    activeReservation,
    isProcessing,
    canBook: canBook(),
    bookRide,
    cancelActiveReservation,
    completeReservation,
    trackDriver,
  };
};

// Hook for managing reservation history
export const useReservationHistory = () => {
  const { reservationHistory } = useRideStore();
  const [filter, setFilter] = useState<Reservation['status'] | 'all'>('all');

  const filteredHistory = useCallback(() => {
    if (filter === 'all') return reservationHistory;
    return reservationHistory.filter((res) => res.status === filter);
  }, [reservationHistory, filter]);

  const getStats = useCallback(() => {
    const total = reservationHistory.length;
    const completed = reservationHistory.filter((r) => r.status === 'completed').length;
    const cancelled = reservationHistory.filter((r) => r.status === 'cancelled').length;
    const totalSpent = reservationHistory
      .filter((r) => r.status === 'completed')
      .reduce((sum, r) => sum + r.price, 0);

    return {
      total,
      completed,
      cancelled,
      totalSpent,
      completionRate: total > 0 ? (completed / total) * 100 : 0,
    };
  }, [reservationHistory]);

  return {
    reservationHistory: filteredHistory(),
    filter,
    setFilter,
    stats: getStats(),
  };
};

// Hook for managing trip calculation
export const useTripCalculation = () => {
  const {
    pickupLocation,
    dropoffLocation,
    distance,
    price,
    estimatedTime,
    updateTripDetails,
  } = useRideStore();

  const [isCalculating, setIsCalculating] = useState(false);

  useEffect(() => {
    if (pickupLocation && dropoffLocation) {
      setIsCalculating(true);
      
      // In real app, this would call routing API
      const timer = setTimeout(() => {
        setIsCalculating(false);
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [pickupLocation, dropoffLocation]);

  const getPriceBreakdown = useCallback(() => {
    const BASE_FARE = 7;
    const PRICE_PER_KM = 3;
    
    return {
      baseFare: BASE_FARE,
      distanceFare: distance * PRICE_PER_KM,
      total: price,
      perKmRate: PRICE_PER_KM,
    };
  }, [distance, price]);

  const getEstimatedArrival = useCallback(() => {
    if (!estimatedTime) return null;
    
    const now = new Date();
    const arrival = new Date(now.getTime() + estimatedTime * 60000);
    return arrival;
  }, [estimatedTime]);

  return {
    distance,
    price,
    estimatedTime,
    isCalculating,
    priceBreakdown: getPriceBreakdown(),
    estimatedArrival: getEstimatedArrival(),
  };
};

// Hook for managing location search
export const useLocationSearch = () => {
  const {
    currentLocation,
    pickupLocation,
    dropoffLocation,
    setPickupLocation,
    setDropoffLocation,
  } = useRideStore();

  const [isSearching, setIsSearching] = useState(false);

  const swapLocations = useCallback(() => {
    if (pickupLocation && dropoffLocation) {
      setPickupLocation(dropoffLocation);
      setDropoffLocation(pickupLocation);
    }
  }, [pickupLocation, dropoffLocation, setPickupLocation, setDropoffLocation]);

  const useCurrentAsPickup = useCallback(() => {
    if (currentLocation) {
      setPickupLocation(currentLocation);
    }
  }, [currentLocation, setPickupLocation]);

//   const clearLocations = useCallback(() => {
//     setPickupLocation(null);
//     setDropoffLocation(null);
//   }, [setPickupLocation, setDropoffLocation]);

  const isValidTrip = useCallback(() => {
    return Boolean(
      pickupLocation &&
      dropoffLocation &&
      pickupLocation.latitude !== dropoffLocation.latitude &&
      pickupLocation.longitude !== dropoffLocation.longitude
    );
  }, [pickupLocation, dropoffLocation]);

  return {
    currentLocation,
    pickupLocation,
    dropoffLocation,
    isSearching,
    setIsSearching,
    swapLocations,
    useCurrentAsPickup,
    // clearLocations,
    isValidTrip: isValidTrip(),
  };
};