import { LogIn } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { isFirebaseConfigured } from '@/lib/firebase'
import { useLogin } from '../hooks/use-login'

export function LoginForm() {
  const { error, status, startLogin } = useLogin()
  const isLoading = status === 'loading'

  return (
    <section className="panel panel--padded stack-md">
      <div className="panel__header">
        <h2 className="panel__title">Sign in with Google</h2>
        <p className="panel__description">
          This client initializes Firebase from Vite env entries, but authentication handoff is
          handled by the backend at <code>/api/v1/auth/login</code>.
        </p>
      </div>

      <p className="helper-text">
        Clicking the button sends the browser to the backend OAuth endpoint, which redirects to
        Google.
      </p>

      <div className="button-row">
        <Button disabled={isLoading} onClick={startLogin} size="lg" type="button">
          <LogIn data-icon="inline-start" />
          {isLoading ? 'Redirecting to Google...' : 'Continue with Google'}
        </Button>
      </div>

      <div className="code-block">
        <code>Firebase configured: {isFirebaseConfigured ? 'yes' : 'no'}</code>
        <code>OAuth endpoint: /api/v1/auth/login</code>
      </div>

      {error ? <span className="field__error">{error}</span> : null}
    </section>
  )
}
