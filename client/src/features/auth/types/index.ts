export interface ApplicantProfile {
  basicInfo?: {
    fullName?: string
    email?: string
    phone?: string
    location?: string
    links?: {
      linkedin?: string
      portfolio?: string
      github?: string
    }
  }
  targetJob?: {
    desiredJobTitles?: string[]
    preferredWorkSetup?: 'Remote' | 'On-site' | 'Hybrid'
    employmentType?: 'Full-time' | 'Part-time' | 'Contract' | 'Freelance' | 'Internship'
  }
  skills?: {
    technical?: Array<{
      name: string
      proficiencyLevel?: 'Beginner' | 'Intermediate' | 'Advanced'
      yearsOfExperience?: number
    }>
    soft?: Array<{
      name: string
      rating?: number
    }>
  }
  certifications?: Array<{
    name: string
    issuingOrganization?: string
    dateObtained?: string
    expiryDate?: string
  }>
  workExperience?: Array<{
    jobTitle: string
    companyName: string
    startDate: string
    endDate?: string
    responsibilities: string[]
    toolsAndTechnologiesUsed: string[]
  }>
  education?: Array<{
    degree: string
    schoolName: string
    yearGraduated?: string
    honorsOrAwards?: string[]
  }>
  projects?: Array<{
    projectTitle: string
    description: string
    technologiesUsed: string[]
    role?: string
    link?: string
  }>
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthUser {
  id: string
  email: string
  displayName: string
  needsOnboarding?: boolean
  avatarUrl?: string
  applicantProfile?: ApplicantProfile
}

export interface AuthState {
  accessToken: string | null
  error: string | null
  isAuthenticated: boolean
  isOnboarding: boolean
  isReady: boolean
  isLoading: boolean
  user: AuthUser | null
}
