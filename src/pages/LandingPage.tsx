import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import {
  Landmark, Shield, ArrowRight, Zap, Globe, Lock,
  CreditCard, BarChart3, ChevronRight, X, Eye, EyeOff
} from 'lucide-react';

// ─── Auth Modal ─────────────────────────────────────────────
const AuthModal: React.FC<{
  mode: 'login' | 'register';
  onClose: () => void;
  onSwitch: () => void;
}> = ({ mode, onClose, onSwitch }) => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showPin, setShowPin] = useState(false);

  // Login fields
  const [accno, setAccno] = useState('');
  const [pin, setPin] = useState('');

  // Register fields
  const [regForm, setRegForm] = useState({
    username: '', password: '', name: '', email: '', accno: '', pin: ''
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/auth?action=login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accno, pin: parseInt(pin) })
      });
      const data = await res.json();
      if (data.success) {
        login(data.token, { accno: data.accno, holder: data.holder, balance: data.balance });
        navigate('/dashboard');
      } else {
        setError(data.error || 'Authentication failed');
      }
    } catch { setError('Connection error'); }
    finally { setLoading(false); }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/auth?action=register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...regForm, pin: parseInt(regForm.pin) })
      });
      const data = await res.json();
      if (data.success) {
        setSuccess('Account created! Switching to sign in...');
        setTimeout(() => { setSuccess(null); onSwitch(); }, 1500);
      } else { setError(data.error); }
    } catch { setError('Connection error'); }
    finally { setLoading(false); }
  };

  const autofill = (a: string, p: string) => { setAccno(a); setPin(p); setError(null); };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header gradient bar */}
        <div className="h-1.5 bg-gradient-to-r from-[#635bff] via-[#80e9ff] to-[#00d4aa]" />

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        <div className="p-8">
          {/* Title */}
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-8 h-8 rounded-lg bg-[#635bff] flex items-center justify-center">
              <Landmark size={16} className="text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900">zBANK</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mt-4">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {mode === 'login' ? 'Sign in to your banking dashboard' : 'Open a new account in seconds'}
          </p>

          {/* Error / Success */}
          {error && (
            <div className="mt-4 bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl flex items-center gap-2 animate-slide-down">
              <Shield size={14} />
              {error}
            </div>
          )}
          {success && (
            <div className="mt-4 bg-emerald-50 border border-emerald-100 text-emerald-600 text-sm px-4 py-3 rounded-xl animate-slide-down">
              {success}
            </div>
          )}

          {/* Login Form */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Account number</label>
                <input
                  type="text"
                  value={accno}
                  onChange={(e) => setAccno(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="10-digit account number"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-[#635bff] transition-all bg-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">PIN</label>
                <div className="relative">
                  <input
                    type={showPin ? 'text' : 'password'}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="4-digit PIN"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-10 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-[#635bff] transition-all bg-white tracking-widest"
                  />
                  <button type="button" onClick={() => setShowPin(!showPin)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer">
                    {showPin ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#635bff] hover:bg-[#5851db] text-white font-semibold rounded-xl py-3 text-sm cursor-pointer transition-all active:scale-[0.98] disabled:opacity-60 shadow-md shadow-[#635bff]/20"
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </button>

              {/* Demo accounts */}
              <div className="pt-4 border-t border-gray-100">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Quick demo access</p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { name: 'Alice', acc: '1000000001', pin: '1234' },
                    { name: 'Bob', acc: '1000000002', pin: '5678' },
                    { name: 'Carol', acc: '1000000003', pin: '1111' }
                  ].map((d) => (
                    <button
                      key={d.acc}
                      type="button"
                      onClick={() => autofill(d.acc, d.pin)}
                      className="text-xs bg-gray-50 hover:bg-gray-100 border border-gray-100 text-gray-600 py-2 px-3 rounded-lg cursor-pointer transition-colors font-medium"
                    >
                      {d.name}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          )}

          {/* Register Form */}
          {mode === 'register' && (
            <form onSubmit={handleRegister} className="mt-6 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Full name</label>
                  <input type="text" value={regForm.name} onChange={(e) => setRegForm({...regForm, name: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#635bff] transition-all" placeholder="Jane Doe" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
                  <input type="email" value={regForm.email} onChange={(e) => setRegForm({...regForm, email: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#635bff] transition-all" placeholder="jane@email.com" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Username</label>
                  <input type="text" value={regForm.username} onChange={(e) => setRegForm({...regForm, username: e.target.value.toLowerCase()})}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#635bff] transition-all" placeholder="janedoe" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Password</label>
                  <input type="password" value={regForm.password} onChange={(e) => setRegForm({...regForm, password: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#635bff] transition-all" placeholder="••••••••" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Account # (10 digits)</label>
                  <input type="text" value={regForm.accno} onChange={(e) => setRegForm({...regForm, accno: e.target.value.replace(/\D/g,'').slice(0,10)})}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#635bff] transition-all font-mono" placeholder="1234567890" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">PIN (4 digits)</label>
                  <input type="password" value={regForm.pin} onChange={(e) => setRegForm({...regForm, pin: e.target.value.replace(/\D/g,'').slice(0,4)})}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#635bff] transition-all tracking-widest text-center" placeholder="••••" />
                </div>
              </div>
              <button type="submit" disabled={loading}
                className="w-full bg-[#635bff] hover:bg-[#5851db] text-white font-semibold rounded-xl py-3 text-sm cursor-pointer transition-all active:scale-[0.98] disabled:opacity-60 shadow-md shadow-[#635bff]/20 mt-2"
              >
                {loading ? 'Creating account...' : 'Create account'}
              </button>
            </form>
          )}

          {/* Toggle */}
          <p className="text-center text-sm text-gray-500 mt-6">
            {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button onClick={onSwitch} className="text-[#635bff] font-semibold hover:underline cursor-pointer">
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

// ─── Landing Page ───────────────────────────────────────────
const LandingPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [modal, setModal] = useState<'login' | 'register' | null>(null);

  if (isAuthenticated) {
    navigate('/dashboard');
    return null;
  }

  const features = [
    { icon: <Shield size={22} />, title: 'Bank-Grade Security', desc: 'PIN-based authentication with encrypted storage and JWT session tokens.' },
    { icon: <Zap size={22} />, title: 'Instant Transactions', desc: 'Real-time deposits, withdrawals, and transfers with atomic database operations.' },
    { icon: <Globe size={22} />, title: 'Cloud-Native', desc: 'Built on MongoDB Atlas for high availability and global low-latency access.' },
    { icon: <BarChart3 size={22} />, title: 'Full Audit Trail', desc: 'Every transaction is logged with timestamps, amounts, and balance snapshots.' },
    { icon: <CreditCard size={22} />, title: 'Multi-Account', desc: 'Support for multiple accounts with peer-to-peer transfers between customers.' },
    { icon: <Lock size={22} />, title: 'Overdraft Protection', desc: 'Built-in balance validation prevents accounts from going negative.' },
  ];

  return (
    <div className="min-h-screen gradient-mesh">
      {/* ── Navigation ── */}
      <nav className="sticky top-0 z-40 glass border-b border-gray-200/60">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#635bff] flex items-center justify-center shadow-md shadow-[#635bff]/20">
              <Landmark size={16} className="text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900 tracking-tight">zBANK</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setModal('login')} className="text-sm font-medium text-gray-600 hover:text-gray-900 px-4 py-2 cursor-pointer transition-colors">
              Sign in
            </button>
            <button onClick={() => setModal('register')} className="text-sm font-semibold bg-[#635bff] hover:bg-[#5851db] text-white px-5 py-2.5 rounded-xl cursor-pointer transition-all active:scale-[0.98] shadow-md shadow-[#635bff]/20">
              Get started
            </button>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-24">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white border border-gray-200 rounded-full px-4 py-1.5 text-xs font-semibold text-gray-600 mb-6 shadow-sm animate-fade-in">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-soft" />
            Active digital checking accounts
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-gray-900 tracking-tight leading-[1.1] animate-fade-in-up">
            Financial infrastructure for the{' '}
            <span className="bg-gradient-to-r from-[#635bff] via-[#00d4aa] to-[#80e9ff] bg-clip-text text-transparent animate-gradient">
              modern era
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-gray-500 mt-6 max-w-2xl mx-auto leading-relaxed animate-fade-in-up delay-200">
            zBANK brings your personal finances into the cloud. Enjoy lightning-fast transactions, 
            cutting-edge security, and seamless transfers in a modern web interface.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10 animate-fade-in-up delay-300">
            <button
              onClick={() => setModal('register')}
              className="group flex items-center gap-2 bg-[#635bff] hover:bg-[#5851db] text-white font-semibold px-8 py-4 rounded-xl text-base cursor-pointer transition-all active:scale-[0.98] shadow-lg shadow-[#635bff]/25"
            >
              Start banking now
              <ArrowRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
            </button>
            <button
              onClick={() => setModal('login')}
              className="flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-700 font-semibold px-8 py-4 rounded-xl text-base cursor-pointer transition-all border border-gray-200 shadow-sm"
            >
              Sign in to dashboard
            </button>
          </div>
        </div>

        {/* Floating stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto mt-20 animate-fade-in-up delay-400">
          {[
            { val: '99.9%', label: 'Uptime SLA' },
            { val: '<50ms', label: 'Avg latency' },
            { val: 'AES-256', label: 'Encryption' },
            { val: 'Active', label: 'Live environment' },
          ].map((s) => (
            <div key={s.label} className="bg-white border border-gray-100 rounded-2xl p-5 text-center shadow-sm">
              <div className="text-2xl font-extrabold text-gray-900">{s.val}</div>
              <div className="text-xs text-gray-500 mt-1 font-medium">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features Grid ── */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
            Everything you need in a banking platform
          </h2>
          <p className="text-gray-500 mt-3 max-w-xl mx-auto">
            Built from the ground up with security, performance, and reliability at its core.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <div key={i} className="stripe-card bg-white border border-gray-100 rounded-2xl p-7 cursor-default">
              <div className="w-11 h-11 rounded-xl bg-[#635bff]/8 text-[#635bff] flex items-center justify-center mb-4">
                {f.icon}
              </div>
              <h3 className="text-base font-bold text-gray-900">{f.title}</h3>
              <p className="text-sm text-gray-500 mt-2 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Online Banking Features Section ── */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="bg-gray-900 rounded-3xl p-10 sm:p-14 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-[#635bff]/20 rounded-full blur-[100px]" />
          <div className="absolute bottom-0 left-0 w-56 h-56 bg-emerald-400/10 rounded-full blur-[80px]" />
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div>
              <div className="text-xs font-bold text-[#80e9ff] uppercase tracking-widest mb-3">Live Digital Dashboard</div>
              <h2 className="text-3xl font-extrabold leading-tight">
                Manage your money effortlessly in real-time
              </h2>
              <p className="text-gray-400 mt-4 leading-relaxed">
                Monitor checking balances, send peer-to-peer transfers, and execute instant withdrawals. 
                zBANK gives you the visual tools to run your financial life securely, from any device.
              </p>
              <button
                onClick={() => setModal('register')}
                className="mt-6 inline-flex items-center gap-2 bg-white text-gray-900 font-semibold px-6 py-3 rounded-xl text-sm cursor-pointer hover:bg-gray-100 transition-all"
              >
                Open a free account <ChevronRight size={16} />
              </button>
            </div>
            {/* Visual Dashboard Card Mockup */}
            <div className="bg-white text-gray-900 rounded-2xl p-6 shadow-xl border border-gray-100 flex flex-col gap-4 max-w-sm mx-auto w-full">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-[#635bff] flex items-center justify-center">
                    <Landmark size={12} className="text-white" />
                  </div>
                  <span className="text-xs font-bold text-gray-800">zBANK Checking</span>
                </div>
                <span className="text-[10px] bg-emerald-50 text-emerald-600 font-medium px-2 py-0.5 rounded border border-emerald-100">Active</span>
              </div>
              <div>
                <span className="text-xs text-gray-400 font-medium">Available Balance</span>
                <div className="text-2xl font-extrabold text-gray-900 mt-0.5">$15,200.00</div>
              </div>
              <div className="flex gap-2 text-xs font-medium">
                <div className="flex-1 bg-emerald-50 text-emerald-700 py-1.5 px-3 rounded-lg text-center border border-emerald-100">Deposit</div>
                <div className="flex-1 bg-orange-50 text-orange-700 py-1.5 px-3 rounded-lg text-center border border-orange-100">Withdraw</div>
                <div className="flex-1 bg-blue-50 text-blue-700 py-1.5 px-3 rounded-lg text-center border border-blue-100">Transfer</div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-rose-50 flex items-center justify-center text-rose-500 font-bold">→</div>
                  <div>
                    <div className="font-semibold text-gray-800">Bob Smith</div>
                    <div className="text-[10px] text-gray-400">Transfer sent</div>
                  </div>
                </div>
                <span className="font-bold text-red-500">-$100.00</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-gray-200 py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Landmark size={16} className="text-[#635bff]" />
            <span className="text-sm font-bold text-gray-400">zBANK</span>
            <span className="text-xs text-gray-400">· Next-Gen Digital Banking</span>
          </div>
          <div className="flex items-center gap-6 text-xs text-gray-400">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Security SLA</span>
          </div>
        </div>
      </footer>

      {/* ── Auth Modal ── */}
      {modal && (
        <AuthModal
          mode={modal}
          onClose={() => setModal(null)}
          onSwitch={() => setModal(modal === 'login' ? 'register' : 'login')}
        />
      )}
    </div>
  );
};

export default LandingPage;
