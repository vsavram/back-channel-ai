"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { BasicInfoTab } from "@/components/profile/BasicInfoTab";
import { ExperienceTab } from "@/components/profile/ExperienceTab";
import { EducationTab } from "@/components/profile/EducationTab";
import { SocialLinksTab } from "@/components/profile/SocialLinksTab";
import { MentorSettingsTab } from "@/components/profile/MentorSettingsTab";
import { ProfileData } from "@/types/profile";

export default function ProfilePage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState("basic");
  
  const [profileData, setProfileData] = useState<ProfileData>({
    firstName: "",
    lastName: "",
    bio: "",
    location: "",
    linkedin: "",
    dateOfBirth: "",
    phoneNumber: "",
    company: "",
    jobTitle: "",
    industry: "",
    yearsExperience: 0,
    hourlyRate: 50,
    acceptingBookings: false,
    experiences: [],
    interests: [],
    specialties: [],
    education: [],
    socialLinks: []
  });

  const isMentor = session?.user?.role === "MENTOR";

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await fetch("/api/profile");
      const data = await response.json();
      
      if (response.ok) {
        console.log('Profile page fetched data:', data); // Debug log
        
        setProfileData({
          firstName: data.profile?.firstName || "",
          lastName: data.profile?.lastName || "",
          bio: data.profile?.bio || "",
          location: data.profile?.location || "",
          linkedin: data.profile?.linkedin || "",
          dateOfBirth: data.profile?.dateOfBirth ? 
            data.profile.dateOfBirth.split('T')[0] : "",
          phoneNumber: data.profile?.phoneNumber || "",
          company: data.mentorProfile?.company || "",
          jobTitle: data.mentorProfile?.jobTitle || "",
          industry: data.mentorProfile?.industry || "",
          yearsExperience: data.mentorProfile?.yearsExperience || 0,
          hourlyRate: data.mentorProfile?.hourlyRate || 50,
          acceptingBookings: data.mentorProfile?.acceptingBookings || false,
          experiences: data.profile?.experiences || [],
          interests: data.profile?.interests || [], // Now properly formatted as string array
          specialties: data.mentorProfile?.specialties || [], // Now properly formatted as string array
          education: data.profile?.education || [],
          socialLinks: data.profile?.socialLinks || []
        });
      }
    } catch (error) {
      console.error("Failed to fetch profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileData)
      });

      if (response.ok) {
        setMessage("Profile updated successfully!");
        setTimeout(() => setMessage(""), 3000);
      } else {
        const error = await response.json();
        setMessage(`Error: ${error.error}`);
      }
    } catch (error) {
      setMessage("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const tabs = [
    { id: "basic", label: "Basic Info" },
    { id: "experience", label: "Experience" },
    { id: "education", label: "Education" },
    { id: "links", label: "Social Links" }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600">Manage your personal information and preferences</p>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-6 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Tab Content */}
          {activeTab === "basic" && (
            <BasicInfoTab 
              profileData={profileData} 
              setProfileData={setProfileData} 
            />
          )}
          
          {activeTab === "experience" && (
            <ExperienceTab 
              profileData={profileData} 
              setProfileData={setProfileData} 
            />
          )}
          
          {activeTab === "education" && (
            <EducationTab 
              profileData={profileData} 
              setProfileData={setProfileData} 
            />
          )}
          
          {activeTab === "links" && (
            <SocialLinksTab 
              profileData={profileData} 
              setProfileData={setProfileData} 
            />
          )}

          {/* Save Button */}
          <div className="border-t border-gray-200 pt-6 mt-8">
            <div className="flex items-center justify-between">
              {message && (
                <div className={`text-sm ${message.includes("Error") ? "text-red-600" : "text-green-600"}`}>
                  {message}
                </div>
              )}
              <div className="ml-auto">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}