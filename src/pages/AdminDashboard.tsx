import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Landmark, LogOut, Clock, RefreshCw,
  XCircle, Search, ArrowDownLeft, ArrowUpRight
} from 'lucide-react';

interface RequestItem {
  _id: string;
  accno: string;
  holder: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('zbank_admin_token');

  // Tabs: 'deposits' | 'withdrawals'
  const [activeTab, setActiveTab] = useState<'deposits' | 'withdrawals'>('deposits');

  // Requests Queue States
  const [withdrawRequests, setWithdrawRequests] = useState<RequestItem[]>([]);
  const [depositRequests, setDepositRequests] = useState<RequestItem[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterAccno, setFilterAccno] = useState('');

  const fetchRequests = useCallback(async () => {
    if (!token) return;
    try {
      const [wdRes, dpRes] = await Promise.all([
        fetch(`/api/admin?action=withdraw-requests`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`/api/admin?action=deposit-requests`, { headers: { Authorization: `Bearer ${token}` } })
      ]);
      const wdData = await wdRes.json();
      const dpData = await dpRes.json();

      if (wdData.success) setWithdrawRequests(wdData.requests || []);
      if (dpData.success) setDepositRequests(dpData.requests || []);
    } catch (err) {
      console.error(err);
    } finally {
      setListLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleLogout = () => {
    localStorage.removeItem('zbank_admin_token');
    navigate('/admin-login');
  };

  const handleProcessRequest = async (id: string, type: 'deposit' | 'withdraw', action: 'approve' | 'reject') => {
    try {
      const actionParam = type === 'deposit'
        ? (action === 'approve' ? 'approve-deposit' : 'reject-deposit')
        : (action === 'approve' ? 'approve-withdraw' : 'reject-withdraw');
      
      const res = await fetch(`/api/admin?action=${actionParam}&id=${id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        fetchRequests();
      } else {
        alert(data.error || `Failed to ${action} request`);
      }
    } catch (err) {
      console.error(err);
      alert('Connection error');
    }
  };

  const refreshList = () => {
    setRefreshing(true);
    fetchRequests();
  };

  const currentRequestsList = activeTab === 'deposits' ? depositRequests : withdrawRequests;

  const filteredRequests = currentRequestsList.filter(r =>
    r.accno.includes(filterAccno) || r.holder.toLowerCase().includes(filterAccno.toLowerCase())
  );

  const pendingDepositsCount = depositRequests.filter(r => r.status === 'pending').length;
  const pendingWithdrawalsCount = withdrawRequests.filter(r => r.status === 'pending').length;

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-[#f6f8fa]">
      {/* Navbar */}
      <nav className="bg-gray-900 border-b border-gray-800 text-white">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#635bff] flex items-center justify-center shadow-md">
              <Landmark size={14} className="text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight">zBANK Admin Portal</span>
            <span className="text-[10px] bg-amber-500/10 text-amber-400 font-semibold px-2.5 py-0.5 rounded-full border border-amber-500/20">Operations</span>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-white cursor-pointer transition-colors px-3 py-2 rounded-lg hover:bg-gray-800"
          >
            <LogOut size={14} />
            Sign out
          </button>
        </div>
      </nav>

      {/* Main Body */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Statistics Bar */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Awaiting Deposits</span>
              <div className="text-2xl font-extrabold text-gray-900 mt-1">{pendingDepositsCount}</div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
              <ArrowDownLeft size={20} />
            </div>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Awaiting Withdrawals</span>
              <div className="text-2xl font-extrabold text-gray-900 mt-1">{pendingWithdrawalsCount}</div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center">
              <ArrowUpRight size={20} />
            </div>
          </div>
        </div>

        {/* Tab Selection Row */}
        <div className="flex border-b border-gray-200 mb-6 gap-6">
          <button
            onClick={() => setActiveTab('deposits')}
            className={`pb-4 text-sm font-semibold border-b-2 px-1 cursor-pointer transition-all relative flex items-center gap-2 ${
              activeTab === 'deposits'
                ? 'border-[#635bff] text-[#635bff]'
                : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            Cash Deposits Queue
            {pendingDepositsCount > 0 && (
              <span className="bg-emerald-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {pendingDepositsCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('withdrawals')}
            className={`pb-4 text-sm font-semibold border-b-2 px-1 cursor-pointer transition-all relative flex items-center gap-2 ${
              activeTab === 'withdrawals'
                ? 'border-[#635bff] text-[#635bff]'
                : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            Cash Withdrawals Queue
            {pendingWithdrawalsCount > 0 && (
              <span className="bg-orange-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {pendingWithdrawalsCount}
              </span>
            )}
          </button>
        </div>

        {/* Requests Table Card */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
          {/* Header Filtering & Search Controls */}
          <div className="p-7 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-2">
              <Clock className="text-gray-400" size={18} />
              <h2 className="text-base font-bold text-gray-900">
                {activeTab === 'deposits' ? 'Deposit Request Queue' : 'Withdrawal Request Queue'}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={filterAccno}
                  onChange={(e) => setFilterAccno(e.target.value)}
                  placeholder="Filter by account or name..."
                  className="border border-gray-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-gray-950 placeholder:text-gray-400 outline-none focus:border-[#635bff] w-48 sm:w-56 bg-white"
                />
              </div>
              <button
                onClick={refreshList}
                className={`p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 transition-all cursor-pointer ${
                  refreshing ? 'animate-spin' : ''
                }`}
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </div>

          {/* Table list content */}
          {listLoading ? (
            <div className="px-7 pb-7 space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-gray-50 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="text-center py-16">
              <XCircle size={32} className="text-gray-300 mx-auto mb-3" />
              <div className="text-sm font-semibold text-gray-500">No requests found</div>
              <p className="text-xs text-gray-400 mt-1">There are no pending or logged requests in this category.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 border-b border-gray-100 text-xs text-gray-400 uppercase tracking-wider font-semibold">
                    <th className="px-7 py-3">Customer & Account</th>
                    <th className="px-4 py-3">Requested Amount</th>
                    <th className="px-4 py-3">Request Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-7 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {filteredRequests.map((r) => (
                    <tr key={r._id} className="hover:bg-gray-50/30 transition-colors">
                      <td className="px-7 py-4">
                        <div className="font-semibold text-gray-900">{r.holder}</div>
                        <div className="text-xs font-mono text-gray-400 mt-0.5">{r.accno}</div>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`font-bold ${activeTab === 'deposits' ? 'text-emerald-600' : 'text-gray-950'}`}>
                          {activeTab === 'deposits' ? '+' : '-'}${r.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-xs text-gray-500">
                        {formatDate(r.createdAt)}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border capitalize ${
                            r.status === 'pending'
                              ? 'bg-amber-50 border-amber-100 text-amber-700'
                              : r.status === 'approved'
                              ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
                              : 'bg-red-50 border-red-100 text-red-700'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="px-7 py-4 text-right">
                        {r.status === 'pending' ? (
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => handleProcessRequest(r._id, activeTab === 'deposits' ? 'deposit' : 'withdraw', 'reject')}
                              className="bg-red-50 hover:bg-red-100 border border-red-100 text-red-700 text-xs px-2.5 py-1.5 rounded-lg font-semibold cursor-pointer transition-colors"
                            >
                              Reject
                            </button>
                            <button
                              onClick={() => handleProcessRequest(r._id, activeTab === 'deposits' ? 'deposit' : 'withdraw', 'approve')}
                              className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 text-emerald-700 text-xs px-2.5 py-1.5 rounded-lg font-semibold cursor-pointer transition-colors"
                            >
                              Approve
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400 font-medium">Processed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
