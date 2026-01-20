import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert } from '../components/Alert';
import { Logo } from '../components/Logo';
import { useAuth } from '../hooks/useAuth';
import { register as registerService } from '../services/auth.service';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register, isAuthenticated } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Redirect if already authenticated
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const { token, user } = await registerService(email, password);
      register(token, user);
      navigate('/dashboard', { replace: true });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to register. Please try again later.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Password strength indicator
  const getPasswordStrength = (pwd: string) => {
    if (pwd.length === 0) return { strength: 0, label: '', color: '' };
    if (pwd.length < 6) return { strength: 1, label: 'Weak', color: 'bg-red-500' };
    if (pwd.length < 8) return { strength: 2, label: 'Fair', color: 'bg-yellow-500' };
    if (pwd.length >= 8 && /[A-Z]/.test(pwd) && /[0-9]/.test(pwd)) {
      return { strength: 4, label: 'Strong', color: 'bg-green-500' };
    }
    return { strength: 3, label: 'Good', color: 'bg-blue-500' };
  };

  const passwordStrength = getPasswordStrength(password);

  return (
    <div className="flex min-h-[calc(100vh-200px)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Card with gradient border effect */}
        <div className="relative overflow-hidden rounded-2xl bg-white shadow-xl">
          {/* Decorative gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-blue-50 opacity-50" />
          
          {/* Content */}
          <div className="relative p-8 sm:p-10">
            {/* Header */}
            <div className="mb-8 text-center">
              <div className="mb-4 flex justify-center">
                <Logo size="lg" showText={true} />
              </div>
              <h1 className="mb-2 text-3xl font-bold text-slate-900">Create Account</h1>
              <p className="text-sm text-slate-600">
                Join IssueTrack to submit and track support tickets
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
                    className="w-full rounded-lg border-2 border-slate-200 bg-white py-3 pl-10 pr-4 text-sm transition-all focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-opacity-20"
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
                    className="w-full rounded-lg border-2 border-slate-200 bg-white py-3 pl-10 pr-4 text-sm transition-all focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-opacity-20"
                    placeholder="Create a strong password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                </div>
                
                {/* Password Strength Indicator */}
                {password.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex h-1.5 gap-1 overflow-hidden rounded-full bg-slate-200">
                      {[1, 2, 3, 4].map((level) => (
                        <div
                          key={level}
                          className={`h-full flex-1 transition-all ${
                            level <= passwordStrength.strength
                              ? passwordStrength.color
                              : 'bg-transparent'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-slate-600">
                      Password strength:{' '}
                      <span
                        className={`font-semibold ${
                          passwordStrength.strength <= 1
                            ? 'text-red-600'
                            : passwordStrength.strength <= 2
                              ? 'text-yellow-600'
                              : passwordStrength.strength <= 3
                                ? 'text-blue-600'
                                : 'text-green-600'
                        }`}
                      >
                        {passwordStrength.label || 'None'}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500">
                      💡 Use at least 8 characters with uppercase and numbers
                    </p>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || !email || !password}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:from-emerald-500 hover:to-emerald-400 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:shadow-lg"
              >
                {isSubmitting ? (
                  <>
                    <span className="animate-spin">⏳</span>
                    <span>Creating account...</span>
                  </>
                ) : (
                  <>
                    <span>Create Account</span>
                    <span>✨</span>
                  </>
                )}
              </button>
            </form>

            {/* Footer */}
            <div className="mt-8 border-t border-slate-200 pt-6">
              <p className="text-center text-sm text-slate-600">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-slate-900 transition-colors hover:text-emerald-600 hover:underline"
                >
                  Sign in here
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <p className="mt-6 text-center text-xs text-slate-500">
          Your account will be created as a USER role
        </p>
      </div>
    </div>
  );
};


