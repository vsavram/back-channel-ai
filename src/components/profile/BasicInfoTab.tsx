"use client";

import { ProfileData } from "@/types/profile";

interface BasicInfoTabProps {
  profileData: ProfileData;
  setProfileData: (data: ProfileData) => void;
}

export function BasicInfoTab({ profileData, setProfileData }: BasicInfoTabProps) {
  const popularInterests = [
    "Career Growth", "Leadership", "Entrepreneurship", "Networking",
    "Technical Skills", "Public Speaking", "Work-Life Balance", 
    "Industry Insights", "Job Search", "Salary Negotiation",
  ];

  const toggleInterest = (interest: string) => {
    const newInterests = profileData.interests.includes(interest)
      ? profileData.interests.filter((i) => i !== interest)
      : [...profileData.interests, interest];
    setProfileData({ ...profileData, interests: newInterests });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            First Name
          </label>
          <input
            type="text"
            value={profileData.firstName || ""}
            onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Last Name
          </label>
          <input
            type="text"
            value={profileData.lastName || ""}
            onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Location
        </label>
        <input
          type="text"
          value={profileData.location || ""}
          onChange={(e) => setProfileData({ ...profileData, location: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., San Francisco, CA or Remote"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Date of Birth
          </label>
          <input
            type="date"
            value={profileData.dateOfBirth || ""}
            onChange={(e) => setProfileData({ ...profileData, dateOfBirth: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Phone Number
          </label>
          <input
            type="tel"
            value={profileData.phoneNumber || ""}
            onChange={(e) => setProfileData({ ...profileData, phoneNumber: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="+1 (555) 123-4567"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          LinkedIn Profile
        </label>
        <input
          type="url"
          value={profileData.linkedin || ""}
          onChange={(e) => setProfileData({ ...profileData, linkedin: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="https://linkedin.com/in/yourprofile"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Bio
        </label>
        <textarea
          value={profileData.bio || ""}
          onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Tell us about yourself, your goals, and what you're looking for..."
        />
        <p className="text-sm text-gray-500 mt-1">
          {(profileData.bio || "").length} characters
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Interests
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {popularInterests.map(interest => (
            <button
              key={interest}
              type="button"
              onClick={() => toggleInterest(interest)}
              className={`px-3 py-2 text-sm rounded-md border transition-colors ${
                profileData.interests.includes(interest)
                  ? "bg-blue-100 border-blue-300 text-blue-700 font-medium"
                  : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              {interest}
            </button>
          ))}
        </div>
        {profileData.interests.length > 0 && (
          <p className="text-sm text-green-600 mt-3">
            ✓ {profileData.interests.length} interests selected
          </p>
        )}
      </div>
    </div>
  );
}