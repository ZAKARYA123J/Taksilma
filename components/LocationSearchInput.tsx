import GeocodingService from '@/services/geocodingService';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Keyboard,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
// OR use named imports:
// import { searchLocations, LocationData } from '@/services/geocodingService';

interface LocationSearchInputProps {
  value: string;
  onLocationSelect: (location: any) => void;
  placeholder?: string;
  userLocation?: any;
  type?: 'pickup' | 'dropoff';
}

export const LocationSearchInput: React.FC<LocationSearchInputProps> = ({
  value,
  onLocationSelect,
  placeholder = 'Enter location',
  userLocation,
  type = 'pickup',
}) => {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<TextInput>(null);
const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Update query when value prop changes
  useEffect(() => {
    setQuery(value);
  }, [value]);

  // Search locations with debounce
  const handleSearch = async (searchQuery: string) => {
    setQuery(searchQuery);
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (!searchQuery || searchQuery.length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setIsLoading(true);
    
    timeoutRef.current = setTimeout(async () => {
      try {
        // Using the service directly
        const results = await GeocodingService.searchLocations(searchQuery);
        setSuggestions(results);
        setShowSuggestions(true);
      } catch (error) {
        console.error('Search error:', error);
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    }, 500);
  };

  const handleLocationSelect = (location: any) => {
    setQuery(location.name);
    onLocationSelect(location);
    setShowSuggestions(false);
    Keyboard.dismiss();
  };

  const handleCurrentLocation = () => {
    if (userLocation) {
      setQuery(userLocation.name);
      onLocationSelect(userLocation);
      setShowSuggestions(false);
      Keyboard.dismiss();
    }
  };

  const clearInput = () => {
    setQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const renderSuggestionItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.suggestionItem}
      onPress={() => handleLocationSelect(item)}
    >
      <View style={styles.suggestionIcon}>
        <Text style={styles.suggestionIconText}>📍</Text>
      </View>
      <View style={styles.suggestionTextContainer}>
        <Text style={styles.suggestionTitle} numberOfLines={1}>
          {item.address || item.name.split(',')[0]}
        </Text>
        <Text style={styles.suggestionSubtitle} numberOfLines={2}>
          {item.name}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderHeader = () => {
    if (!userLocation || query.length > 0) return null;

    return (
      <TouchableOpacity
        style={styles.currentLocationButton}
        onPress={handleCurrentLocation}
      >
        <View style={styles.currentLocationIcon}>
          <Text style={styles.currentLocationIconText}>📍</Text>
        </View>
        <Text style={styles.currentLocationText}>Use current location</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <View style={styles.searchIcon}>
          <Text style={styles.searchIconText}>
            {type === 'pickup' ? '📍' : '🎯'}
          </Text>
        </View>
        
        <TextInput
          ref={inputRef}
          style={styles.input}
          value={query}
          onChangeText={handleSearch}
          placeholder={placeholder}
          placeholderTextColor="#9ca3af"
          onFocus={() => {
            if (suggestions.length > 0) {
              setShowSuggestions(true);
            }
          }}
          onBlur={() => {
            setTimeout(() => setShowSuggestions(false), 200);
          }}
        />
        
        {query.length > 0 && (
          <TouchableOpacity style={styles.clearButton} onPress={clearInput}>
            <Text style={styles.clearButtonText}>✕</Text>
          </TouchableOpacity>
        )}
        
        {isLoading && (
          <ActivityIndicator size="small" color="#3b82f6" style={styles.loader} />
        )}
      </View>

      {showSuggestions && (suggestions.length > 0 || userLocation) && (
        <View style={styles.suggestionsContainer}>
          <FlatList
            data={suggestions}
            keyExtractor={(item, index) => 
              `${item.latitude}-${item.longitude}-${index}`
            }
            renderItem={renderSuggestionItem}
            ListHeaderComponent={renderHeader}
            keyboardShouldPersistTaps="handled"
            style={styles.suggestionsList}
            contentContainerStyle={styles.suggestionsContent}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    zIndex: 1000,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchIconText: {
    fontSize: 16,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1f2937',
    paddingVertical: 8,
  },
  clearButton: {
    padding: 4,
    marginLeft: 8,
  },
  clearButtonText: {
    fontSize: 16,
    color: '#9ca3af',
    fontWeight: 'bold',
  },
  loader: {
    marginLeft: 8,
  },
  suggestionsContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    marginTop: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    maxHeight: 300,
    zIndex: 1001,
  },
  suggestionsList: {
    flex: 1,
  },
  suggestionsContent: {
    paddingVertical: 8,
  },
  currentLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  currentLocationIcon: {
    marginRight: 12,
  },
  currentLocationIconText: {
    fontSize: 16,
  },
  currentLocationText: {
    fontSize: 14,
    color: '#3b82f6',
    fontWeight: '600',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  suggestionIcon: {
    marginRight: 12,
  },
  suggestionIconText: {
    fontSize: 16,
  },
  suggestionTextContainer: {
    flex: 1,
  },
  suggestionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  suggestionSubtitle: {
    fontSize: 12,
    color: '#6b7280',
  },
});