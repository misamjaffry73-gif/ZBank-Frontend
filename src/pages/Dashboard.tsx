import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import {
  Landmark, LogOut, ArrowUpRight, ArrowDownLeft, ArrowLeftRight,
  Clock, TrendingUp, Wallet, RefreshCw,
  DollarSign, Activity, User, CircleDot
} from 'lucide-react';

interface Transaction {
  _id: string;
  type: 'deposit' | 'withdrawal' | 'transfer_in' | 'transfer_out';
  amount: number;
  balanceAfter: number;
  description?: string;
  fromAccount?: string;
  toAccount?: string;
  createdAt: string;
}

// ─── Transaction Modal ──────────────────────────────────────
const TransactionModal: React.FC<{
  type: 'deposit' | 'withdraw' | 'transfer';
  onClose: () => void;
  onSuccess: () => void;
  token: string;
}> = ({ type, onClose, onSuccess, token }) => {
  const [amount, setAmount] = useState('');
  const [toAccount, setToAccount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const iconMap = {
    deposit: <ArrowDownLeft size={20} className="text-emerald-500" />,
    withdraw: <ArrowUpRight size={20} className="text-orange-500" />,
    transfer: <ArrowLeftRight size={20} className="text-[#635bff]" />,
  };

  const titles = { deposit: 'Make a Deposit', withdraw: 'Withdraw Funds', transfer: 'Transfer Money' };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) { setError('Enter a valid amount'); return; }
    setLoading(true);

    try {
      let action = type === 'transfer' ? 'transfer' : type;
      if (type === 'withdraw') action = 'withdraw-request';
      if (type === 'deposit') action = 'deposit-request';

      const body: Record<string, unknown> = { amount: amt };
      if (type === 'transfer') body.targetAccno = toAccount;

      const res = await fetch(`/api/transactions?action=${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(true);
        setTimeout(() => { onSuccess(); onClose(); }, 1200);
      } else { setError(data.error || 'Transaction failed'); }
    } catch { setError('Connection error'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-scale-in" onClick={(e) => e.stopPropagation()}>
        <div className={`h-1 bg-gradient-to-r ${type === 'deposit' ? 'from-emerald-400 to-teal-400' : type === 'withdraw' ? 'from-orange-400 to-amber-400' : 'from-[#635bff] to-[#80e9ff]'}`} />
        <div className="p-7">
          <div className="flex items-center gap-3 mb-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${type === 'deposit' ? 'bg-emerald-50' : type === 'withdraw' ? 'bg-orange-50' : 'bg-[#635bff]/8'}`}>
              {iconMap[type]}
            </div>
            <h3 className="text-lg font-bold text-gray-900">{titles[type]}</h3>
          </div>

          {success ? (
            <div className="text-center py-6 animate-scale-in">
              <div className="w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-3">
                <Activity size={24} className="text-emerald-500" />
              </div>
              <div className="text-lg font-bold text-gray-900">
                {type === 'transfer' ? 'Success!' : 'Request Sent!'}
              </div>
              <div className="text-sm text-gray-500 mt-1">
                {type === 'transfer' ? 'Transaction completed.' : 'Pending admin approval.'}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-2.5 rounded-xl animate-slide-down">
                  {error}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Amount ($)</label>
                <div className="relative">
                  <DollarSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    min="0.01"
                    step="0.01"
                    className="w-full border border-gray-200 rounded-xl pl-9 pr-4 py-3 text-sm text-gray-900 outline-none focus:border-[#635bff] transition-all"
                    autoFocus
                  />
                </div>
              </div>
              {type === 'transfer' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Recipient account</label>
                  <input
                    type="text"
                    value={toAccount}
                    onChange={(e) => setToAccount(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="10-digit account number"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 outline-none focus:border-[#635bff] transition-all font-mono"
                  />
                </div>
              )}
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={onClose} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl py-3 text-sm cursor-pointer transition-all">
                  Cancel
                </button>
                <button type="submit" disabled={loading}
                  className={`flex-1 font-semibold rounded-xl py-3 text-sm cursor-pointer transition-all active:scale-[0.98] disabled:opacity-60 text-white shadow-md
                    ${type === 'deposit' ? 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/20' :
                      type === 'withdraw' ? 'bg-orange-500 hover:bg-orange-600 shadow-orange-500/20' :
                      'bg-[#635bff] hover:bg-[#5851db] shadow-[#635bff]/20'}`}
                >
                  {loading ? 'Processing...' : 'Confirm'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Dashboard ──────────────────────────────────────────────
const Dashboard: React.FC = () => {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();
  const [txModal, setTxModal] = useState<'deposit' | 'withdraw' | 'transfer' | null>(null);
  const [balance, setBalance] = useState(user?.balance || 0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [withdrawRequests, setWithdrawRequests] = useState<any[]>([]);
  const [depositRequests, setDepositRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    if (!token) return;
    try {
      const [balRes, txRes, wdRes, dpRes] = await Promise.all([
        fetch(`/api/transactions?action=balance`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`/api/transactions?action=history`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`/api/transactions?action=withdraw-requests`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`/api/transactions?action=deposit-requests`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      const balData = await balRes.json();
      const txData = await txRes.json();
      const wdData = await wdRes.json();
      const dpData = await dpRes.json();

      if (balData.success) setBalance(balData.balance);
      if (wdData.success) setWithdrawRequests(wdData.requests || []);
      if (dpData.success) setDepositRequests(dpData.requests || []);

      if (txData.success) {
        const mapped = (txData.transactions || []).map((t: any, idx: number) => {
          let mappedType: 'deposit' | 'withdrawal' | 'transfer_in' | 'transfer_out' = 'deposit';
          if (t.type === 'withdrawal' || t.type === 'withdraw') mappedType = 'withdrawal';
          else if (t.type === 'transfer') {
            mappedType = t.isSender ? 'transfer_out' : 'transfer_in';
          }
          return {
            _id: t._id || String(idx),
            type: mappedType,
            amount: t.amount,
            balanceAfter: t.balance,
            description: t.type === 'transfer' 
              ? (t.isSender ? `To Account: ${t.targetAccno}` : `From Account: ${t.targetAccno}`) 
              : undefined,
            fromAccount: !t.isSender ? t.targetAccno : undefined,
            toAccount: t.isSender ? t.targetAccno : undefined,
            createdAt: t.createdAt
          };
        });
        setTransactions(mapped);
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); setRefreshing(false); }
  }, [token]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const refresh = () => { setRefreshing(true); fetchData(); };

  const handleLogout = () => { logout(); navigate('/'); };

  const txIcon = (type: string) => {
    switch (type) {
      case 'deposit': return <ArrowDownLeft size={16} className="text-emerald-500" />;
      case 'withdrawal': return <ArrowUpRight size={16} className="text-orange-500" />;
      case 'transfer_out': return <ArrowUpRight size={16} className="text-rose-500" />;
      case 'transfer_in': return <ArrowDownLeft size={16} className="text-blue-500" />;
      default: return <CircleDot size={16} className="text-gray-400" />;
    }
  };

  const txColor = (type: string) => {
    switch (type) {
      case 'deposit': case 'transfer_in': return 'text-emerald-600';
      case 'withdrawal': case 'transfer_out': return 'text-red-500';
      default: return 'text-gray-600';
    }
  };

  const txSign = (type: string) => {
    switch (type) {
      case 'deposit': case 'transfer_in': return '+';
      case 'withdrawal': case 'transfer_out': return '-';
      default: return '';
    }
  };

  const txBg = (type: string) => {
    switch (type) {
      case 'deposit': return 'bg-emerald-50';
      case 'withdrawal': return 'bg-orange-50';
      case 'transfer_out': return 'bg-rose-50';
      case 'transfer_in': return 'bg-blue-50';
      default: return 'bg-gray-50';
    }
  };

  const formatDate = (d: string) => {
    const date = new Date(d);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-[#f6f8fa]">
      {/* ── Top Nav ── */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#635bff] flex items-center justify-center shadow-sm shadow-[#635bff]/20">
              <Landmark size={14} className="text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900 tracking-tight">zBANK</span>
            <span className="text-xs bg-emerald-50 text-emerald-600 font-medium px-2 py-0.5 rounded-md border border-emerald-100 ml-1">Live</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <User size={14} />
              <span className="font-medium text-gray-700">{user?.holder}</span>
              <span className="text-gray-300">·</span>
              <span className="font-mono text-xs text-gray-400">{user?.accno}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-red-500 cursor-pointer transition-colors px-3 py-2 rounded-lg hover:bg-red-50"
            >
              <LogOut size={14} />
              Sign out
            </button>
          </div>
        </div>
      </nav>

      {/* ── Dashboard Content ── */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Greeting */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-2xl font-bold text-gray-900">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user?.holder?.split(' ')[0] || 'there'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">Here's your financial overview.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ── Left Column ── */}
          <div className="lg:col-span-2 space-y-6">
            {/* Balance Card */}
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-fade-in-up shadow-sm">
              <div className="p-7">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Wallet size={16} />
                    <span className="font-medium">Available Balance</span>
                  </div>
                  <button onClick={refresh} className={`flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 cursor-pointer transition-all px-2.5 py-1.5 rounded-lg hover:bg-gray-50 ${refreshing ? 'animate-spin' : ''}`}>
                    <RefreshCw size={12} />
                    {!refreshing && 'Refresh'}
                  </button>
                </div>
                <div className="flex items-end gap-3">
                  <span className="text-4xl font-extrabold text-gray-900 tracking-tight">
                    ${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-sm text-emerald-500 font-medium pb-1.5 flex items-center gap-1">
                    <TrendingUp size={14} />
                    Active
                  </span>
                </div>
              </div>
              {/* Quick Actions */}
              <div className="border-t border-gray-100 px-7 py-4 bg-gray-50/50">
                <div className="flex gap-3">
                  <button onClick={() => setTxModal('deposit')}
                    className="flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-medium text-sm px-5 py-2.5 rounded-xl cursor-pointer transition-all border border-emerald-100">
                    <ArrowDownLeft size={15} /> Deposit
                  </button>
                  <button onClick={() => setTxModal('withdraw')}
                    className="flex items-center gap-2 bg-orange-50 hover:bg-orange-100 text-orange-700 font-medium text-sm px-5 py-2.5 rounded-xl cursor-pointer transition-all border border-orange-100">
                    <ArrowUpRight size={15} /> Withdraw
                  </button>
                  <button onClick={() => setTxModal('transfer')}
                    className="flex items-center gap-2 bg-[#635bff]/8 hover:bg-[#635bff]/15 text-[#635bff] font-medium text-sm px-5 py-2.5 rounded-xl cursor-pointer transition-all border border-[#635bff]/15">
                    <ArrowLeftRight size={15} /> Transfer
                  </button>
                </div>
              </div>
            </div>

            {/* Pending Deposit Requests */}
            {depositRequests.filter(r => r.status === 'pending').length > 0 && (
              <div className="bg-white rounded-2xl border border-emerald-100 overflow-hidden animate-fade-in-up shadow-sm mb-6">
                <div className="p-6 pb-2 flex items-center justify-between bg-emerald-50/20">
                  <div className="flex items-center gap-2">
                    <Clock size={16} className="text-emerald-500 animate-pulse-soft" />
                    <h2 className="text-sm font-bold text-gray-900">Pending Deposits</h2>
                  </div>
                  <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                    Awaiting Cash Deposit Approval
                  </span>
                </div>
                <div className="p-4 space-y-2">
                  {depositRequests.filter(r => r.status === 'pending').map((r) => (
                    <div key={r._id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100">
                      <div>
                        <div className="text-xs font-bold text-gray-800">
                          Deposit Request
                        </div>
                        <div className="text-[10px] text-gray-400 mt-0.5">
                          Requested on {new Date(r.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-emerald-600">
                          +${r.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </div>
                        <div className="text-[10px] text-gray-400 mt-0.5">Pending approval</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Pending Withdrawal Requests */}
            {withdrawRequests.filter(r => r.status === 'pending').length > 0 && (
              <div className="bg-white rounded-2xl border border-amber-100 overflow-hidden animate-fade-in-up shadow-sm mb-6">
                <div className="p-6 pb-2 flex items-center justify-between bg-amber-50/20">
                  <div className="flex items-center gap-2">
                    <Clock size={16} className="text-amber-500 animate-pulse-soft" />
                    <h2 className="text-sm font-bold text-gray-900">Pending Withdrawals</h2>
                  </div>
                  <span className="text-[10px] text-amber-700 font-semibold bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-full">
                    Awaiting Cash Dispatch
                  </span>
                </div>
                <div className="p-4 space-y-2">
                  {withdrawRequests.filter(r => r.status === 'pending').map((r) => (
                    <div key={r._id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100">
                      <div>
                        <div className="text-xs font-bold text-gray-800">
                          Withdrawal Request
                        </div>
                        <div className="text-[10px] text-gray-400 mt-0.5">
                          Requested on {new Date(r.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-amber-600">
                          -${r.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </div>
                        <div className="text-[10px] text-gray-400 mt-0.5">Pending approval</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Transactions */}
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-fade-in-up delay-200 shadow-sm">
              <div className="p-7 pb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-gray-400" />
                  <h2 className="text-base font-bold text-gray-900">Recent Transactions</h2>
                </div>
                <span className="text-xs text-gray-400 font-medium">{transactions.length} total</span>
              </div>

              {loading ? (
                <div className="px-7 pb-7 space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-14 bg-gray-50 rounded-xl animate-pulse-soft" />
                  ))}
                </div>
              ) : transactions.length === 0 ? (
                <div className="px-7 pb-7 text-center py-12">
                  <Activity size={32} className="text-gray-300 mx-auto mb-3" />
                  <div className="text-sm text-gray-400 font-medium">No transactions yet</div>
                  <div className="text-xs text-gray-400 mt-1">Make your first deposit to get started.</div>
                </div>
              ) : (
                <div className="px-4 pb-4">
                  {transactions.slice(0, 10).map((tx, i) => (
                    <div key={tx._id || i} className="flex items-center gap-4 px-3 py-3.5 rounded-xl hover:bg-gray-50 transition-colors group">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${txBg(tx.type)}`}>
                        {txIcon(tx.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-900 capitalize">
                          {tx.type.replace('_', ' ')}
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5 truncate">
                          {tx.description || (tx.toAccount ? `→ ${tx.toAccount}` : tx.fromAccount ? `← ${tx.fromAccount}` : 'Standard transaction')}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-sm font-semibold ${txColor(tx.type)}`}>
                          {txSign(tx.type)}${tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5">{formatDate(tx.createdAt)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── Right Column ── */}
          <div className="space-y-6">
            {/* Account Info Card */}
            <div className="bg-white rounded-2xl border border-gray-100 p-7 animate-fade-in-up delay-100 shadow-sm">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-5">Account Details</h3>
              <div className="space-y-4">
                <div>
                  <div className="text-xs text-gray-400 font-medium mb-1">Account Holder</div>
                  <div className="text-sm font-semibold text-gray-900">{user?.holder}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-400 font-medium mb-1">Account Number</div>
                  <div className="text-sm font-mono font-semibold text-gray-900">{user?.accno}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-400 font-medium mb-1">Account Type</div>
                  <div className="text-sm font-semibold text-gray-900">Checking</div>
                </div>
                <div>
                  <div className="text-xs text-gray-400 font-medium mb-1">Status</div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="text-sm font-semibold text-emerald-600">Active</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-2xl border border-gray-100 p-7 animate-fade-in-up delay-200 shadow-sm">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-5">Quick Stats</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center"><ArrowDownLeft size={13} className="text-emerald-500" /></div>
                    Deposits
                  </div>
                  <span className="text-sm font-bold text-gray-900">{transactions.filter(t => t.type === 'deposit').length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <div className="w-7 h-7 rounded-lg bg-orange-50 flex items-center justify-center"><ArrowUpRight size={13} className="text-orange-500" /></div>
                    Withdrawals
                  </div>
                  <span className="text-sm font-bold text-gray-900">{transactions.filter(t => t.type === 'withdrawal').length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center"><ArrowLeftRight size={13} className="text-blue-500" /></div>
                    Transfers
                  </div>
                  <span className="text-sm font-bold text-gray-900">{transactions.filter(t => t.type.startsWith('transfer')).length}</span>
                </div>
              </div>
            </div>

            {/* System Info */}
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-7 text-white animate-fade-in-up delay-300 shadow-sm">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">System Info</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Platform</span>
                  <span className="font-medium">Vercel Serverless</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Database</span>
                  <span className="font-medium">MongoDB Atlas</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Legacy Source</span>
                  <span className="font-medium">COBOL/CICS</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Auth</span>
                  <span className="font-medium">JWT + PIN</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction Modal */}
      {txModal && (
        <TransactionModal
          type={txModal}
          onClose={() => setTxModal(null)}
          onSuccess={refresh}
          token={token!}
        />
      )}
    </div>
  );
};

export default Dashboard;
