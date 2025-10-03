"use client";

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import { Users, Clock, Calendar, MapPin, Mail, User } from 'lucide-react';

interface MenteeProfile {
  id: string;
  profile: {
    firstName: string;
    lastName: string;
    bio: string;
    location: string;
    profilePicture?: string;
    socialLinks?: Array<{
      platform: string;
      url: string;
      username?: string;
    }>;
    interests?: Array<{ name: string }>;
  };
  email: string;
  rating?: number;
  totalSessions?: number;
  joinedAt: string;
}

export default function MenteeProfilePage() {
  const { data: session } = useSession();
  const params = useParams();
  const router = useRouter();
  const menteeId = params.id as string;

  const [mentee, setMentee] = useState<MenteeProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (menteeId) {
      fetchMenteeProfile();
    }
  }, [menteeId]);

  const fetchMenteeProfile = async () => {
    try {
      const response = await fetch(`/api/mentees/${menteeId}`);
      if (response.ok) {
        const data = await response.json();
        setMentee(data);
      } else {
        console.error('Failed to fetch mentee profile');
      }
    } catch (error) {
      console.error('Error fetching mentee profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!mentee) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Mentee Not Found</h1>
          <p className="text-gray-600 mb-6">The mentee profile you're looking for doesn't exist.</p>
          <button
            onClick={() => router.back()}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center text-blue-600 hover:text-blue-800 mb-4"
          >
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border p-6 sticky top-8">
              <div className="text-center">
                {/* Profile Picture */}
                <div className="mb-6">
                  {mentee.profile.profilePicture ? (
                    <img
                      src={mentee.profile.profilePicture}
                      alt={`${mentee.profile.firstName} ${mentee.profile.lastName}`}
                      className="w-24 h-24 rounded-full mx-auto object-cover"
                    />
                  ) : (
                    <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto">
                      <span className="text-white text-2xl font-semibold">
                        {mentee.profile.firstName.charAt(0)}{mentee.profile.lastName.charAt(0)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Name */}
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  {mentee.profile.firstName} {mentee.profile.lastName}
                </h1>

                {/* Location */}
                {mentee.profile.location && (
                  <div className="flex items-center justify-center text-gray-600 mb-4">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span>{mentee.profile.location}</span>
                  </div>
                )}

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-xl font-bold text-blue-600">
                      {mentee.totalSessions || 0}
                    </div>
                    <div className="text-sm text-gray-600">Sessions</div>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-xl font-bold text-green-600">
                      {mentee.rating ? mentee.rating.toFixed(1) : 'N/A'}
                    </div>
                    <div className="text-sm text-gray-600">Rating</div>
                  </div>
                </div>

                {/* Member Since */}
                <div className="text-center p-3 bg-gray-50 rounded-lg mb-6">
                  <div className="text-sm text-gray-600">Member Since</div>
                  <div className="font-semibold text-gray-900">
                    {new Date(mentee.joinedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long'
                    })}
                  </div>
                </div>

                {/* Contact Info */}
                <div className="border-t pt-4">
                  <div className="flex items-center justify-center text-gray-600 mb-2">
                    <Mail className="w-4 h-4 mr-2" />
                    <span className="text-sm">{mentee.email}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* About Section */}
            {mentee.profile.bio && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <div className="flex items-center mb-4">
                  <User className="w-5 h-5 text-gray-400 mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">About</h2>
                </div>
                <p className="text-gray-600 leading-relaxed">{mentee.profile.bio}</p>
              </div>
            )}

            {/* Interests Section */}
            {mentee.profile.interests && mentee.profile.interests.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <div className="flex items-center mb-4">
                  <Users className="w-5 h-5 text-gray-400 mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Interests</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {mentee.profile.interests.map((interest, index) => (
                    <span
                      key={index}
                      className="bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full"
                    >
                      {interest.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Social Links */}
            {mentee.profile.socialLinks && mentee.profile.socialLinks.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Connect</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {mentee.profile.socialLinks.map((link, index) => (
                    <a
                      key={index}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center mr-3">
                        <span className="text-xs font-semibold text-gray-600">
                          {link.platform.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{link.platform}</div>
                        <div className="text-sm text-gray-500">
                          {link.username || 'View Profile'}
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}