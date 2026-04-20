import { PageHeader } from '@/components/shared/page-header'
import { LoginForm } from '../components/login-form'

export function LoginPage() {
  return (
    <section className="page">
      <PageHeader
        description="Client-side Firebase is initialized from Vite env variables, and the login action now hands off to the backend Google OAuth route."
        eyebrow="Auth Feature"
        title="Welcome back"
      />

      <div className="login-grid">
        <div className="panel panel--muted panel--padded stack-md">
          <div className="panel__header">
            <h2 className="panel__title">OAuth flow</h2>
            <p className="panel__description">
              The frontend starts authentication by navigating to the backend login endpoint. The
              backend then redirects the user to Google using Passport Google OAuth.
            </p>
          </div>

          <p className="helper-text">
            Current backend route: <code>GET /api/v1/auth/login</code>. The backend callback
            currently responds with JSON, so any post-login frontend redirect should be added on
            the server if you want the browser to land back in the SPA automatically.
          </p>
        </div>

        <LoginForm />
      </div>
    </section>
  )
}
