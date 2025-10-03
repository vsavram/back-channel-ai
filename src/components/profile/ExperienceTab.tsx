// src/components/profile/ExperienceTab.tsx
"use client";

import { useState } from "react";
import { Experience } from "@/types/profile";
import { LocationAutocomplete } from "@/components/ui/LocationAutocomplete";
import { CompanyAutocomplete } from "@/components/ui/CompanyAutocomplete";

interface ExperienceTabProps {
  profileData: {
    experiences: Experience[];
  };
  setProfileData: (data: any) => void;
}

export function ExperienceTab({ profileData, setProfileData }: ExperienceTabProps) {
  const addExperience = () => {
    const newExperience: Experience = {
      company: "",
      title: "",
      location: "", // NEW FIELD
      startDate: "",
      endDate: "",
      description: "",
      isCurrent: false
    };
    
    setProfileData({
      ...profileData,
      experiences: [...profileData.experiences, newExperience]
    });
  };

  const updateExperience = (index: number, field: keyof Experience, value: any) => {
    const updatedExperiences = profileData.experiences.map((exp, i) => 
      i === index ? { ...exp, [field]: value } : exp
    );
    setProfileData({ ...profileData, experiences: updatedExperiences });
  };

  const removeExperience = (index: number) => {
    const updatedExperiences = profileData.experiences.filter((_, i) => i !== index);
    setProfileData({ ...profileData, experiences: updatedExperiences });
  };

  const handleCurrentChange = (index: number, isCurrent: boolean) => {
    updateExperience(index, "isCurrent", isCurrent);
    if (isCurrent) {
      updateExperience(index, "endDate", "");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-medium text-gray-900">Professional Experience</h3>
          <p className="text-sm text-gray-500">
            Add your work experience to showcase your background
          </p>
        </div>
        <button
          onClick={addExperience}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Add Experience
        </button>
      </div>

      {profileData.experiences.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <div className="mx-auto w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m-8 0V6a2 2 0 00-2 2v6" />
            </svg>
          </div>
          <p className="text-gray-500">No work experience added yet</p>
          <p className="text-sm text-gray-400 mt-1">Click "Add Experience" to get started</p>
        </div>
      ) : (
        <div className="space-y-6">
          {profileData.experiences.map((exp, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
              <div className="flex justify-between items-start mb-4">
                <h4 className="text-md font-medium text-gray-900">Experience {index + 1}</h4>
                <button
                  onClick={() => removeExperience(index)}
                  className="text-red-600 hover:text-red-800 focus:outline-none"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1-1H9a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Company *
                  </label>
                  <CompanyAutocomplete
                    instanceId={`company-${index}`}
                    value={exp.company}
                    onChange={(value) => updateExperience(index, "company", value)}
                    onLocationChange={(location) => updateExperience(index, "location", location)}
                    placeholder="Start typing company name..."
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    We'll try to auto-fill the location when you select a company
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Job Title *
                  </label>
                  <input
                    type="text"
                    value={exp.title}
                    onChange={(e) => updateExperience(index, "title", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Software Engineer"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Location
                  </label>
                  <LocationAutocomplete
                    instanceId={`exp-location-${index}`}
                    value={exp.location || ""}
                    onChange={(value) => updateExperience(index, "location", value)}
                    placeholder="Company location (e.g., San Francisco, CA)"
                    types={['(cities)']}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    May be auto-filled when you select a company above
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Date *
                  </label>
                  <input
                    type="month"
                    value={exp.startDate}
                    onChange={(e) => updateExperience(index, "startDate", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="month"
                    value={exp.endDate}
                    onChange={(e) => updateExperience(index, "endDate", e.target.value)}
                    disabled={exp.isCurrent}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  />
                </div>

                <div className="md:col-span-2">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id={`current-${index}`}
                      checked={exp.isCurrent}
                      onChange={(e) => handleCurrentChange(index, e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor={`current-${index}`} className="ml-2 block text-sm text-gray-700">
                      I currently work here
                    </label>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={exp.description}
                    onChange={(e) => updateExperience(index, "description", e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Describe your responsibilities and achievements..."
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Help section */}
      <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="text-sm font-medium text-blue-900 mb-2">💡 Tips for Experience Section</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Start typing your company name - we'll suggest real businesses and auto-fill locations</li>
          <li>• If your company isn't found, just continue typing to enter it manually</li>
          <li>• Include all relevant work experience, internships, and significant projects</li>
          <li>• Use the description to highlight key achievements and technologies used</li>
          <li>• Check "I currently work here" for your present position</li>
        </ul>
      </div>
    </div>
  );
}