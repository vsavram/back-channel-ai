// src/components/ui/CompanyAutocomplete.tsx
"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface CompanyAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onLocationChange?: (location: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  instanceId?: string;
}

interface CompanyPrediction {
  place_id: string;
  name: string;
  formatted_address: string;
  business_status?: string;
  types: string[];
  icon?: string;
}

export function CompanyAutocomplete({ 
  value, 
  onChange, 
  onLocationChange,
  placeholder = "Enter company name...", 
  className = "",
  disabled = false,
  instanceId = Math.random().toString(36)
}: CompanyAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<CompanyPrediction[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);
  const [lastValue, setLastValue] = useState("");
  
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const autocompleteService = useRef<google.maps.places.AutocompleteService | null>(null);
  const placesService = useRef<google.maps.places.PlacesService | null>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const componentMountedRef = useRef(true);

  // Debug logging
  useEffect(() => {
    console.log(`CompanyAutocomplete ${instanceId}: isOpen=${isOpen}, suggestions=${suggestions.length}, value="${value}"`);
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
        console.log(`CompanyAutocomplete ${instanceId}: Google Places services initialized`);
      } catch (error) {
        console.error(`CompanyAutocomplete ${instanceId}: Failed to initialize Google Places:`, error);
      }
    }
  }, [instanceId]);

  // Cleanup on unmount
  useEffect(() => {
    componentMountedRef.current = true;
    return () => {
      console.log(`CompanyAutocomplete ${instanceId}: Unmounting, cleaning up...`);
      componentMountedRef.current = false;
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      setIsOpen(false);
      setSuggestions([]);
      setLoading(false);
      setIsSelecting(false);
      setShowManualInput(false);
    };
  }, [instanceId]);

  const searchCompanies = useCallback(async (input: string) => {
    if (!componentMountedRef.current || !autocompleteService.current || input.length < 2 || isSelecting) {
      return;
    }

    console.log(`CompanyAutocomplete ${instanceId}: Searching for "${input}"`);
    setLoading(true);
    
    try {
      const request: google.maps.places.AutocompletionRequest = {
        input,
        types: ['establishment']
      };

      autocompleteService.current.getPlacePredictions(
        request,
        (predictions, status) => {
          if (!componentMountedRef.current) return;
          
          console.log(`CompanyAutocomplete ${instanceId}: API response status=${status}, predictions=${predictions?.length || 0}`);
          setLoading(false);
          
          if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions) {
            // Enhanced filtering for businesses that are likely to be companies
            const companyPredictions = predictions
              .filter(prediction => {
                const types = prediction.types || [];
                const businessTypes = [
                  'establishment', 'point_of_interest', 'store', 'finance',
                  'bank', 'accounting', 'lawyer', 'real_estate_agency',
                  'insurance_agency', 'travel_agency', 'electronics_store',
                  'book_store', 'clothing_store', 'department_store',
                  'furniture_store', 'hardware_store', 'home_goods_store',
                  'jewelry_store', 'pet_store', 'shoe_store', 'shopping_mall',
                  'spa', 'beauty_salon', 'hair_care', 'gym', 'hospital',
                  'dentist', 'doctor', 'pharmacy', 'veterinary_care'
                ];
                
                return types.some(type => businessTypes.includes(type)) &&
                       !types.includes('route') && // Exclude street addresses
                       !types.includes('street_address') &&
                       !types.includes('premise');
              })
              .slice(0, 8)
              .map(prediction => ({
                place_id: prediction.place_id,
                name: prediction.structured_formatting?.main_text || prediction.description,
                formatted_address: prediction.structured_formatting?.secondary_text || prediction.description,
                types: prediction.types || [],
                business_status: 'OPERATIONAL'
              }));

            setSuggestions(companyPredictions);
            setIsOpen(companyPredictions.length > 0);
          } else {
            setSuggestions([]);
            setIsOpen(false);
          }
        }
      );
    } catch (error) {
      console.error(`CompanyAutocomplete ${instanceId}: Search error:`, error);
      if (componentMountedRef.current) {
        setLoading(false);
        setSuggestions([]);
        setIsOpen(false);
      }
    }
  }, [isSelecting, instanceId]);

  // Handle value changes with debouncing
  useEffect(() => {
    if (!componentMountedRef.current || isSelecting || showManualInput) return;

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (value !== lastValue) {
      setLastValue(value);
      
      if (value.length > 1) {
        searchTimeoutRef.current = setTimeout(() => {
          if (componentMountedRef.current && !isSelecting && !showManualInput) {
            searchCompanies(value);
          }
        }, 300);
      } else {
        setSuggestions([]);
        setIsOpen(false);
        setLoading(false);
      }
    }

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [value, searchCompanies, isSelecting, showManualInput, lastValue]);

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!componentMountedRef.current) return;
      
      const target = event.target as Node;
      if (containerRef.current && !containerRef.current.contains(target)) {
        console.log(`CompanyAutocomplete ${instanceId}: Click outside detected, closing dropdown`);
        setIsOpen(false);
        setIsSelecting(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!componentMountedRef.current) return;
      
      if (event.key === 'Escape' && isOpen) {
        console.log(`CompanyAutocomplete ${instanceId}: Escape key pressed, closing dropdown`);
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
  }, [isOpen, instanceId]);

  const handleSelectCompany = useCallback(async (company: CompanyPrediction) => {
    if (!componentMountedRef.current) return;
    
    console.log(`CompanyAutocomplete ${instanceId}: Selecting company:`, company.name);
    
    setIsSelecting(true);
    setIsOpen(false);
    setSuggestions([]);
    setLoading(false);
    
    onChange(company.name);
    
    try {
      if (onLocationChange && placesService.current) {
        const request: google.maps.places.PlaceDetailsRequest = {
          placeId: company.place_id,
          fields: ['formatted_address', 'address_components', 'geometry']
        };

        placesService.current.getDetails(request, (place, status) => {
          if (!componentMountedRef.current) return;
          
          if (status === window.google.maps.places.PlacesServiceStatus.OK && place) {
            const addressComponents = place.address_components || [];
            let city = '';
            let state = '';
            let country = '';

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

            let location = '';
            if (city && state) {
              location = `${city}, ${state}`;
            } else if (city && country) {
              location = `${city}, ${country}`;
            } else {
              const addressParts = place.formatted_address?.split(',') || [];
              if (addressParts.length >= 2) {
                location = `${addressParts[addressParts.length - 3]?.trim()}, ${addressParts[addressParts.length - 2]?.trim()}`;
              }
            }

            if (location) {
              console.log(`CompanyAutocomplete ${instanceId}: Auto-filled location: ${location}`);
              onLocationChange(location);
            }
          }
          
          setTimeout(() => {
            if (componentMountedRef.current) {
              setIsSelecting(false);
            }
          }, 200);
        });
      } else {
        setTimeout(() => {
          if (componentMountedRef.current) {
            setIsSelecting(false);
          }
        }, 200);
      }
    } catch (error) {
      console.error(`CompanyAutocomplete ${instanceId}: Selection error:`, error);
      if (componentMountedRef.current) {
        setIsSelecting(false);
      }
    }
    
    if (inputRef.current) {
      inputRef.current.blur();
    }
  }, [onChange, onLocationChange, instanceId]);

  const handleManualInput = useCallback(() => {
    if (!componentMountedRef.current) return;
    
    setShowManualInput(true);
    setIsOpen(false);
    setSuggestions([]);
    inputRef.current?.focus();
  }, []);

  const handleInputChange = useCallback((newValue: string) => {
    if (!componentMountedRef.current || isSelecting) return;
    
    console.log(`CompanyAutocomplete ${instanceId}: Input change from "${value}" to "${newValue}"`);
    onChange(newValue);
    
    // Reset manual input mode when user starts typing again
    if (showManualInput && newValue.length === 0) {
      setShowManualInput(false);
    }
    
    // Clear suggestions if input is too short
    if (newValue.length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      setLoading(false);
    }
  }, [onChange, isSelecting, instanceId, value, showManualInput]);

  const getCompanyIcon = (types: string[]) => {
    if (types.includes('bank') || types.includes('finance')) return '🏦';
    if (types.includes('hospital') || types.includes('doctor')) return '🏥';
    if (types.includes('school') || types.includes('university')) return '🏫';
    if (types.includes('store') || types.includes('shopping_mall')) return '🏪';
    if (types.includes('restaurant') || types.includes('food')) return '🍴';
    if (types.includes('gym') || types.includes('spa')) return '💪';
    return '🏢'; // Default office building
  };

  // Don't render if component is unmounted
  if (!componentMountedRef.current) {
    return null;
  }

  return (
    <div 
      ref={containerRef} 
      className="relative"
      data-instance-id={instanceId}
      onClick={(e) => e.stopPropagation()}
    >
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => handleInputChange(e.target.value)}
        placeholder={showManualInput ? "Type company name manually..." : placeholder}
        disabled={disabled}
        className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white disabled:bg-gray-100 disabled:cursor-not-allowed ${className}`}
        autoComplete="off"
        data-instance-id={instanceId}
      />
      
      {loading && !disabled && (
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
        </div>
      )}

      {isOpen && suggestions.length > 0 && !disabled && !isSelecting && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
          {suggestions.map((company) => (
            <button
              key={`${instanceId}-${company.place_id}`}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleSelectCompany(company);
              }}
              className="w-full px-4 py-2 text-left hover:bg-blue-50 focus:bg-blue-50 focus:outline-none text-gray-900 border-b border-gray-100 last:border-b-0"
            >
              <div className="flex items-center">
                <span className="text-lg mr-2">{getCompanyIcon(company.types)}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{company.name}</div>
                  {company.formatted_address && (
                    <div className="text-sm text-gray-500 truncate">{company.formatted_address}</div>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {!loading && !disabled && value.length > 1 && suggestions.length === 0 && !showManualInput && !isSelecting && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg p-4">
          <div className="text-gray-500 text-sm mb-3">
            No companies found matching "{value}"
          </div>
          <button
            type="button"
            onClick={handleManualInput}
            className="w-full px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors text-sm"
          >
            Continue with "{value}" anyway
          </button>
        </div>
      )}

      {showManualInput && (
        <div className="absolute z-50 w-full mt-1 bg-blue-50 border border-blue-200 rounded-md shadow-lg p-3">
          <div className="flex items-center text-blue-800 text-sm">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Manual input mode - type your company name
          </div>
        </div>
      )}
    </div>
  );
}