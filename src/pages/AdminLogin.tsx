import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Landmark, Shield, Eye, EyeOff } from 'lucide-react';

const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!username || !password) {
      setError('Please fill in all fields');
      return;
    }
    setLoading(true);

    try {
      const res = await fetch(`/api/admin?action=login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (data.success && data.token) {
        localStorage.setItem('zbank_admin_token', data.token);
        navigate('/admin-dashboard');
      } else {
        setError(data.error || 'Authentication failed');
      }
    } catch {
      setError('Connection error to backend');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-mesh flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-scale-in">
        {/* Header gradient bar */}
        <div className="h-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-[#635bff]" />

        <div className="p-8">
          {/* Logo Title */}
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center shadow-md">
              <Landmark size={16} className="text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900">zBANK Admin</span>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mt-6">
            Admin Portal
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Sign in to manage checking deposits and process withdrawal queues.
          </p>

          {/* Error Alert */}
          {error && (
            <div className="mt-4 bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl flex items-center gap-2 animate-slide-down">
              <Shield size={14} />
              {error}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Admin Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-[#635bff] transition-all bg-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Admin Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-10 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-[#635bff] transition-all bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gray-900 hover:bg-gray-800 text-white font-semibold rounded-xl py-3 text-sm cursor-pointer transition-all active:scale-[0.98] disabled:opacity-60 shadow-md"
            >
              {loading ? 'Authenticating...' : 'Sign In as Admin'}
            </button>
          </form>

          {/* Quick Demo Credentials */}
          <div className="mt-6 pt-4 border-t border-gray-100">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Default Admin Credentials</p>
            <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-xs text-gray-600 font-mono space-y-1">
              <div>Username: <span className="font-bold text-gray-900">admin</span></div>
              <div>Password: <span className="font-bold text-gray-900">admin123</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
