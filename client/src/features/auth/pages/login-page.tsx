import { PageHeader } from '@/components/shared/page-header'
import { LoginForm } from '../components/login-form'

export function LoginPage() {
  return (
    <section className="page">
      <PageHeader
        description="Feature folders, app shell, shared utilities, and route wiring are already in place so you can keep building by domain."
        eyebrow="Auth Feature"
        title="Welcome back"
      />

      <div className="login-grid">
        <div className="panel panel--muted panel--padded stack-md">
          <div className="panel__header">
            <h2 className="panel__title">Why this scaffold works</h2>
            <p className="panel__description">
              Domain code stays inside <code>features/</code>, app concerns stay inside{' '}
              <code>app/</code>, and reusable pieces live under <code>components/</code> and{' '}
              <code>lib/</code>.
            </p>
          </div>

          <p className="helper-text">
            Use this page as the starting point for authentication, validation, and API
            integration.
          </p>
        </div>

        <LoginForm />
      </div>
    </section>
  )
}
