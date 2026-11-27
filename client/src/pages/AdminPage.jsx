import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldAlert,
  Users,
  BookOpen,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Trash2,
  UserX,
  UserCheck,
  Search,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ConfirmDialog from '../components/ConfirmDialog';
import toast from 'react-hot-toast';

export const AdminPage = () => {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('reports');
  const [stats, setStats] = useState(null);
  const [reports, setReports] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Resolution modal state
  const [selectedReport, setSelectedReport] = useState(null);
  const [adminNote, setAdminNote] = useState('');
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  useEffect(() => {
    if (!authLoading && (!user || !isAdmin)) {
      toast.error('Access restricted to administrators.');
      navigate('/');
    }
  }, [authLoading, user, isAdmin, navigate]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [dashRes, reportsRes, usersRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/reports'),
        api.get('/admin/users?limit=50'),
      ]);

      if (dashRes.success) setStats(dashRes.stats);
      if (reportsRes.success) setReports(reportsRes.reports || []);
      if (usersRes.success) setUsersList(usersRes.users || []);
    } catch (err) {
      toast.error(err.message || 'Failed to fetch admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchAdminData();
    }
  }, [isAdmin]);

  // Update Report Status
  const handleUpdateReport = async (reportId, status) => {
    try {
      const res = await api.patch(`/admin/reports/${reportId}`, {
        status,
        adminResolution: adminNote || `Report marked as ${status} by admin.`,
      });
      if (res.success) {
        toast.success(`Report status updated to ${status}.`);
        setSelectedReport(null);
        setAdminNote('');
        fetchAdminData();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update report.');
    }
  };

  // Suspend/Reactivate user
  const handleToggleUserStatus = (targetUser) => {
    const nextStatus = targetUser.accountStatus === 'active' ? 'suspended' : 'active';
    setConfirmState({
      isOpen: true,
      title: `${nextStatus === 'suspended' ? 'Suspend' : 'Reactivate'} Student Account`,
      message: `Are you sure you want to ${nextStatus} ${targetUser.name}?`,
      onConfirm: async () => {
        try {
          const res = await api.patch(`/admin/users/${targetUser._id}/status`, {
            accountStatus: nextStatus,
          });
          if (res.success) {
            toast.success(`User account is now ${nextStatus}.`);
            fetchAdminData();
          }
        } catch (err) {
          toast.error(err.message || 'Failed to change status.');
        } finally {
          setConfirmState((prev) => ({ ...prev, isOpen: false }));
        }
      },
    });
  };

  // Remove Listing by Admin
  const handleDeleteResource = (resourceId) => {
    setConfirmState({
      isOpen: true,
      title: 'Remove Inappropriate Listing',
      message: 'This will remove the resource from the platform and resolve related reports.',
      onConfirm: async () => {
        try {
          const res = await api.delete(`/admin/resources/${resourceId}`);
          if (res.success) {
            toast.success('Resource removed from campus network.');
            fetchAdminData();
          }
        } catch (err) {
          toast.error(err.message || 'Failed to delete resource.');
        } finally {
          setConfirmState((prev) => ({ ...prev, isOpen: false }));
        }
      },
    });
  };

  if (loading) {
    return (
      <div className="flex-1 max-w-7xl mx-auto px-4 py-16 text-center text-slate-500 animate-pulse">
        Loading administrator dashboard...
      </div>
    );
  }

  return (
    <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-8">
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-xs font-bold mb-2">
            <ShieldAlert className="w-3.5 h-3.5" />
            Administrative Moderation Panel
          </div>
          <h1 className="text-2xl font-black tracking-tight">
            CampusLoop Control Center
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Supervise peer listings, community reports, and active accounts
          </p>
        </div>

        <button
          onClick={fetchAdminData}
          className="self-start sm:self-auto px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition flex items-center gap-2"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Refresh Stats
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-subtle">
            <span className="block text-2xl font-black text-slate-900">
              {stats.totalUsers}
            </span>
            <span className="text-xs font-medium text-slate-500">
              Total Students ({stats.activeUsers} active)
            </span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-subtle">
            <span className="block text-2xl font-black text-slate-900">
              {stats.totalResources}
            </span>
            <span className="text-xs font-medium text-slate-500">
              Total Listings ({stats.availableResources} available)
            </span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-subtle">
            <span className="block text-2xl font-black text-slate-900">
              {stats.completedTransactions}
            </span>
            <span className="text-xs font-medium text-slate-500">
              Completed Exchanges
            </span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-subtle">
            <span className="block text-2xl font-black text-rose-600">
              {stats.pendingReportsCount}
            </span>
            <span className="text-xs font-medium text-slate-500">
              Pending Reports
            </span>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-2">
        <button
          onClick={() => setActiveTab('reports')}
          className={`px-4 py-3 text-xs font-bold border-b-2 transition ${
            activeTab === 'reports'
              ? 'border-rose-600 text-rose-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Moderation Reports ({reports.length})
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-3 text-xs font-bold border-b-2 transition ${
            activeTab === 'users'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          User Accounts ({usersList.length})
        </button>
      </div>

      {/* TAB 1: REPORTS */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          {reports.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-xs text-slate-400">
              No reports pending review. Community listings are in healthy standing!
            </div>
          ) : (
            reports.map((rep) => (
              <div
                key={rep._id}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-subtle space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="bg-rose-100 text-rose-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                      {rep.reason}
                    </span>
                    <span className="text-xs text-slate-500">
                      Reported by {rep.reporter?.name} ({rep.reporter?.email})
                    </span>
                  </div>

                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                      rep.status === 'Pending'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    Status: {rep.status}
                  </span>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-xl text-xs text-slate-700">
                  <span className="font-bold text-slate-900 block mb-1">
                    Reporter Description:
                  </span>
                  "{rep.description}"
                </div>

                {rep.reportedResource && (
                  <div className="flex items-center justify-between text-xs text-slate-600 border-t border-slate-100 pt-3">
                    <div>
                      Target Resource:{' '}
                      <Link
                        to={`/resources/${rep.reportedResource._id}`}
                        target="_blank"
                        className="text-emerald-700 font-bold hover:underline inline-flex items-center gap-1"
                      >
                        {rep.reportedResource.title}
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>

                    <button
                      onClick={() => handleDeleteResource(rep.reportedResource._id)}
                      className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold rounded-lg transition flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete Listing
                    </button>
                  </div>
                )}

                {/* Status resolution actions */}
                {rep.status === 'Pending' && (
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100 justify-end">
                    <button
                      onClick={() => handleUpdateReport(rep._id, 'Resolved')}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition"
                    >
                      Mark Resolved
                    </button>
                    <button
                      onClick={() => handleUpdateReport(rep._id, 'Dismissed')}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition"
                    >
                      Dismiss Report
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: USERS */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-subtle">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-6 py-3">Student Name</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">College & Department</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {usersList.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/60 transition">
                    <td className="px-6 py-4 font-bold text-slate-900">
                      {u.name}
                    </td>
                    <td className="px-6 py-4">{u.email}</td>
                    <td className="px-6 py-4">
                      {u.college} • {u.department}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          u.role === 'admin'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          u.accountStatus === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {u.accountStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {u._id !== user._id && (
                        <button
                          onClick={() => handleToggleUserStatus(u)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                            u.accountStatus === 'active'
                              ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {u.accountStatus === 'active' ? 'Suspend' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};

export default AdminPage;
