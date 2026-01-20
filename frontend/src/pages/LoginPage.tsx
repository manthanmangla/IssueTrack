import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Alert } from '../components/Alert';
import { Logo } from '../components/Logo';
import { useAuth } from '../hooks/useAuth';
import { login as loginService } from '../services/auth.service';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Redirect if already authenticated
  React.useEffect(() => {
    if (isAuthenticated) {
      const redirectTo = (location.state as { from?: { pathname?: string } })?.from?.pathname ?? '/dashboard';
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const { token, user } = await loginService(email, password);
      login(token, user);

      const redirectTo = (location.state as { from?: { pathname?: string } })?.from?.pathname ?? '/dashboard';
      navigate(redirectTo, { replace: true });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to sign in. Please check your credentials.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-200px)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Card with gradient border effect */}
        <div className="relative overflow-hidden rounded-2xl bg-white shadow-xl">
          {/* Decorative gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-blue-50 opacity-50" />
          
          {/* Content */}
          <div className="relative p-8 sm:p-10">
            {/* Header */}
            <div className="mb-8 text-center">
              <div className="mb-4 flex justify-center">
                <Logo size="lg" showText={true} />
              </div>
              <h1 className="mb-2 text-3xl font-bold text-slate-900">Welcome Back</h1>
              <p className="text-sm text-slate-600">
                Sign in to access your support tickets
              </p>
            </div>

            <Alert type="error" message={error} />

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email Field */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-slate-700" htmlFor="email">
                  Email Address
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <span className="text-slate-400">📧</span>
                  </div>
                  <input
                    id="email"
                    type="email"
                    className="w-full rounded-lg border-2 border-slate-200 bg-white py-3 pl-10 pr-4 text-sm transition-all focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-opacity-20"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-slate-700" htmlFor="password">
                  Password
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <span className="text-slate-400">🔒</span>
                  </div>
                  <input
                    id="password"
                    type="password"
                    className="w-full rounded-lg border-2 border-slate-200 bg-white py-3 pl-10 pr-4 text-sm transition-all focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-opacity-20"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || !email || !password}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-slate-900 to-slate-700 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:from-slate-800 hover:to-slate-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:shadow-lg"
              >
                {isSubmitting ? (
                  <>
                    <span className="animate-spin">⏳</span>
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <span>→</span>
                  </>
                )}
              </button>
            </form>

            {/* Footer */}
            <div className="mt-8 border-t border-slate-200 pt-6">
              <p className="text-center text-sm text-slate-600">
                Don&apos;t have an account?{' '}
                <Link
                  to="/register"
                  className="font-semibold text-slate-900 transition-colors hover:text-blue-600 hover:underline"
                >
                  Create one now
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <p className="mt-6 text-center text-xs text-slate-500">
          Secure access to your support ticket system
        </p>
      </div>
    </div>
  );
};


