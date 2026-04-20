export interface ApiResponse<TData> {
  data: TData
  message?: string
}

export interface ApiError {
  code?: string
  details?: Record<string, string>
  message: string
}
