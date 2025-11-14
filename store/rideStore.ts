// store/rideStore.ts
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

// Types
export interface Location {
  latitude: number;
  longitude: number;
  address: string;
  placeId?: string;
  name?: string;
}

export interface Taxi {
  id: number;
  driver: string;
  car: string;
  rating: number;
  plate: string;
  latitude: number;
  longitude: number;
  phone?: string;
  photo?: string;
}

export interface Reservation {
  id: string;
  taxiId: number;
  taxi: Taxi;
  pickup: Location;
  dropoff: Location;
  distance: number;
  price: number;
  estimatedTime: number; // in minutes
  status: 'pending' | 'confirmed' | 'driver_assigned' | 'picked_up' | 'completed' | 'cancelled';
  createdAt: string;
  scheduledTime?: string;
  notes?: string;
  paymentMethod: 'cash' | 'card' | 'wallet';
}

interface RideState {
  // Location states
  currentLocation: Location | null;
  pickupLocation: Location | null;
  dropoffLocation: Location | null;
  
  // Taxi states
  availableTaxis: Taxi[];
  selectedTaxi: Taxi | null;
  
  // Trip calculation
  distance: number;
  price: number;
  estimatedTime: number;
  
  // Reservation states
  activeReservation: Reservation | null;
  reservationHistory: Reservation[];
  
  // UI states
  isLoadingLocation: boolean;
  isSearchingTaxis: boolean;
  
  // Actions - Location
  setCurrentLocation: (location: Location) => void;
  setPickupLocation: (location: Location) => void;
  setDropoffLocation: (location: Location) => void;
  
  // Actions - Taxi
  setAvailableTaxis: (taxis: Taxi[]) => void;
  selectTaxi: (taxi: Taxi | null) => void;
  
  // Actions - Trip
  updateTripDetails: (distance: number, price: number, estimatedTime: number) => void;
  
  // Actions - Reservation
  createReservation: (data: Omit<Reservation, 'id' | 'createdAt' | 'status'>) => void;
  updateReservationStatus: (id: string, status: Reservation['status']) => void;
  cancelReservation: (id: string) => void;
  clearActiveReservation: () => void;
  
  // Actions - UI
  setLoadingLocation: (loading: boolean) => void;
  setSearchingTaxis: (searching: boolean) => void;
  
  // Utility actions
  reset: () => void;
}

const initialState = {
  currentLocation: null,
  pickupLocation: null,
  dropoffLocation: null,
  availableTaxis: [],
  selectedTaxi: null,
  distance: 0,
  price: 0,
  estimatedTime: 0,
  activeReservation: null,
  reservationHistory: [],
  isLoadingLocation: false,
  isSearchingTaxis: false,
};

export const useRideStore = create<RideState>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        // Location actions
        setCurrentLocation: (location) => 
          set({ currentLocation: location }, false, 'setCurrentLocation'),

        setPickupLocation: (location) => 
          set({ pickupLocation: location }, false, 'setPickupLocation'),

        setDropoffLocation: (location) => 
          set({ dropoffLocation: location }, false, 'setDropoffLocation'),

        // Taxi actions
        setAvailableTaxis: (taxis) => 
          set({ availableTaxis: taxis }, false, 'setAvailableTaxis'),

        selectTaxi: (taxi) => 
          set({ selectedTaxi: taxi }, false, 'selectTaxi'),

        // Trip actions
        updateTripDetails: (distance, price, estimatedTime) =>
          set({ 
            distance, 
            price, 
            estimatedTime 
          }, false, 'updateTripDetails'),

        // Reservation actions
        createReservation: (data) => {
          const reservation: Reservation = {
            ...data,
            id: `RES-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            createdAt: new Date().toISOString(),
            status: 'pending',
          };

          set((state) => ({
            activeReservation: reservation,
            reservationHistory: [reservation, ...state.reservationHistory],
          }), false, 'createReservation');
        },

        updateReservationStatus: (id, status) => {
          set((state) => {
            const updatedHistory = state.reservationHistory.map((res) =>
              res.id === id ? { ...res, status } : res
            );

            return {
              activeReservation: 
                state.activeReservation?.id === id
                  ? { ...state.activeReservation, status }
                  : state.activeReservation,
              reservationHistory: updatedHistory,
            };
          }, false, 'updateReservationStatus');
        },

        cancelReservation: (id) => {
          get().updateReservationStatus(id, 'cancelled');
          
          set((state) => ({
            activeReservation: 
              state.activeReservation?.id === id 
                ? null 
                : state.activeReservation,
            selectedTaxi: null,
          }), false, 'cancelReservation');
        },

        clearActiveReservation: () =>
          set({ 
            activeReservation: null,
            selectedTaxi: null,
          }, false, 'clearActiveReservation'),

        // UI actions
        setLoadingLocation: (loading) =>
          set({ isLoadingLocation: loading }, false, 'setLoadingLocation'),

        setSearchingTaxis: (searching) =>
          set({ isSearchingTaxis: searching }, false, 'setSearchingTaxis'),

        // Reset
        reset: () => 
          set(initialState, false, 'reset'),
      }),
      {
        name: 'ride-storage',
        partialize: (state) => ({
          reservationHistory: state.reservationHistory,
          currentLocation: state.currentLocation,
        }),
      }
    )
  )
);

// Selectors for optimized re-renders
export const selectCurrentLocation = (state: RideState) => state.currentLocation;
export const selectPickupLocation = (state: RideState) => state.pickupLocation;
export const selectDropoffLocation = (state: RideState) => state.dropoffLocation;
export const selectSelectedTaxi = (state: RideState) => state.selectedTaxi;
export const selectActiveReservation = (state: RideState) => state.activeReservation;
export const selectTripDetails = (state: RideState) => ({
  distance: state.distance,
  price: state.price,
  estimatedTime: state.estimatedTime,
});