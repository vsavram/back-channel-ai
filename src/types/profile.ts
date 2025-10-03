export interface Experience {
    company: string;
    title: string;
    location?: string;
    startDate: string;
    endDate: string;
    description: string;
    isCurrent: boolean;
}
  
export interface Education {
    institution: string;
    degree: string;
    fieldOfStudy: string;
    country?: string;
    startDate: string;
    endDate: string;
    isCurrent: boolean;
    description: string;
    gpa: string;
}
  
export interface SocialLink {
    platform: string;
    url: string;
    username: string;
}
  
export interface ProfileData {
    firstName: string;
    lastName: string;
    bio: string;
    location: string;
    linkedin: string;
    dateOfBirth: string;
    phoneNumber: string;
    // Mentor fields
    company: string;
    jobTitle: string;
    industry: string;
    yearsExperience: number;
    hourlyRate: number;
    acceptingBookings: boolean;
    // Arrays
    experiences: Experience[];
    interests: string[];
    specialties: string[];
    education: Education[];
    socialLinks: SocialLink[];
}
  
export const industries = [
    "Technology", "Finance", "Healthcare", "Marketing", "Sales", 
    "Engineering", "Design", "Product Management", "Data Science", 
    "Education", "Consulting", "Real Estate", "Other"
];

export const popularLocations = [
    "New York, NY", "San Francisco, CA", "Los Angeles, CA", "Chicago, IL",
    "Boston, MA", "Seattle, WA", "Austin, TX", "Denver, CO", "Miami, FL",
    "Atlanta, GA", "Remote", "Other"
];

export const popularInterests = [
    "Career Growth", "Leadership", "Entrepreneurship", "Networking",
    "Technical Skills", "Public Speaking", "Work-Life Balance", 
    "Industry Insights", "Job Search", "Salary Negotiation"
];

export const techSpecialties = [
    "React", "Node.js", "Python", "JavaScript", "TypeScript", "AWS",
    "System Design", "Machine Learning", "Data Science", "DevOps",
    "Product Management", "UI/UX Design", "Mobile Development"
];

export const socialPlatforms = [
    { name: "LinkedIn", icon: "💼", placeholder: "https://linkedin.com/in/username" },
    { name: "GitHub", icon: "🐙", placeholder: "https://github.com/username" },
    { name: "Twitter", icon: "🐦", placeholder: "https://twitter.com/username" },
    { name: "Portfolio", icon: "🌐", placeholder: "https://yourwebsite.com" },
    { name: "Behance", icon: "🎨", placeholder: "https://behance.net/username" },
    { name: "Dribbble", icon: "🏀", placeholder: "https://dribbble.com/username" },
    { name: "Medium", icon: "📝", placeholder: "https://medium.com/@username" },
    { name: "YouTube", icon: "📺", placeholder: "https://youtube.com/c/username" }
];

export interface MenteeProfile {
    id: string;
    userId: string;
    currentRole?: string;
    currentCompany?: string;
    careerStage: 'STUDENT' | 'ENTRY_LEVEL' | 'MID_LEVEL' | 'SENIOR' | 'EXECUTIVE' | 'CAREER_CHANGE';
    targetIndustries: string[]; // e.g., ['Technology', 'Finance', 'Healthcare']
    targetRoles: string[]; // e.g., ['Software Engineer', 'Product Manager']
    careerGoals: string[]; // e.g., ['Get promoted', 'Switch careers', 'Start a company']
    learningAreas: string[]; // e.g., ['Technical skills', 'Leadership', 'Interview prep']
    mentorshipBudget: number; // Monthly budget for mentorship
    preferredSessionLength: 15 | 30 | 45 | 60; // Minutes
    createdAt: Date;
    updatedAt: Date;
  }
  
  // Updated popular interests with career-focused options
  export const careerFocusedInterests = [
    // Technical Skills
    'JavaScript', 'Python', 'React', 'Node.js', 'Machine Learning', 'Data Science',
    'DevOps', 'System Design', 'Mobile Development', 'Web Development',
    
    // Business Skills
    'Product Management', 'Project Management', 'Digital Marketing', 'Sales',
    'Business Strategy', 'Entrepreneurship', 'Consulting', 'Operations',
    
    // Leadership & Soft Skills
    'Leadership', 'Team Management', 'Communication', 'Negotiation',
    'Public Speaking', 'Career Growth', 'Interview Preparation',
    
    // Industries
    'Fintech', 'Healthcare Tech', 'E-commerce', 'SaaS', 'AI/ML', 'Blockchain',
    'Gaming', 'EdTech', 'Climate Tech', 'Biotech'
  ];
  
  export const targetIndustries = [
    'Technology', 'Finance', 'Healthcare', 'Education', 'Retail', 'Manufacturing',
    'Consulting', 'Media & Entertainment', 'Real Estate', 'Non-profit',
    'Government', 'Energy', 'Transportation', 'Agriculture', 'Hospitality'
  ];
  
  export const targetRoles = [
    'Software Engineer', 'Product Manager', 'Data Scientist', 'Designer',
    'Marketing Manager', 'Sales Representative', 'Business Analyst', 
    'Project Manager', 'Consultant', 'Operations Manager', 'Engineer',
    'Researcher', 'Teacher', 'Nurse', 'Doctor', 'Lawyer', 'Accountant'
  ];
  
  export const careerGoals = [
    'Get promoted to senior level',
    'Switch to tech industry', 
    'Start my own company',
    'Learn new technical skills',
    'Improve leadership abilities',
    'Prepare for job interviews',
    'Negotiate better salary',
    'Build professional network',
    'Find work-life balance',
    'Transition to management',
    'Break into consulting',
    'Move to product management'
  ];
  
  export const learningAreas = [
    'Technical Skills Development',
    'Leadership & Management', 
    'Interview & Job Search',
    'Salary Negotiation',
    'Career Transition Strategy',
    'Industry Knowledge',
    'Networking & Relationships',
    'Personal Branding',
    'Work-Life Balance',
    'Entrepreneurship',
    'Communication Skills',
    'Presentation Skills'
  ];