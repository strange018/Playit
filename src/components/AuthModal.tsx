import React, { useState, useEffect } from 'react';
import {
  X,
  Mail,
  Lock,
  User as UserIcon,
  Phone,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Building2,
  Trophy
} from 'lucide-react';
import { User, UserRole } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
  initialMode?: 'signin' | 'signup';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  initialMode = 'signin',
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [role, setRole] = useState<UserRole>('PLAYER');

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  // Status & Errors
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<'google' | 'facebook' | null>(null);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setError('');
    setSuccessMessage('');
  }, [initialMode, isOpen]);

  // Handle postMessage from OAuth popup window
  useEffect(() => {
    const handleOAuthMessage = (event: MessageEvent) => {
      // Validate origin or check data type
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS' && event.data?.user) {
        setOauthLoading(null);
        setSuccessMessage(`Successfully signed in as ${event.data.user.name}!`);
        setTimeout(() => {
          onLoginSuccess(event.data.user);
          onClose();
        }, 800);
      }
    };

    window.addEventListener('message', handleOAuthMessage);
    return () => window.removeEventListener('message', handleOAuthMessage);
  }, [onLoginSuccess, onClose]);

  if (!isOpen) return null;

  // Google OAuth Handler
  const handleGoogleAuth = async () => {
    setError('');
    setOauthLoading('google');

    try {
      // 1. Fetch OAuth URL from API
      const res = await fetch('/api/auth/url?provider=google');
      if (res.ok) {
        const data = await res.json();
        const authWindow = window.open(
          data.url || '/api/auth/oauth-mock?provider=google',
          'google_oauth_popup',
          'width=500,height=650,left=200,top=100'
        );

        if (!authWindow) {
          // Fallback if popup blocked: perform direct API login
          performDirectOAuthLogin('google');
        }
      } else {
        performDirectOAuthLogin('google');
      }
    } catch (err) {
      console.warn('OAuth popup failed, falling back to direct login:', err);
      performDirectOAuthLogin('google');
    }
  };

  // Facebook OAuth Handler
  const handleFacebookAuth = async () => {
    setError('');
    setOauthLoading('facebook');

    try {
      const res = await fetch('/api/auth/url?provider=facebook');
      if (res.ok) {
        const data = await res.json();
        const authWindow = window.open(
          data.url || '/api/auth/oauth-mock?provider=facebook',
          'facebook_oauth_popup',
          'width=500,height=650,left=200,top=100'
        );

        if (!authWindow) {
          performDirectOAuthLogin('facebook');
        }
      } else {
        performDirectOAuthLogin('facebook');
      }
    } catch (err) {
      console.warn('OAuth popup failed, falling back to direct login:', err);
      performDirectOAuthLogin('facebook');
    }
  };

  // Direct OAuth Sign-In via API endpoint
  const performDirectOAuthLogin = async (provider: 'google' | 'facebook') => {
    try {
      const res = await fetch('/api/auth/oauth-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, role }),
      });

      const data = await res.json();
      setOauthLoading(null);

      if (data.success && data.user) {
        setSuccessMessage(`Signed in via ${provider === 'google' ? 'Google' : 'Facebook'} as ${data.user.name}!`);
        setTimeout(() => {
          onLoginSuccess(data.user);
          onClose();
        }, 800);
      } else {
        setError(data.error || 'OAuth Sign-in failed. Please try again.');
      }
    } catch (err) {
      setOauthLoading(null);
      setError('Connection error. Please try again.');
    }
  };

  // Standard Email Form Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = mode === 'signin' ? '/api/auth/login' : '/api/auth/register';
      const body = mode === 'signin'
        ? { email, password }
        : { name, email, phone, password, role };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      setLoading(false);

      if (data.success && data.user) {
        setSuccessMessage(mode === 'signin' ? `Welcome back, ${data.user.name}!` : `Account created! Welcome, ${data.user.name}`);
        setTimeout(() => {
          onLoginSuccess(data.user);
          onClose();
        }, 800);
      } else {
        setError(data.error || 'Authentication failed. Check your credentials.');
      }
    } catch (err) {
      setLoading(false);
      setError('Something went wrong. Please check your connection.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 relative animate-in zoom-in-95 duration-200">
        {/* Header / Banner */}
        <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-800 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/80 hover:text-white hover:bg-white/10 p-1.5 rounded-full transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center backdrop-blur-xs">
              <Trophy className="w-4 h-4 text-amber-300" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-200">
              KhelPatna Auth
            </span>
          </div>

          <h2 className="text-2xl font-black font-display tracking-tight">
            {mode === 'signin' ? 'Welcome Back!' : 'Join KhelPatna Today'}
          </h2>
          <p className="text-xs text-indigo-100/90 mt-1">
            {mode === 'signin'
              ? 'Book courts, join games & lock prices instantly in Patna.'
              : 'Create your account to unlock instant court booking & player matching.'}
          </p>
        </div>

        <div className="p-6 space-y-5">
          {/* Messages */}
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-xs flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span className="font-semibold">{successMessage}</span>
            </div>
          )}

          {/* OAUTH BUTTONS SECTION */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center">
              Fast Sign-In with Socials
            </p>

            <div className="grid grid-cols-1 gap-2.5">
              {/* GOOGLE SIGN IN BUTTON */}
              <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={!!oauthLoading}
                className="w-full bg-white hover:bg-slate-50 border border-slate-300 active:bg-slate-100 text-slate-800 font-bold text-xs sm:text-sm py-2.5 px-4 rounded-xl shadow-xs transition flex items-center justify-center gap-3 cursor-pointer group hover:border-slate-400 relative overflow-hidden"
              >
                {/* Google SVG Logo */}
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.39 7.35 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.24C.45 8.15 0 9.99 0 12s.45 3.85 1.24 5.42l4.04-3.15z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.35 0 3.26 2.61 1.24 6.58l4.04 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                  />
                </svg>
                <span>
                  {oauthLoading === 'google' ? 'Connecting to Google...' : 'Continue with Google'}
                </span>
              </button>

              {/* FACEBOOK SIGN IN BUTTON */}
              <button
                type="button"
                onClick={handleFacebookAuth}
                disabled={!!oauthLoading}
                className="w-full bg-[#1877F2] hover:bg-[#166fe5] text-white font-bold text-xs sm:text-sm py-2.5 px-4 rounded-xl shadow-xs transition flex items-center justify-center gap-3 cursor-pointer group active:scale-98"
              >
                {/* Facebook SVG Logo */}
                <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
                <span>
                  {oauthLoading === 'facebook' ? 'Connecting to Facebook...' : 'Continue with Facebook'}
                </span>
              </button>
            </div>
          </div>

          {/* DIVIDER */}
          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-200 w-full"></div>
            <span className="bg-white px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider relative z-10 shrink-0">
              Or with Email
            </span>
          </div>

          {/* STANDARD FORM */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'signup' && (
              <>
                {/* Role Toggle for Sign Up */}
                <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setRole('PLAYER')}
                    className={`py-1.5 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                      role === 'PLAYER'
                        ? 'bg-white text-indigo-600 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <UserIcon className="w-3.5 h-3.5" />
                    <span>Player</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('VENUE_OWNER')}
                    className={`py-1.5 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                      role === 'VENUE_OWNER'
                        ? 'bg-white text-indigo-600 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Venue Owner</span>
                  </button>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Full Name</label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Abhinav Kumar"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Phone Number</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-xs sm:text-sm shadow-md shadow-indigo-200 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{loading ? 'Processing...' : mode === 'signin' ? 'Sign In' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Toggle Sign In / Sign Up */}
          <div className="text-center pt-2 border-t border-slate-100">
            {mode === 'signin' ? (
              <p className="text-xs text-slate-600">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError('');
                  }}
                  className="font-bold text-indigo-600 hover:underline cursor-pointer"
                >
                  Sign Up Free
                </button>
              </p>
            ) : (
              <p className="text-xs text-slate-600">
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError('');
                  }}
                  className="font-bold text-indigo-600 hover:underline cursor-pointer"
                >
                  Sign In
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
