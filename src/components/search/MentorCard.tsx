import Link from "next/link";
import Image from "next/image";
import { formatCurrency, getInitials } from "@/lib/utils";

interface MentorCardProps {
  mentor: {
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
  };
}

export function MentorCard({ mentor }: MentorCardProps) {
  const { profile, mentorProfile } = mentor;
  const fullName = `${profile.firstName} ${profile.lastName}`;

  return (
    <div className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
      <div className="p-6">
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0">
            {profile.profilePicture ? (
              <Image
                src={profile.profilePicture}
                alt={fullName}
                width={64}
                height={64}
                className="rounded-full"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-blue-500 flex items-center justify-center text-white text-xl font-semibold">
                {getInitials(profile.firstName, profile.lastName)}
              </div>
            )}
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900">{fullName}</h3>
            <p className="text-sm text-gray-600">
              {mentorProfile.jobTitle} at {mentorProfile.company}
            </p>
            {profile.location && (
              <p className="text-sm text-gray-500 mt-1">
                <svg className="inline-block w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {profile.location}
              </p>
            )}
          </div>
        </div>

        {profile.bio && (
          <p className="mt-4 text-sm text-gray-600 line-clamp-2">{profile.bio}</p>
        )}

        {/* Social Links */}
        {profile.socialLinks && profile.socialLinks.length > 0 && (
          <div className="mt-3 flex items-center space-x-2">
            {profile.socialLinks.slice(0, 4).map((link, index) => {
              const getPlatformIcon = (platform: string) => {
                switch (platform.toLowerCase()) {
                  case 'linkedin': return '💼';
                  case 'github': return '🐙';
                  case 'twitter': return '🐦';
                  case 'portfolio': return '🌐';
                  default: return '🔗';
                }
              };

              return (
                <a
                  key={index}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-xs text-gray-500 hover:text-blue-600 transition-colors"
                  title={`${link.platform}${link.username ? ` - ${link.username}` : ''}`}
                >
                  <span className="mr-1">{getPlatformIcon(link.platform)}</span>
                  <span>{link.platform}</span>
                </a>
              );
            })}
            {profile.socialLinks.length > 4 && (
              <span className="text-xs text-gray-400">+{profile.socialLinks.length - 4} more</span>
            )}
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {mentorProfile.specialties.slice(0, 3).map((specialty) => (
            <span
              key={specialty.name}
              className="inline-block px-2 py-1 text-xs font-medium text-blue-700 bg-blue-100 rounded-full"
            >
              {specialty.name}
            </span>
          ))}
          {mentorProfile.specialties.length > 3 && (
            <span className="inline-block px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded-full">
              +{mentorProfile.specialties.length - 3} more
            </span>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Hourly rate</p>
            <p className="text-lg font-semibold text-gray-900">
              {formatCurrency(Number(mentorProfile.hourlyRate))}
            </p>
          </div>
          <Link
            href={`/mentors/${mentor.id}`}
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
          >
            View Profile
          </Link>
        </div>
      </div>
    </div>
  );
}