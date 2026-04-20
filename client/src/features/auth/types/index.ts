export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthUser {
  email: string
  id: string
  name: string
  token: string
}

export interface LoginResult {
  message: string
  user: AuthUser
}
