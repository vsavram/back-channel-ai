import { ProfileData, SocialLink, socialPlatforms } from "@/types/profile";

interface SocialLinksTabProps {
  profileData: ProfileData;
  setProfileData: (data: ProfileData) => void;
  isEditMode: boolean;
}

export function SocialLinksTab({ profileData, setProfileData, isEditMode }: SocialLinksTabProps) {
  const addSocialLink = () => {
    if (!isEditMode) return;
    
    setProfileData({
      ...profileData,
      socialLinks: [
        ...profileData.socialLinks,
        {
          platform: "",
          url: "",
          username: ""
        }
      ]
    });
  };

  const updateSocialLink = (index: number, field: keyof SocialLink, value: any) => {
    if (!isEditMode) return;
    
    const newSocialLinks = [...profileData.socialLinks];
    newSocialLinks[index] = { ...newSocialLinks[index], [field]: value };
    setProfileData({ ...profileData, socialLinks: newSocialLinks });
  };

  const removeSocialLink = (index: number) => {
    if (!isEditMode) return;
    
    setProfileData({
      ...profileData,
      socialLinks: profileData.socialLinks.filter((_, i) => i !== index)
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-medium text-gray-900">Social Links & Portfolio</h3>
          <p className="text-sm text-gray-600">
            {isEditMode ? "Add or edit links to showcase your online presence" : "Your social profiles and portfolio links"}
          </p>
        </div>
        {isEditMode && (
          <button
            onClick={addSocialLink}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            Add Link
          </button>
        )}
      </div>

      {profileData.socialLinks.length === 0 ? (
        <div className={`text-center py-12 ${isEditMode ? 'bg-blue-50 border-2 border-dashed border-blue-300' : 'bg-gray-50 border border-gray-200'} rounded-lg`}>
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            stroke="currentColor"
            fill="none"
            viewBox="0 0 48 48"
          >
            <path
              d="M20 20a8 8 0 118 8m-8-8V8a4 4 0 118 0v12m-8 0V8a4 4 0 118 0v12m0 0v8a4 4 0 11-8 0v-8m8 0H8"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No social links added</h3>
          <p className="mt-1 text-sm text-gray-500">
            {isEditMode ? "Add your social profiles and portfolio to showcase your work." : "No social links have been added"}
          </p>
          {isEditMode && (
            <div className="mt-6">
              <button
                onClick={addSocialLink}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Add Your First Link
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {profileData.socialLinks.map((link, index) => (
            <div 
              key={index} 
              className={`transition-all duration-200 ${
                isEditMode 
                  ? 'bg-blue-50/50 border-2 border-blue-200 p-4 rounded-lg shadow-sm' 
                  : 'bg-white border border-gray-200 p-4 rounded-lg shadow-sm'
              }`}
            >
              {isEditMode && (
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-sm font-medium text-blue-900">Link {index + 1}</h4>
                  <button
                    onClick={() => removeSocialLink(index)}
                    className="text-red-600 hover:text-red-800 text-sm font-medium transition-colors"
                  >
                    Remove Link
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Platform *
                  </label>
                  {isEditMode ? (
                    <select
                      value={link.platform}
                      onChange={(e) => updateSocialLink(index, "platform", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    >
                      <option value="">Select platform</option>
                      {socialPlatforms.map((platform) => (
                        <option key={platform.name} value={platform.name}>
                          {platform.icon} {platform.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-900">
                      {link.platform ? (
                        <div className="flex items-center">
                          <span className="mr-2">
                            {socialPlatforms.find(p => p.name === link.platform)?.icon || '🔗'}
                          </span>
                          {link.platform}
                        </div>
                      ) : (
                        "Not specified"
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    URL *
                  </label>
                  {isEditMode ? (
                    <input
                      type="url"
                      value={link.url}
                      onChange={(e) => updateSocialLink(index, "url", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                      placeholder={
                        socialPlatforms.find(p => p.name === link.platform)?.placeholder || 
                        "https://example.com/profile"
                      }
                    />
                  ) : (
                    <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-900">
                      {link.url ? (
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 underline truncate block"
                        >
                          {link.url}
                        </a>
                      ) : (
                        "Not specified"
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Username (Optional)
                  </label>
                  {isEditMode ? (
                    <input
                      type="text"
                      value={link.username}
                      onChange={(e) => updateSocialLink(index, "username", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                      placeholder="@username"
                    />
                  ) : (
                    <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-900">
                      {link.username || "Not specified"}
                    </div>
                  )}
                </div>
              </div>

              {!isEditMode && link.url && (
                <div className="mt-4 flex justify-between items-center">
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    Visit Profile
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}