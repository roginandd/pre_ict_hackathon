import type { FormErrors } from '@/types/common'
import type { LoginCredentials } from '../types'

export const defaultLoginValues: LoginCredentials = {
  email: '',
  password: '',
}

export function validateLogin(values: LoginCredentials): FormErrors<LoginCredentials> {
  const errors: FormErrors<LoginCredentials> = {}

  if (!values.email.trim()) {
    errors.email = 'Email is required.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!values.password.trim()) {
    errors.password = 'Password is required.'
  } else if (values.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.'
  }

  return errors
}
