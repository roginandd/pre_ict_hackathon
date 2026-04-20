import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import type { FormErrors } from '@/types/common'
import { defaultLoginValues } from '../schemas/login-schema'
import type { LoginCredentials } from '../types'
import { useLogin } from '../hooks/use-login'

export function LoginForm() {
  const [credentials, setCredentials] = useState<LoginCredentials>(defaultLoginValues)
  const [fieldErrors, setFieldErrors] = useState<FormErrors<LoginCredentials>>({})
  const [showDemoDialog, setShowDemoDialog] = useState(false)
  const { error, status, submitLogin } = useLogin()

  const handleChange =
    (field: keyof LoginCredentials) => (event: ChangeEvent<HTMLInputElement>) => {
      const nextValue = event.target.value

      setCredentials((current) => ({ ...current, [field]: nextValue }))
      setFieldErrors((current) => ({ ...current, [field]: undefined }))
    }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const result = await submitLogin(credentials)
    setFieldErrors(result.fieldErrors)
  }

  const isLoading = status === 'loading'

  return (
    <>
      <form className="panel panel--padded stack-md" onSubmit={handleSubmit}>
        <div className="panel__header">
          <h2 className="panel__title">Sign in</h2>
          <p className="panel__description">
            The folder structure is ready. This form uses mock data until you set
            <code> VITE_API_BASE_URL</code>.
          </p>
        </div>

        <div className="form-grid">
          <label className="field">
            <span className="field__label">Email</span>
            <Input
              autoComplete="email"
              onChange={handleChange('email')}
              placeholder="you@example.com"
              type="email"
              value={credentials.email}
            />
            {fieldErrors.email ? <span className="field__error">{fieldErrors.email}</span> : null}
          </label>

          <label className="field">
            <span className="field__label">Password</span>
            <Input
              autoComplete="current-password"
              onChange={handleChange('password')}
              placeholder="At least 8 characters"
              type="password"
              value={credentials.password}
            />
            {fieldErrors.password ? (
              <span className="field__error">{fieldErrors.password}</span>
            ) : null}
          </label>
        </div>

        {error ? <span className="field__error">{error}</span> : null}

        <div className="button-row">
          <Button disabled={isLoading} size="lg" type="submit">
            {isLoading ? 'Signing in...' : 'Continue'}
          </Button>
          <Button onClick={() => setShowDemoDialog(true)} variant="secondary">
            Demo credentials
          </Button>
        </div>
      </form>

      <Dialog
        description="These credentials work against the local mock response that ships with this scaffold."
        onClose={() => setShowDemoDialog(false)}
        open={showDemoDialog}
        title="Mock sign-in"
      >
        <div className="code-block">
          <code>email: demo@preict.dev</code>
          <code>password: password123</code>
        </div>
      </Dialog>
    </>
  )
}
