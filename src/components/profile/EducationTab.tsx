// src/components/profile/EducationTab.tsx
"use client";

import { useState } from "react";
import { Education } from "@/types/profile";
import { LocationAutocomplete } from "@/components/ui/LocationAutocomplete";
import { InstitutionAutocomplete } from "@/components/ui/InstitutionAutocomplete";

interface EducationTabProps {
  profileData: {
    education: Education[];
  };
  setProfileData: (data: any) => void;
}

export function EducationTab({ profileData, setProfileData }: EducationTabProps) {
  const addEducation = () => {
    const newEducation: Education = {
      institution: "",
      degree: "",
      fieldOfStudy: "",
      country: "",
      startDate: "",
      endDate: "",
      isCurrent: false,
      description: "",
      gpa: ""
    };
    
    setProfileData({
      ...profileData,
      education: [...profileData.education, newEducation]
    });
  };

  const updateEducation = (index: number, field: keyof Education, value: any) => {
    const updatedEducation = profileData.education.map((edu, i) => 
      i === index ? { ...edu, [field]: value } : edu
    );
    setProfileData({ ...profileData, education: updatedEducation });
  };

  const removeEducation = (index: number) => {
    const updatedEducation = profileData.education.filter((_, i) => i !== index);
    setProfileData({ ...profileData, education: updatedEducation });
  };

  const handleCurrentChange = (index: number, isCurrent: boolean) => {
    updateEducation(index, "isCurrent", isCurrent);
    if (isCurrent) {
      updateEducation(index, "endDate", "");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-medium text-gray-900">Education</h3>
          <p className="text-sm text-gray-500">
            Add your educational background and qualifications
          </p>
        </div>
        <button
          onClick={addEducation}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Add Education
        </button>
      </div>

      {profileData.education.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <div className="mx-auto w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <p className="text-gray-500">No education added yet</p>
          <p className="text-sm text-gray-400 mt-1">Click "Add Education" to get started</p>
        </div>
      ) : (
        <div className="space-y-6">
          {profileData.education.map((edu, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
              <div className="flex justify-between items-start mb-4">
                <h4 className="text-md font-medium text-gray-900">Education {index + 1}</h4>
                <button
                  onClick={() => removeEducation(index)}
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
                    Institution *
                  </label>
                  <InstitutionAutocomplete
                    instanceId={`institution-${index}`}
                    value={edu.institution}
                    onChange={(value) => updateEducation(index, "institution", value)}
                    onCountryChange={(country) => updateEducation(index, "country", country)}
                    placeholder="Start typing school or university name..."
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    We'll try to auto-fill the country when you select an institution
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Degree *
                  </label>
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) => updateEducation(index, "degree", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Bachelor of Science"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Field of Study
                  </label>
                  <input
                    type="text"
                    value={edu.fieldOfStudy}
                    onChange={(e) => updateEducation(index, "fieldOfStudy", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Computer Science"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Country (Optional)
                  </label>
                  <LocationAutocomplete
                    instanceId={`edu-country-${index}`}
                    value={edu.country || ""}
                    onChange={(value) => updateEducation(index, "country", value)}
                    placeholder="Select country"
                    types={['(regions)']}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    May be auto-filled when you select an institution above
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Date *
                  </label>
                  <input
                    type="month"
                    value={edu.startDate}
                    onChange={(e) => updateEducation(index, "startDate", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="month"
                    value={edu.endDate}
                    onChange={(e) => updateEducation(index, "endDate", e.target.value)}
                    disabled={edu.isCurrent}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  />
                  {edu.isCurrent && (
                    <p className="text-xs text-gray-500 mt-1">
                      End date is disabled while "Currently studying" is checked
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    GPA (Optional)
                  </label>
                  <input
                    type="text"
                    value={edu.gpa}
                    onChange={(e) => updateEducation(index, "gpa", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="3.8 / 4.0"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Include scale if not standard 4.0 (e.g., "3.8/4.0" or "First Class Honours")
                  </p>
                </div>

                <div className="md:col-span-2">
                  <div className="flex items-start">
                    <input
                      type="checkbox"
                      id={`current-edu-${index}`}
                      checked={edu.isCurrent}
                      onChange={(e) => handleCurrentChange(index, e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-1"
                    />
                    <div className="ml-2">
                      <label htmlFor={`current-edu-${index}`} className="block text-sm text-gray-700 font-medium">
                        Currently studying here
                      </label>
                      <p className="text-xs text-gray-500 mt-1">
                        Check this if you are currently enrolled in this program
                      </p>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description (Optional)
                  </label>
                  <textarea
                    value={edu.description}
                    onChange={(e) => updateEducation(index, "description", e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-vertical"
                    placeholder="Notable achievements, relevant coursework, honors, extracurricular activities, thesis topics, or any other relevant details..."
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Highlight achievements, relevant coursework, honors, or activities that showcase your expertise
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Help section */}
      <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="text-sm font-medium text-blue-900 mb-2">💡 Tips for Education Section</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Start typing your school or university name - we'll suggest real institutions and auto-fill countries</li>
          <li>• If your institution isn't found, just continue typing to enter it manually</li>
          <li>• Include all relevant degrees, certifications, and significant training programs</li>
          <li>• Mention relevant coursework, honors, or achievements in the description</li>
          <li>• For ongoing education, check "Currently studying" and leave end date blank</li>
        </ul>
      </div>
    </div>
  );
}