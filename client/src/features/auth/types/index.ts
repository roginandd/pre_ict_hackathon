export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthUser {
  id: string
  email: string
  displayName: string
  avatarUrl?: string
  applicantProfile?: {
    basicInfo?: {
      fullName?: string
    }
  }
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
