// services/geocodingService.ts

export interface LocationData {
  name: string;
  latitude: number;
  longitude: number;
  address?: string;
  city?: string;
  country?: string;
}

// Mock data for fallback
const MOCK_LOCATIONS: LocationData[] = [
  {
    name: "Casablanca, Morocco",
    latitude: 33.5731,
    longitude: -7.5898,
    address: "Casablanca, Morocco",
    city: "Casablanca",
    country: "Morocco"
  },
  {
    name: "Mohammed V Airport, Casablanca",
    latitude: 33.3675,
    longitude: -7.58,
    address: "Mohammed V International Airport, Casablanca",
    city: "Casablanca",
    country: "Morocco"
  },
  {
    name: "Hassan II Mosque, Casablanca",
    latitude: 33.5457,
    longitude: -7.6328,
    address: "Hassan II Mosque, Casablanca",
    city: "Casablanca",
    country: "Morocco"
  },
  {
    name: "Morocco Mall, Casablanca",
    latitude: 33.5675,
    longitude: -7.6833,
    address: "Morocco Mall, Casablanca",
    city: "Casablanca",
    country: "Morocco"
  },
  {
    name: "Old Medina, Casablanca",
    latitude: 33.5975,
    longitude: -7.6158,
    address: "Old Medina, Casablanca",
    city: "Casablanca",
    country: "Morocco"
  }
];

class GeocodingService {
  private static readonly NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org';

  // Reverse geocoding with better error handling
  static async reverseGeocode(latitude: number, longitude: number): Promise<LocationData | null> {
    try {
      // Create a timeout promise
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Request timeout')), 5000)
      );

      // Create the fetch promise
      const fetchPromise = fetch(
        `${this.NOMINATIM_BASE_URL}/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
        {
          headers: {
            'Accept': 'application/json',
            'User-Agent': 'RideShareApp/1.0'
          }
        }
      );

      const response = await Promise.race([fetchPromise, timeoutPromise]);

      // Check if response is HTML (error page)
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Invalid response format: expected JSON');
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const text = await response.text();
      
      // Additional check for empty response
      if (!text) {
        throw new Error('Empty response from server');
      }

      const data = JSON.parse(text);

      if (!data || data.error) {
        return this.getMockLocation(latitude, longitude);
      }

      return {
        name: data.display_name,
        latitude: parseFloat(data.lat),
        longitude: parseFloat(data.lon),
        address: this.formatAddress(data.address),
        city: data.address?.city || data.address?.town || data.address?.village,
        country: data.address?.country,
      };
    } catch (error) {
      console.warn('Reverse geocoding failed, using mock data:', error);
      return this.getMockLocation(latitude, longitude);
    }
  }

  // Forward geocoding with fallback
  static async forwardGeocode(query: string): Promise<LocationData[]> {
    try {
      if (!query || query.trim().length < 2) {
        return this.getMockSuggestions(query);
      }

      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Request timeout')), 5000)
      );

      const fetchPromise = fetch(
        `${this.NOMINATIM_BASE_URL}/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`,
        {
          headers: {
            'Accept': 'application/json',
            'User-Agent': 'RideShareApp/1.0'
          }
        }
      );

      const response = await Promise.race([fetchPromise, timeoutPromise]);

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Invalid response format');
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const text = await response.text();
      
      if (!text) {
        return this.getMockSuggestions(query);
      }

      const data = JSON.parse(text);

      if (!data || !Array.isArray(data)) {
        return this.getMockSuggestions(query);
      }

      return data.map((item: any) => ({
        name: item.display_name,
        latitude: parseFloat(item.lat),
        longitude: parseFloat(item.lon),
        address: this.formatAddress(item.address),
        city: item.address?.city || item.address?.town || item.address?.village,
        country: item.address?.country,
      }));
    } catch (error) {
      console.warn('Forward geocoding failed, using mock data:', error);
      return this.getMockSuggestions(query);
    }
  }

  // Search locations with debouncing
  static async searchLocations(query: string): Promise<LocationData[]> {
    return await this.forwardGeocode(query);
  }

  // Mock data fallbacks
  private static getMockLocation(latitude: number, longitude: number): LocationData {
    // Find the closest mock location or return default
    const closestLocation = MOCK_LOCATIONS.reduce((closest, location) => {
      const distance = this.calculateDistance(
        { latitude, longitude },
        { latitude: location.latitude, longitude: location.longitude }
      );
      return distance < closest.distance ? { location, distance } : closest;
    }, { location: MOCK_LOCATIONS[0], distance: Infinity });

    return {
      ...closestLocation.location,
      latitude,
      longitude
    };
  }

  private static getMockSuggestions(query: string): LocationData[] {
    if (!query) return MOCK_LOCATIONS;

    const searchTerm = query.toLowerCase();
    return MOCK_LOCATIONS.filter(location =>
      location.name.toLowerCase().includes(searchTerm) ||
      location.address?.toLowerCase().includes(searchTerm) ||
      location.city?.toLowerCase().includes(searchTerm)
    ).slice(0, 5);
  }

  // Helper functions
  private static formatAddress(address: any): string {
    if (!address) return '';

    const parts = [];
    if (address.road) parts.push(address.road);
    if (address.neighbourhood) parts.push(address.neighbourhood);
    if (address.suburb) parts.push(address.suburb);
    if (address.city) parts.push(address.city);
    if (address.town) parts.push(address.town);
    if (address.county) parts.push(address.county);
    if (address.country) parts.push(address.country);

    return parts.join(', ') || 'Unknown location';
  }

  static calculateDistance(
    point1: { latitude: number; longitude: number },
    point2: { latitude: number; longitude: number }
  ): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.deg2rad(point2.latitude - point1.latitude);
    const dLon = this.deg2rad(point2.longitude - point1.longitude);
    
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(point1.latitude)) * Math.cos(this.deg2rad(point2.latitude)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    
    return distance;
  }

  private static deg2rad(deg: number): number {
    return deg * (Math.PI/180);
  }
}

export default GeocodingService;