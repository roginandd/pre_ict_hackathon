import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'
import axios from 'axios'
import { registerAccessTokenGetter, getApiErrorMessage } from '@/lib/axios'
import { STORAGE_KEYS } from '@/lib/constants'
import { authService } from '@/services/auth-service'
import type { AuthState, AuthUser } from '@/features/auth/types'

interface AuthContextValue extends AuthState {
  clearError: () => void
  completeOAuthLogin: (accessToken: string) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<AuthUser | null>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function getStoredAccessToken() {
  if (typeof window === 'undefined') {
    return null
  }

  return window.localStorage.getItem(STORAGE_KEYS.accessToken)
}

function persistAccessToken(accessToken: string | null) {
  if (typeof window === 'undefined') {
    return
  }

  if (accessToken) {
    window.localStorage.setItem(STORAGE_KEYS.accessToken, accessToken)
    return
  }

  window.localStorage.removeItem(STORAGE_KEYS.accessToken)
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [accessToken, setAccessToken] = useState<string | null>(() => getStoredAccessToken())
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isReady, setIsReady] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    registerAccessTokenGetter(() => accessToken)
  }, [accessToken])

  const refreshUser = async () => {
    setIsLoading(true)
    try {
      const currentUser = await authService.getCurrentUser()
      setUser(currentUser)
      setError(null)
      return currentUser
    } catch (authError) {
      setUser(null)
      if (axios.isAxiosError(authError) && authError.response?.status === 401) {
        setError(null)
      } else {
        setError(getApiErrorMessage(authError))
      }
      return null
    } finally {
      setIsLoading(false)
      setIsReady(true)
    }
  }

  useEffect(() => {
    void refreshUser()
  }, [])

  const completeOAuthLogin = async (nextAccessToken: string) => {
    setAccessToken(nextAccessToken)
    persistAccessToken(nextAccessToken)
    await refreshUser()
  }

  const logout = async () => {
    setIsLoading(true)
    try {
      await authService.logout()
    } finally {
      setUser(null)
      setAccessToken(null)
      persistAccessToken(null)
      setIsLoading(false)
    }
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      accessToken,
      clearError: () => setError(null),
      completeOAuthLogin,
      error,
      isAuthenticated: Boolean(user),
      isOnboarding: Boolean(user && !user.applicantProfile?.basicInfo?.fullName),
      isLoading,
      isReady,
      logout,
      refreshUser,
      user,
    }),
    [accessToken, error, isLoading, isReady, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}
