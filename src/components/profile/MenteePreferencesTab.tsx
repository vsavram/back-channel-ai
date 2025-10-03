// src/components/profile/MenteePreferencesTab.tsx
import { ProfileData } from "@/types/profile";

interface MenteePreferencesTabProps {
  profileData: ProfileData & {
    careerStage?: string;
    currentRole?: string;
    currentCompany?: string;
    targetIndustries?: string[];
    targetRoles?: string[];
    careerGoals?: string[];
    learningAreas?: string[];
    mentorshipBudget?: number;
  };
  setProfileData: (data: any) => void;
}

export function MenteePreferencesTab({ profileData, setProfileData }: MenteePreferencesTabProps) {
  const toggleArrayItem = (array: string[], item: string, field: string) => {
    const newArray = array.includes(item)
      ? array.filter(i => i !== item)
      : [...array, item];
    setProfileData({ ...profileData, [field]: newArray });
  };

  return (
    <div className="space-y-8">
      {/* Career Stage */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Career Stage
        </label>
        <select
          value={profileData.careerStage || ''}
          onChange={(e) => setProfileData({ ...profileData, careerStage: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select your career stage</option>
          <option value="STUDENT">Student</option>
          <option value="ENTRY_LEVEL">Entry Level (0-2 years)</option>
          <option value="MID_LEVEL">Mid Level (3-7 years)</option>
          <option value="SENIOR">Senior Level (8+ years)</option>
          <option value="EXECUTIVE">Executive/Leadership</option>
          <option value="CAREER_CHANGE">Career Changer</option>
        </select>
      </div>

      {/* Current Role & Company */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Current Role
          </label>
          <input
            type="text"
            value={profileData.currentRole || ''}
            onChange={(e) => setProfileData({ ...profileData, currentRole: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Software Engineer, Student, etc."
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Current Company/School
          </label>
          <input
            type="text"
            value={profileData.currentCompany || ''}
            onChange={(e) => setProfileData({ ...profileData, currentCompany: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Google, MIT, Unemployed, etc."
          />
        </div>
      </div>

      {/* Target Industries */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Industries You're Interested In
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {targetIndustries.map(industry => (
            <button
              key={industry}
              type="button"
              onClick={() => toggleArrayItem(profileData.targetIndustries || [], industry, 'targetIndustries')}
              className={`px-3 py-2 text-sm rounded-md border transition-colors ${
                (profileData.targetIndustries || []).includes(industry)
                  ? "bg-blue-100 border-blue-300 text-blue-700"
                  : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              {industry}
            </button>
          ))}
        </div>
      </div>

      {/* Target Roles */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Roles You're Targeting
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {targetRoles.slice(0, 18).map(role => (
            <button
              key={role}
              type="button"
              onClick={() => toggleArrayItem(profileData.targetRoles || [], role, 'targetRoles')}
              className={`px-3 py-2 text-sm rounded-md border transition-colors ${
                (profileData.targetRoles || []).includes(role)
                  ? "bg-green-100 border-green-300 text-green-700"
                  : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* Career Goals */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Career Goals
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {careerGoals.map(goal => (
            <button
              key={goal}
              type="button"
              onClick={() => toggleArrayItem(profileData.careerGoals || [], goal, 'careerGoals')}
              className={`px-3 py-2 text-sm rounded-md border transition-colors text-left ${
                (profileData.careerGoals || []).includes(goal)
                  ? "bg-purple-100 border-purple-300 text-purple-700"
                  : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              {goal}
            </button>
          ))}
        </div>
      </div>

      {/* Learning Areas */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          What You Want to Learn
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {learningAreas.map(area => (
            <button
              key={area}
              type="button"
              onClick={() => toggleArrayItem(profileData.learningAreas || [], area, 'learningAreas')}
              className={`px-3 py-2 text-sm rounded-md border transition-colors text-left ${
                (profileData.learningAreas || []).includes(area)
                  ? "bg-orange-100 border-orange-300 text-orange-700"
                  : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              {area}
            </button>
          ))}
        </div>
      </div>

      {/* Mentorship Budget */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Monthly Mentorship Budget
        </label>
        <select
          value={profileData.mentorshipBudget || ''}
          onChange={(e) => setProfileData({ ...profileData, mentorshipBudget: parseInt(e.target.value) })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select budget range</option>
          <option value="100">$0 - $100/month</option>
          <option value="250">$100 - $250/month</option>
          <option value="500">$250 - $500/month</option>
          <option value="1000">$500 - $1000/month</option>
          <option value="1001">$1000+/month</option>
        </select>
      </div>

      {/* Completion Indicator */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-900 mb-2">Profile Completeness</h4>
        <p className="text-sm text-blue-800">
          Complete your preferences to get better mentor recommendations! The more details you provide, 
          the better we can match you with relevant mentors.
        </p>
      </div>
    </div>
  );
}