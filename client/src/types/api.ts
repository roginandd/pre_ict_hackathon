export interface ApiError {
  code?: string
  details?: Record<string, string>
  message: string
}

export interface ApiEnvelope<TData> {
  data?: TData
  message?: string
  success?: boolean
}

export interface ApiListResponse<TData> {
  data: TData
  message: string
  success: boolean
}

export interface AuthPayload {
  accessToken: string
  tokenType: 'Bearer'
}

export interface AuthSessionResponse<TData> {
  auth?: AuthPayload | null
  data: TData
}
