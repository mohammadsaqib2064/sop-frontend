import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { LogIn, AlertCircle, X, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { user, login, loading } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({ name: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const validateName = (value) => {
    return value.trim().length >= 2;
  };

  const validatePassword = (password) => {
    return password.length >= 6;
  };

  const clearFieldError = (field) => {
    setFieldErrors(prev => ({ ...prev, [field]: '' }));
    if (error) setError('');
  };

  async function handleSubmit(e) {
    e.preventDefault();
    e.stopPropagation(); // Prevent event bubbling
    setError('');
    setFieldErrors({ name: '', password: '' });

    // Validate name
    if (!name.trim()) {
      setFieldErrors(prev => ({ ...prev, name: 'Name is required' }));
      return false;
    }
    if (!validateName(name)) {
      setFieldErrors(prev => ({ ...prev, name: 'Name must be at least 2 characters' }));
      return false;
    }

    // Validate password
    if (!password) {
      setFieldErrors(prev => ({ ...prev, password: 'Password is required' }));
      return false;
    }
    if (!validatePassword(password)) {
      setFieldErrors(prev => ({ ...prev, password: 'Password must be at least 6 characters' }));
      return false;
    }
    
    try {
      const result = await login(name, password);
      
      if (result.ok) {
        navigate('/dashboard', { replace: true });
      } else {
        // Provide specific error messages based on the error type
        const errorLower = result.error?.toLowerCase() || '';
        
        if (errorLower.includes('network') || errorLower.includes('server')) {
          setError('Unable to connect to the server. Please check your internet connection and try again.');
        } else if (errorLower === 'invalid name or password' || errorLower.includes('invalid')) {
          setError('Invalid name or password. Please check your credentials and try again.');
        } else if (errorLower.includes('name not found') || errorLower.includes('no account') || errorLower.includes('user not found')) {
          setError('No account found with this name. Please check your name or contact your administrator.');
        } else if (errorLower.includes('incorrect password') || errorLower.includes('wrong password')) {
          setError('Incorrect password. Please try again or contact your administrator if you\'ve forgotten your password.');
        } else {
          setError(result.error || 'Login failed. Please check your credentials and try again.');
        }
      }
    } catch (error) {
      setError('An unexpected error occurred. Please try again.');
    }
    
    return false;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1e3a5f] via-[#1a3454] to-[#152a45] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-card p-8 sm:p-10">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="h-16 w-16 rounded-xl bg-primary text-white grid place-items-center text-2xl font-bold mb-4 shadow-lg">
              B
            </div>
            <h1 className="text-xl font-semibold text-primary">SOP Management</h1>
            <p className="text-sm text-gray-500 mt-1">Log in to continue</p>
          </div>

          <div className="space-y-5">
            {error ? (
              <div
                className="rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm px-4 py-3 flex items-start gap-3"
                role="alert"
              >
                <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium">Authentication Error</p>
                  <p className="mt-1 text-red-700">{error}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setError('')}
                  className="text-red-500 hover:text-red-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : null}

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                Name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearFieldError('name');
                }}
                className={`w-full px-4 py-3 rounded-lg border transition-all ${
                  fieldErrors.name
                    ? 'border-red-300 focus:ring-2 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent'
                }`}
                placeholder="e.g. Admin User"
                required
              />
              {fieldErrors.name && (
                <p className="mt-1.5 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {fieldErrors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldError('password');
                  }}
                  className={`w-full px-4 py-3 pr-12 rounded-lg border transition-all ${
                    fieldErrors.password
                      ? 'border-red-300 focus:ring-2 focus:ring-red-500 focus:border-red-500'
                      : 'border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent'
                  }`}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1.5 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-primary text-white py-3 px-4 rounded-lg font-medium hover:bg-[#162d4a] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              <LogIn className="h-4 w-4" />
              {loading ? 'Logging in...' : 'Log in'}
            </button>
          </div>
        </div>
        <p className="text-center text-white/70 text-xs mt-6">
          &copy; {new Date().getFullYear()} SOP Management
        </p>
      </div>
    </div>
  );
}
