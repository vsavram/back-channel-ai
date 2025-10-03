import { ProfileData, industries, techSpecialties } from "@/types/profile";

interface MentorSettingsTabProps {
  profileData: ProfileData;
  setProfileData: (data: ProfileData) => void;
}

export function MentorSettingsTab({ profileData, setProfileData }: MentorSettingsTabProps) {
  const toggleSpecialty = (specialty: string) => {
    const newSpecialties = profileData.specialties.includes(specialty)
      ? profileData.specialties.filter(s => s !== specialty)
      : [...profileData.specialties, specialty];
    setProfileData({ ...profileData, specialties: newSpecialties });
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h4 className="text-sm font-medium text-blue-900">Mentor Profile Settings</h4>
            <p className="mt-1 text-sm text-blue-800">
              Complete your mentor profile to start accepting mentee bookings and showcase your expertise.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Company *
          </label>
          <input
            type="text"
            value={profileData.company}
            onChange={(e) => setProfileData({ ...profileData, company: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g. Google, Microsoft, Startup Inc."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Job Title *
          </label>
          <input
            type="text"
            value={profileData.jobTitle}
            onChange={(e) => setProfileData({ ...profileData, jobTitle: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g. Senior Software Engineer, Product Manager"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Industry *
          </label>
          <select
            value={profileData.industry}
            onChange={(e) => setProfileData({ ...profileData, industry: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select an industry</option>
            {industries.map(industry => (
              <option key={industry} value={industry}>{industry}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Years of Experience *
          </label>
          <select
            value={profileData.yearsExperience}
            onChange={(e) => setProfileData({ ...profileData, yearsExperience: parseInt(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={0}>Select years of experience</option>
            {Array.from({ length: 30 }, (_, i) => (
              <option key={i} value={i}>
                {i === 0 ? "Less than 1 year" : i === 1 ? "1 year" : `${i} years`}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Hourly Rate (USD) *
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-500 sm:text-sm">$</span>
            </div>
            <input
              type="number"
              min="10"
              max="500"
              step="5"
              value={profileData.hourlyRate}
              onChange={(e) => setProfileData({ ...profileData, hourlyRate: parseFloat(e.target.value) })}
              className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="50"
            />
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Set your hourly rate for mentorship sessions (recommended: $25-200)
          </p>
        </div>

        <div className="md:col-span-2">
          <div className="flex items-center">
            <input
              type="checkbox"
              id="accepting-bookings"
              checked={profileData.acceptingBookings}
              onChange={(e) => setProfileData({ ...profileData, acceptingBookings: e.target.checked })}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="accepting-bookings" className="ml-2 block text-sm text-gray-700">
              Currently accepting new mentees
            </label>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            When enabled, your profile will be visible to mentees and you can receive booking requests.
          </p>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Areas of Expertise
        </label>
        <p className="text-sm text-gray-600 mb-4">
          Select the areas where you can provide valuable mentorship and guidance.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {techSpecialties.map(specialty => (
            <button
              key={specialty}
              type="button"
              onClick={() => toggleSpecialty(specialty)}
              className={`px-3 py-2 text-sm rounded-md border transition-all duration-200 ${
                profileData.specialties.includes(specialty)
                  ? "bg-blue-100 border-blue-300 text-blue-700 shadow-sm"
                  : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400"
              }`}
            >
              {specialty}
            </button>
          ))}
        </div>
        {profileData.specialties.length === 0 && (
          <p className="mt-2 text-sm text-amber-600">
            💡 Select at least 3-5 specialties to help mentees find you more easily.
          </p>
        )}
      </div>

      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h4 className="text-sm font-medium text-green-900">Mentor Success Tips</h4>
            <div className="mt-2 text-sm text-green-800">
              <ul className="list-disc list-inside space-y-1">
                <li>Complete all fields to increase your profile visibility</li>
                <li>Set competitive but fair rates based on your experience</li>
                <li>Choose specialties that align with your current work</li>
                <li>Enable bookings when you're ready to start mentoring</li>
                <li>Add social links and detailed experience to build trust</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-200 pt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-gray-900 mb-2">Profile Completeness</h4>
            <div className="space-y-2">
              {[
                { field: 'company', label: 'Company', completed: !!profileData.company },
                { field: 'jobTitle', label: 'Job Title', completed: !!profileData.jobTitle },
                { field: 'industry', label: 'Industry', completed: !!profileData.industry },
                { field: 'specialties', label: 'Specialties (min 3)', completed: profileData.specialties.length >= 3 },
                { field: 'bio', label: 'Bio', completed: !!profileData.bio },
              ].map((item) => (
                <div key={item.field} className="flex items-center text-sm">
                  {item.completed ? (
                    <svg className="h-4 w-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg className="h-4 w-4 text-gray-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  )}
                  <span className={item.completed ? 'text-gray-900' : 'text-gray-500'}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-blue-900 mb-2">Earning Potential</h4>
            <div className="space-y-2 text-sm text-blue-800">
              <div>
                <span className="font-medium">15-min session:</span> ${(profileData.hourlyRate * 0.25).toFixed(0)}
              </div>
              <div>
                <span className="font-medium">30-min session:</span> ${(profileData.hourlyRate * 0.5).toFixed(0)}
              </div>
              <div>
                <span className="font-medium">60-min session:</span> ${profileData.hourlyRate.toFixed(0)}
              </div>
              <div className="text-xs text-blue-600 mt-2">
                Set competitive rates to attract quality mentees
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}