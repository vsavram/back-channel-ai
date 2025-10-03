// src/app/(dashboard)/search/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useDebounce } from "@/hooks/useDebounce";
import { SearchFilters } from "@/components/search/SearchFilters";
import { MentorCard } from "@/components/search/MentorCard";
import { Pagination } from "@/components/ui/Pagination";

interface Mentor {
  id: string;
  profile: {
    firstName: string;
    lastName: string;
    profilePicture?: string;
    bio?: string;
    location?: string;
    socialLinks?: Array<{ platform: string; url: string; username?: string }>;
  };
  mentorProfile: {
    company: string;
    jobTitle: string;
    industry: string;
    yearsExperience: number;
    hourlyRate: string | number;
    specialties: Array<{ name: string }>;
  };
}

interface SearchParams {
  query: string;
  industry: string;
  roleType: string;
  location: string;
  company: string;
  minRate: number;
  maxRate: number;
  page: number;
}

export default function SearchPage() {
  const { data: session } = useSession();
  const [searchParams, setSearchParams] = useState<SearchParams>({
    query: "",
    industry: "",
    roleType: "",
    location: "",
    company: "",
    minRate: 0,
    maxRate: 500,
    page: 1
  });

  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [recommendedMentors, setRecommendedMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const [showingRecommendations, setShowingRecommendations] = useState(true);

  const debouncedSearch = useDebounce(searchParams, 500);

  useEffect(() => {
    // Load recommendations on initial page load
    if (session?.user?.role === 'MENTEE') {
      fetchRecommendations();
    }
  }, [session]);

  useEffect(() => {
    // Perform search when search params change
    const hasActiveSearch = debouncedSearch.query || 
                           debouncedSearch.industry || 
                           debouncedSearch.location || 
                           debouncedSearch.company ||
                           debouncedSearch.minRate > 0 ||
                           debouncedSearch.maxRate < 500;

    if (hasActiveSearch) {
      setShowingRecommendations(false);
      searchMentors();
    } else {
      setShowingRecommendations(true);
      if (session?.user?.role === 'MENTEE') {
        fetchRecommendations();
      }
    }
  }, [debouncedSearch, session]);

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/mentors/recommendations');
      const data = await response.json();
      
      if (response.ok) {
        setRecommendedMentors(data.mentors || []);
        setTotalPages(data.totalPages || 1);
      } else {
        // Fallback to regular search if recommendations fail
        searchMentors();
      }
    } catch (error) {
      console.error("Recommendations error:", error);
      // Fallback to regular search
      searchMentors();
    } finally {
      setLoading(false);
    }
  };

  const searchMentors = async () => {
    setLoading(true);
    try {
      const queryString = new URLSearchParams({
        ...debouncedSearch,
        minRate: debouncedSearch.minRate.toString(),
        maxRate: debouncedSearch.maxRate.toString(),
        page: debouncedSearch.page.toString()
      }).toString();
      
      const response = await fetch(`/api/mentors/search?${queryString}`);
      const data = await response.json();
      
      if (response.ok) {
        setMentors(data.mentors || []);
        setTotalPages(data.totalPages || 1);
      } else {
        console.error("Search error:", data.error);
        setMentors([]);
      }
    } catch (error) {
      console.error("Search error:", error);
      setMentors([]);
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setSearchParams({
      query: "",
      industry: "",
      roleType: "",
      location: "",
      company: "",
      minRate: 0,
      maxRate: 500,
      page: 1
    });
    setShowingRecommendations(true);
  };

  const displayedMentors = showingRecommendations ? recommendedMentors : mentors;
  const hasActiveFilters = searchParams.query || 
                          searchParams.industry || 
                          searchParams.location || 
                          searchParams.company ||
                          searchParams.minRate > 0 ||
                          searchParams.maxRate < 500;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Find Your Mentor</h1>
          {showingRecommendations && session?.user?.role === 'MENTEE' && (
            <p className="text-gray-600 mt-2">
              Personalized recommendations based on your profile
            </p>
          )}
        </div>
        
        {hasActiveFilters && (
          <button
            onClick={clearSearch}
            className="px-4 py-2 text-blue-600 hover:text-blue-800 font-medium"
          >
            View Recommendations
          </button>
        )}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1">
          <SearchFilters 
            params={searchParams}
            onChange={setSearchParams}
          />
        </div>
        
        <div className="lg:col-span-3">
          {/* Results Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              {showingRecommendations ? (
                <h2 className="text-lg font-semibold text-gray-900">
                  Recommended for You ({displayedMentors.length})
                </h2>
              ) : (
                <h2 className="text-lg font-semibold text-gray-900">
                  Search Results ({displayedMentors.length})
                </h2>
              )}
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {displayedMentors.map((mentor) => (
                  <MentorCard key={mentor.id} mentor={mentor} />
                ))}
              </div>
              
              {displayedMentors.length === 0 && (
                <div className="text-center py-12">
                  <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <p className="text-gray-500 text-lg">No mentors found</p>
                  {showingRecommendations ? (
                    <p className="text-gray-400 text-sm mt-2">
                      Complete your profile to get better recommendations
                    </p>
                  ) : (
                    <p className="text-gray-400 text-sm mt-2">
                      Try adjusting your search criteria
                    </p>
                  )}
                </div>
              )}
              
              {totalPages > 1 && (
                <Pagination
                  currentPage={searchParams.page}
                  totalPages={totalPages}
                  onPageChange={(page) => setSearchParams({ ...searchParams, page })}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}