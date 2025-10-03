// src/app/(dashboard)/profile/setup/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";

interface OnboardingStep {
  id: number;
  title: string;
  description: string;
}

const mentorSteps: OnboardingStep[] = [
  {
    id: 1,
    title: "Professional Background",
    description: "Tell us about your current role and experience"
  },
  {
    id: 2,
    title: "Expertise Areas",
    description: "Select your areas of expertise and specialties"
  },
  {
    id: 3,
    title: "Mentoring Preferences",
    description: "Set your rates and availability preferences"
  },
  {
    id: 4,
    title: "Complete Profile",
    description: "Add bio, social links, and profile picture"
  }
];

const menteeSteps: OnboardingStep[] = [
  {
    id: 1,
    title: "Your Goals",
    description: "What do you want to achieve through mentorship?"
  },
  {
    id: 2,
    title: "Interest Areas",
    description: "What topics are you most interested in learning about?"
  },
  {
    id: 3,
    title: "Complete Profile",
    description: "Add bio and profile information"
  }
];

export default function ProfileSetupPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isWelcome = searchParams.get("welcome") === "true";
  const isMentor = session?.user?.role === "MENTOR";
  
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    // Basic Info
    bio: "",
    location: "",
    dateOfBirth: "",
    phoneNumber: "",
    linkedin: "",
    
    // Professional (Mentor)
    company: "",
    jobTitle: "",
    industry: "Technology",
    yearsExperience: 0,
    hourlyRate: 50,
    
    // Interests/Specialties
    interests: [] as string[],
    specialties: [] as string[],
    
    // Goals (Mentee)
    goals: [] as string[]
  });

  const steps = isMentor ? mentorSteps : menteeSteps;
  const totalSteps = steps.length;

  const commonInterests = [
    "Career Advancement", "Leadership", "Technical Skills", "Entrepreneurship",
    "Product Management", "Software Development", "Data Science", "Marketing",
    "Sales", "Finance", "Consulting", "Design", "Strategy", "Networking",
    "AI/Machine Learning", "Cloud Computing", "Mobile Development", "DevOps"
  ];

  const techSpecialties = [
    "JavaScript", "Python", "React", "Node.js", "AI/ML", "Data Engineering",
    "Cloud Computing", "DevOps", "Mobile Development", "Full Stack",
    "Backend", "Frontend", "System Design", "Product Strategy", "Team Leadership",
    "TypeScript", "AWS", "Docker", "Kubernetes", "Microservices", "GraphQL"
  ];

  const careerGoals = [
    "Get Promoted", "Switch Careers", "Learn New Skills", "Start a Business",
    "Improve Leadership", "Build Network", "Technical Growth", "Work-Life Balance",
    "Salary Negotiation", "Interview Prep", "Industry Insights", "Career Planning",
    "Public Speaking", "Management Skills", "Remote Work", "Freelancing"
  ];

  const industries = [
    "Technology", "Finance", "Healthcare", "Education", "Consulting",
    "E-commerce", "Manufacturing", "Media", "Non-profit", "Government",
    "Real Estate", "Automotive", "Energy", "Retail", "Other"
  ];

  useEffect(() => {
    if (!session) {
      router.push("/login");
      return;
    }
    
    // Fetch existing profile data if any
    fetchProfileData();
  }, [session]);

  const fetchProfileData = async () => {
    try {
      const response = await fetch("/api/profile");
      if (response.ok) {
        const data = await response.json();
        console.log('Fetched profile data:', data); // Debug log
        
        if (data.profile) {
          setProfileData(prev => ({
            ...prev,
            bio: data.profile.bio || "",
            location: data.profile.location || "",
            linkedin: data.profile.linkedin || "",
            interests: data.profile.interests || [],
            goals: data.profile.goals || [],
            // Mentor specific
            company: data.mentorProfile?.company || "",
            jobTitle: data.mentorProfile?.jobTitle || "",
            industry: data.mentorProfile?.industry || "Technology",
            yearsExperience: data.mentorProfile?.yearsExperience || 0,
            hourlyRate: data.mentorProfile?.hourlyRate || 50,
            specialties: data.mentorProfile?.specialties || [], // Now properly handled as string array
          }));
        }
      }
    } catch (error) {
      console.error("Failed to fetch profile data:", error);
    }
  };

  const handleNext = async () => {
    if (currentStep === totalSteps) {
      await completeSetup();
    } else {
      await saveStepData();
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(1, prev - 1));
  };

  const handleSkip = () => {
    router.push("/dashboard");
  };

  const saveStepData = async () => {
    setLoading(true);
    try {
      // Prepare data based on current step and role
      let dataToSave: any = {};
      
      if (isMentor) {
        switch (currentStep) {
          case 1: // Professional Background
            dataToSave = {
              company: profileData.company,
              jobTitle: profileData.jobTitle,
              industry: profileData.industry,
              yearsExperience: profileData.yearsExperience,
              location: profileData.location,
              linkedin: profileData.linkedin,
            };
            break;
          case 2: // Expertise Areas
            dataToSave = {
              specialties: profileData.specialties,
            };
            break;
          case 3: // Mentoring Preferences
            dataToSave = {
              hourlyRate: profileData.hourlyRate,
              location: profileData.location,
              linkedin: profileData.linkedin,
            };
            break;
          case 4: // Complete Profile
            dataToSave = {
              bio: profileData.bio,
            };
            break;
        }
      } else {
        // Mentee steps
        switch (currentStep) {
          case 1: // Goals
            dataToSave = {
              goals: profileData.goals,
            };
            break;
          case 2: // Interest Areas
            dataToSave = {
              interests: profileData.interests,
            };
            break;
          case 3: // Complete Profile
            dataToSave = {
              bio: profileData.bio,
              location: profileData.location,
              linkedin: profileData.linkedin,
            };
            break;
        }
      }
  
      console.log('Saving step data:', dataToSave); // Debug log
  
      await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataToSave)
      });
    } catch (error) {
      console.error("Failed to save profile data:", error);
    } finally {
      setLoading(false);
    }
  };

  const completeSetup = async () => {
    setLoading(true);
    try {
      await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...profileData,
          onboardingCompleted: true,
          acceptingBookings: isMentor ? true : undefined // Enable mentors to receive bookings
        })
      });
      
      router.push("/dashboard?setup=complete");
    } catch (error) {
      console.error("Failed to complete setup:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleArrayItem = (array: string[], item: string, field: keyof typeof profileData) => {
    const newArray = array.includes(item)
      ? array.filter(i => i !== item)
      : [...array, item];
    setProfileData(prev => ({ ...prev, [field]: newArray }));
  };

  const updateProfileData = (field: keyof typeof profileData, value: any) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
  };

  const renderStepContent = () => {
    if (isMentor) {
      switch (currentStep) {
        case 1: // Professional Background
          return (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Current Company *
                </label>
                <input
                  type="text"
                  value={profileData.company}
                  onChange={(e) => updateProfileData('company', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Google, Microsoft, Startup Inc."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Job Title *
                </label>
                <input
                  type="text"
                  value={profileData.jobTitle}
                  onChange={(e) => updateProfileData('jobTitle', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Senior Software Engineer, Product Manager"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Industry
                </label>
                <select
                  value={profileData.industry}
                  onChange={(e) => updateProfileData('industry', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {industries.map(industry => (
                    <option key={industry} value={industry}>{industry}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Years of Professional Experience
                </label>
                <select
                  value={profileData.yearsExperience}
                  onChange={(e) => updateProfileData('yearsExperience', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {[...Array(21)].map((_, i) => (
                    <option key={i} value={i}>
                      {i === 0 ? "Less than 1 year" : i === 20 ? "20+ years" : `${i} year${i > 1 ? 's' : ''}`}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          );

        case 2: // Expertise Areas
          return (
            <div className="space-y-6">
              <div>
                <p className="text-gray-600 mb-4">Select your areas of expertise (choose at least 3):</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {techSpecialties.map(specialty => (
                    <button
                      key={specialty}
                      type="button"
                      onClick={() => toggleArrayItem(profileData.specialties, specialty, 'specialties')}
                      className={`px-4 py-2 text-sm rounded-lg border-2 transition-all text-left ${
                        profileData.specialties.includes(specialty)
                          ? "bg-blue-50 border-blue-300 text-blue-700"
                          : "bg-white border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      {specialty}
                    </button>
                  ))}
                </div>
                {profileData.specialties.length > 0 && (
                  <p className="text-sm text-green-600 mt-3">
                    ✓ Selected {profileData.specialties.length} specialties
                  </p>
                )}
              </div>
            </div>
          );

        case 3: // Mentoring Preferences
          return (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Hourly Rate (USD) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-gray-500">$</span>
                  <input
                    type="number"
                    min="25"
                    max="500"
                    step="5"
                    value={profileData.hourlyRate}
                    onChange={(e) => updateProfileData('hourlyRate', parseInt(e.target.value))}
                    className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Recommended: ${Math.max(25, Math.min(200, profileData.yearsExperience * 10 + 30))} based on your experience
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location (Optional)
                </label>
                <input
                  type="text"
                  value={profileData.location}
                  onChange={(e) => updateProfileData('location', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., San Francisco, CA or Remote"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  LinkedIn Profile (Optional)
                </label>
                <input
                  type="url"
                  value={profileData.linkedin}
                  onChange={(e) => updateProfileData('linkedin', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="https://linkedin.com/in/yourprofile"
                />
              </div>
            </div>
          );

        case 4: // Complete Profile
          return (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Professional Bio *
                </label>
                <textarea
                  value={profileData.bio || ""}
                  onChange={(e) => updateProfileData('bio', e.target.value)}
                  rows={5}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Tell potential mentees about your background, experience, and what you can help them with. Include your career journey, key achievements, and mentoring approach..."
                />
                <p className="text-sm text-gray-500 mt-1">
                  {profileData.bio.length}/500 characters (minimum 100 recommended)
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 mb-2">🎯 Profile Tips for Success:</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Share specific examples of your experience</li>
                  <li>• Mention what you enjoy about mentoring</li>
                  <li>• Include your career highlights and key skills</li>
                  <li>• Be authentic and approachable in your tone</li>
                </ul>
              </div>
            </div>
          );

        default:
          return null;
      }
    } else {
      // Mentee steps
      switch (currentStep) {
        case 1: // Goals
          return (
            <div className="space-y-6">
              <div>
                <p className="text-gray-600 mb-4">What are your main career goals? (Select all that apply):</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {careerGoals.map(goal => (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => toggleArrayItem(profileData.goals, goal, 'goals')}
                      className={`px-4 py-2 text-sm rounded-lg border-2 transition-all text-left ${
                        profileData.goals.includes(goal)
                          ? "bg-green-50 border-green-300 text-green-700"
                          : "bg-white border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      {goal}
                    </button>
                  ))}
                </div>
                {profileData.goals.length > 0 && (
                  <p className="text-sm text-green-600 mt-3">
                    ✓ Selected {profileData.goals.length} goals
                  </p>
                )}
              </div>
            </div>
          );

        case 2: // Interest Areas
          return (
            <div className="space-y-6">
              <div>
                <p className="text-gray-600 mb-4">What areas are you most interested in learning about?</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {commonInterests.map(interest => (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleArrayItem(profileData.interests, interest, 'interests')}
                      className={`px-4 py-2 text-sm rounded-lg border-2 transition-all text-left ${
                        profileData.interests.includes(interest)
                          ? "bg-blue-50 border-blue-300 text-blue-700"
                          : "bg-white border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      {interest}
                    </button>
                  ))}
                </div>
                {profileData.interests.length > 0 && (
                  <p className="text-sm text-green-600 mt-3">
                    ✓ Selected {profileData.interests.length} interests
                  </p>
                )}
              </div>
            </div>
          );

        case 3: // Complete Profile
          return (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tell us about yourself *
                </label>
                <textarea
                  value={profileData.bio || ""}
                  onChange={(e) => updateProfileData('bio', e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Share your background, current situation, and what you're hoping to achieve through mentorship. Include your career stage, challenges you're facing, and what type of guidance would be most helpful..."
                />
                <p className="text-sm text-gray-500 mt-1">
                  {(profileData.bio || "").length}/400 characters (minimum 50 recommended)
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location (Optional)
                </label>
                <input
                  type="text"
                  value={profileData.location}
                  onChange={(e) => updateProfileData('location', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., San Francisco, CA or Remote"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  LinkedIn Profile (Optional)
                </label>
                <input
                  type="url"
                  value={profileData.linkedin}
                  onChange={(e) => updateProfileData('linkedin', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="https://linkedin.com/in/yourprofile"
                />
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-medium text-green-900 mb-2">💡 Profile Tips for Success:</h4>
                <ul className="text-sm text-green-800 space-y-1">
                  <li>• Be specific about your current challenges</li>
                  <li>• Share what you're passionate about learning</li>
                  <li>• Mention your career stage and aspirations</li>
                  <li>• Be open about what type of guidance you need</li>
                </ul>
              </div>
            </div>
          );

        default:
          return null;
      }
    }
  };

  const canProceed = () => {
    if (isMentor) {
      switch (currentStep) {
        case 1:
          return profileData.company.trim() && profileData.jobTitle.trim();
        case 2:
          return profileData.specialties.length >= 3;
        case 3:
          return profileData.hourlyRate >= 25;
        case 4:
          return (profileData.bio || "").length >= 50; // Add null check
        default:
          return true;
      }
    } else {
      switch (currentStep) {
        case 1:
          return profileData.goals.length >= 1;
        case 2:
          return profileData.interests.length >= 2;
        case 3:
          return (profileData.bio || "").length >= 50; // Add null check
        default:
          return true;
      }
    }
  };
  

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-2xl">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {/* Header */}
          <div className="mb-8">
            {isWelcome && (
              <div className="text-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">
                  Welcome to BackChannel! 🎉
                </h1>
                <p className="text-gray-600 mt-2">
                  Let's set up your {isMentor ? 'mentor' : 'mentee'} profile to get you started
                </p>
              </div>
            )}
            
            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex justify-between text-xs text-gray-500 mb-2">
                <span>Step {currentStep} of {totalSteps}</span>
                <span>{Math.round((currentStep / totalSteps) * 100)}% Complete</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(currentStep / totalSteps) * 100}%` }}
                />
              </div>
            </div>

            {/* Step Info */}
            <div className="text-center">
              <h2 className="text-xl font-semibold text-gray-900">
                {steps[currentStep - 1].title}
              </h2>
              <p className="text-gray-600 mt-2">
                {steps[currentStep - 1].description}
              </p>
            </div>
          </div>

          {/* Step Content */}
          <div className="mb-8">
            {renderStepContent()}
          </div>

          {/* Navigation */}
          <div className="flex justify-between">
            <div>
              {currentStep > 1 && (
                <button
                  onClick={handleBack}
                  disabled={loading}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  ← Back
                </button>
              )}
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleSkip}
                disabled={loading}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-gray-500 hover:text-gray-700 focus:outline-none disabled:opacity-50"
              >
                Skip for now
              </button>
              
              <button
                onClick={handleNext}
                disabled={!canProceed() || loading}
                className="inline-flex items-center px-6 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </div>
                ) : currentStep === totalSteps ? (
                  "Complete Setup →"
                ) : (
                  "Continue →"
                )}
              </button>
            </div>
          </div>

          {/* Validation Messages */}
          {!canProceed() && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md">
              <p className="text-sm text-amber-800">
                {isMentor ? (
                  currentStep === 1 ? "Please fill in your company and job title to continue." :
                  currentStep === 2 ? "Please select at least 3 areas of expertise." :
                  currentStep === 3 ? "Please set an hourly rate of at least $25." :
                  "Please write a bio of at least 100 characters."
                ) : (
                  currentStep === 1 ? "Please select at least one career goal." :
                  currentStep === 2 ? "Please select at least 2 areas of interest." :
                  "Please write a bio of at least 50 characters."
                )}
              </p>
            </div>
          )}

          {/* Tips */}
          <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800">
                  {isMentor ? "Mentor Tips:" : "Mentee Tips:"}
                </h3>
                <div className="mt-2 text-sm text-blue-700">
                  {isMentor ? (
                    <p>A complete profile helps mentees find and trust you. You can always update these details later in your profile settings.</p>
                  ) : (
                    <p>The more specific you are about your goals and interests, the better we can match you with the right mentors.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}