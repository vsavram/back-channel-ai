// src/components/ui/InstitutionAutocomplete.tsx
"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface InstitutionAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onCountryChange?: (country: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  instanceId?: string;
}

interface InstitutionPrediction {
  place_id: string;
  name: string;
  formatted_address: string;
  types: string[];
}

export function InstitutionAutocomplete({ 
  value, 
  onChange, 
  onCountryChange,
  placeholder = "Enter school or university name...", 
  className = "",
  disabled = false,
  instanceId = Math.random().toString(36)
}: InstitutionAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<InstitutionPrediction[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const autocompleteService = useRef<google.maps.places.AutocompleteService | null>(null);
  const placesService = useRef<google.maps.places.PlacesService | null>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const componentMountedRef = useRef(true);

  // Initialize Google Places services
  useEffect(() => {
    if (typeof window !== 'undefined' && window.google?.maps && !autocompleteService.current) {
      try {
        autocompleteService.current = new window.google.maps.places.AutocompleteService();
        const mapDiv = document.createElement('div');
        mapDiv.style.display = 'none';
        const map = new window.google.maps.Map(mapDiv);
        placesService.current = new window.google.maps.places.PlacesService(map);
        console.log(`InstitutionAutocomplete ${instanceId}: Google Places services initialized`);
      } catch (error) {
        console.error(`InstitutionAutocomplete ${instanceId}: Failed to initialize Google Places:`, error);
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
      console.log(`InstitutionAutocomplete ${instanceId}: Component unmounted`);
    };
  }, [instanceId]);

  // Search institutions function
  const searchInstitutions = useCallback(async (query: string) => {
    if (!autocompleteService.current || !componentMountedRef.current) {
      return;
    }

    if (query.length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      autocompleteService.current.getPlacePredictions(
        {
          input: query,
          types: ['establishment'],
          componentRestrictions: { country: [] }, // Allow all countries
        },
        (predictions, status) => {
          if (!componentMountedRef.current) return;
          
          setLoading(false);
          
          if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions) {
            // Filter for educational institutions
            const educationTypes = [
              'university', 'school', 'secondary_school', 'primary_school',
              'establishment', 'point_of_interest'
            ];
            
            const educationKeywords = [
              'university', 'college', 'school', 'institute', 'academy',
              'education', 'campus', 'polytechnic', 'seminary', 'conservatory',
              'tech', 'technological', 'state university', 'community college'
            ];
            
            const institutionPredictions = predictions
              .filter(prediction => {
                const description = prediction.description.toLowerCase();
                const types = prediction.types || [];
                
                const hasEducationType = types.some(type => educationTypes.includes(type));
                const hasEducationKeyword = educationKeywords.some(keyword => description.includes(keyword));
                
                return hasEducationType || hasEducationKeyword;
              })
              .slice(0, 8)
              .map(prediction => ({
                place_id: prediction.place_id,
                name: prediction.structured_formatting?.main_text || prediction.description.split(',')[0],
                formatted_address: prediction.description,
                types: prediction.types || []
              }));

            setSuggestions(institutionPredictions);
            setIsOpen(institutionPredictions.length > 0);
          } else {
            setSuggestions([]);
            setIsOpen(false);
          }
        }
      );
    } catch (error) {
      console.error(`InstitutionAutocomplete ${instanceId}: Search error:`, error);
      if (componentMountedRef.current) {
        setLoading(false);
        setSuggestions([]);
        setIsOpen(false);
      }
    }
  }, [instanceId]);

  // Handle value changes with debouncing
  useEffect(() => {
    if (!componentMountedRef.current || isSelecting || showManualInput) return;

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (value.length > 1) {
      searchTimeoutRef.current = setTimeout(() => {
        if (componentMountedRef.current && !isSelecting && !showManualInput) {
          searchInstitutions(value);
        }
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
  }, [value, searchInstitutions, isSelecting, showManualInput]);

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!componentMountedRef.current) return;
      
      const target = event.target as Node;
      if (containerRef.current && !containerRef.current.contains(target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelectInstitution = (institution: InstitutionPrediction) => {
    if (!componentMountedRef.current) return;
    
    setIsSelecting(true);
    onChange(institution.name);
    setSuggestions([]);
    setIsOpen(false);
    setShowManualInput(false);
    
    // Extract country from formatted address if callback provided
    if (onCountryChange && institution.formatted_address) {
      const addressParts = institution.formatted_address.split(', ');
      const country = addressParts[addressParts.length - 1];
      onCountryChange(country);
    }
    
    setTimeout(() => {
      if (componentMountedRef.current) {
        setIsSelecting(false);
      }
    }, 100);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!componentMountedRef.current) return;
    
    const newValue = e.target.value;
    onChange(newValue);
    
    if (showManualInput) {
      setShowManualInput(false);
    }
  };

  const handleManualEntry = () => {
    if (!componentMountedRef.current) return;
    
    setShowManualInput(true);
    setIsOpen(false);
    setSuggestions([]);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const getInstitutionIcon = (types: string[]) => {
    if (types.includes('university') || types.some(t => t.includes('university'))) {
      return '🎓';
    }
    if (types.includes('school') || types.some(t => t.includes('school'))) {
      return '🏫';
    }
    return '🎓'; // Default
  };

  return (
    <div ref={containerRef} className="relative">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={handleInputChange}
        placeholder={showManualInput ? "Type institution name manually..." : placeholder}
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
          {suggestions.map((institution) => (
            <button
              key={`${instanceId}-${institution.place_id}`}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleSelectInstitution(institution);
              }}
              className="w-full px-4 py-2 text-left hover:bg-blue-50 focus:bg-blue-50 focus:outline-none text-gray-900 border-b border-gray-100 last:border-b-0"
            >
              <div className="flex items-center">
                <span className="text-lg mr-2">{getInstitutionIcon(institution.types)}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{institution.name}</div>
                  {institution.formatted_address && (
                    <div className="text-sm text-gray-500 truncate">{institution.formatted_address}</div>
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
            No educational institutions found matching "{value}"
          </div>
          <button
            type="button"
            onClick={handleManualEntry}
            className="w-full px-3 py-2 text-left text-blue-600 hover:bg-blue-50 rounded-md focus:outline-none focus:bg-blue-50"
          >
            📝 Enter "{value}" manually
          </button>
        </div>
      )}
    </div>
  );
}