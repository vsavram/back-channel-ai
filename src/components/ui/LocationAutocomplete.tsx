// src/components/ui/LocationAutocomplete.tsx
"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface LocationAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  types?: string[];
  componentRestrictions?: google.maps.places.ComponentRestrictions;
  instanceId?: string;
}

interface PlacePrediction {
  place_id: string;
  description: string;
  structured_formatting: {
    main_text: string;
    secondary_text: string;
  };
  types: string[];
}

export function LocationAutocomplete({ 
  value, 
  onChange, 
  placeholder = "Enter city and state", 
  className = "",
  types = ['(cities)'],
  componentRestrictions,
  instanceId = Math.random().toString(36)
}: LocationAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<PlacePrediction[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const autocompleteService = useRef<google.maps.places.AutocompleteService | null>(null);
  const placesService = useRef<google.maps.places.PlacesService | null>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const componentMountedRef = useRef(true);

  // Debug logging
  useEffect(() => {
    console.log(`LocationAutocomplete ${instanceId}: isOpen=${isOpen}, suggestions=${suggestions.length}, value="${value}"`);
  }, [isOpen, suggestions.length, value, instanceId]);

  // Initialize Google Places services
  useEffect(() => {
    if (typeof window !== 'undefined' && window.google?.maps && !autocompleteService.current) {
      try {
        autocompleteService.current = new window.google.maps.places.AutocompleteService();
        const mapDiv = document.createElement('div');
        mapDiv.style.display = 'none';
        const map = new window.google.maps.Map(mapDiv);
        placesService.current = new window.google.maps.places.PlacesService(map);
        console.log(`LocationAutocomplete ${instanceId}: Initialized successfully`);
      } catch (error) {
        console.error(`LocationAutocomplete ${instanceId}: Initialization failed:`, error);
      }
    }
  }, [instanceId]);

  // Cleanup on unmount
  useEffect(() => {
    componentMountedRef.current = true;
    return () => {
      componentMountedRef.current = false;
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  const searchPlaces = useCallback(async (input: string) => {
    if (!componentMountedRef.current || !autocompleteService.current || input.length < 2 || isSelecting) {
      return;
    }

    setLoading(true);
    
    try {
      const request: google.maps.places.AutocompletionRequest = {
        input: input.trim(),
        types: types,
        componentRestrictions: componentRestrictions
      };

      autocompleteService.current.getPlacePredictions(
        request,
        (predictions, status) => {
          if (!componentMountedRef.current) return;
          
          setLoading(false);
          
          if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions) {
            // Enhanced filtering for locations
            const filteredPredictions = predictions.filter(prediction => {
              const desc = prediction.description.toLowerCase();
              const inputLower = input.toLowerCase();
              
              // Prioritize exact matches and relevant locations
              return desc.includes(inputLower) || 
                     prediction.structured_formatting.main_text.toLowerCase().includes(inputLower);
            });

            setSuggestions(filteredPredictions.slice(0, 8)); // Limit to 8 suggestions
            setIsOpen(filteredPredictions.length > 0);
          } else {
            setSuggestions([]);
            setIsOpen(false);
          }
        }
      );
    } catch (error) {
      console.error(`LocationAutocomplete ${instanceId}: Search error:`, error);
      setLoading(false);
      setSuggestions([]);
      setIsOpen(false);
    }
  }, [types, componentRestrictions, isSelecting, instanceId]);

  // Debounced search effect
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (value.length >= 2 && !isSelecting) {
      searchTimeoutRef.current = setTimeout(() => {
        searchPlaces(value);
      }, 300);
    } else {
      setSuggestions([]);
      setIsOpen(false);
      setLoading(false);
    }

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [value, searchPlaces, isSelecting]);

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!componentMountedRef.current) return;
      
      const target = event.target as Node;
      if (containerRef.current && !containerRef.current.contains(target)) {
        setIsOpen(false);
        setIsSelecting(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!componentMountedRef.current) return;
      
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
        setIsSelecting(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelectLocation = useCallback(async (prediction: PlacePrediction) => {
    if (!componentMountedRef.current) return;
    
    setIsSelecting(true);
    setIsOpen(false);
    setSuggestions([]);
    setLoading(false);
    
    try {
      if (placesService.current) {
        const request: google.maps.places.PlaceDetailsRequest = {
          placeId: prediction.place_id,
          fields: ['formatted_address', 'address_components', 'geometry']
        };

        placesService.current.getDetails(request, (place, status) => {
          if (!componentMountedRef.current) return;
          
          if (status === window.google.maps.places.PlacesServiceStatus.OK && place) {
            // Format the location nicely (City, State or City, Country)
            const addressComponents = place.address_components || [];
            let formattedLocation = '';
            
            let city = '', state = '', country = '';
            
            addressComponents.forEach(component => {
              const types = component.types;
              if (types.includes('locality')) {
                city = component.long_name;
              } else if (types.includes('administrative_area_level_1')) {
                state = component.short_name;
              } else if (types.includes('country')) {
                country = component.long_name;
              }
            });

            if (city && state) {
              formattedLocation = `${city}, ${state}`;
            } else if (city && country) {
              formattedLocation = `${city}, ${country}`;
            } else {
              formattedLocation = place.formatted_address || prediction.description;
            }

            onChange(formattedLocation);
          } else {
            onChange(prediction.description);
          }
          
          setTimeout(() => {
            if (componentMountedRef.current) {
              setIsSelecting(false);
            }
          }, 200);
        });
      } else {
        onChange(prediction.description);
        setTimeout(() => {
          if (componentMountedRef.current) {
            setIsSelecting(false);
          }
        }, 200);
      }
    } catch (error) {
      console.error(`LocationAutocomplete ${instanceId}: Selection error:`, error);
      onChange(prediction.description);
      if (componentMountedRef.current) {
        setIsSelecting(false);
      }
    }
    
    if (inputRef.current) {
      inputRef.current.blur();
    }
  }, [onChange, instanceId]);

  const getLocationIcon = (types: string[]) => {
    if (types.includes('country')) return '🌍';
    if (types.includes('administrative_area_level_1')) return '🗺️';
    if (types.includes('locality')) return '🏙️';
    return '📍';
  };

  return (
    <div 
      ref={containerRef} 
      className="relative"
      data-instance-id={instanceId}
    >
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white ${className}`}
        autoComplete="off"
        data-instance-id={instanceId}
      />
      
      {loading && (
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
        </div>
      )}

      {isOpen && suggestions.length > 0 && !isSelecting && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
          {suggestions.map((prediction) => (
            <button
              key={`${instanceId}-${prediction.place_id}`}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleSelectLocation(prediction);
              }}
              className="w-full px-4 py-2 text-left hover:bg-blue-50 focus:bg-blue-50 focus:outline-none text-gray-900 border-b border-gray-100 last:border-b-0"
            >
              <div className="flex items-center">
                <span className="text-lg mr-2">{getLocationIcon(prediction.types)}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{prediction.structured_formatting.main_text}</div>
                  <div className="text-sm text-gray-500 truncate">{prediction.structured_formatting.secondary_text}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}