import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Inbox,
  Send,
  BookOpen,
  Repeat,
  CheckCircle,
  Bookmark,
  User,
  Clock,
  Check,
  X,
  RotateCcw,
  Star,
  Trash2,
  Edit,
  ExternalLink,
  AlertCircle,
  PlusCircle,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { TypeBadge, ConditionBadge, AvailabilityBadge } from '../components/Badge';
import ConfirmDialog from '../components/ConfirmDialog';
import ReviewModal from '../components/ReviewModal';
import toast from 'react-hot-toast';

export const DashboardPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'incoming';
  const { user, isAuthenticated, loading: authLoading, updateProfile } = useAuth();
  const navigate = useNavigate();

  // Metrics
  const [summary, setSummary] = useState({
    myListingsCount: 0,
    incomingRequestsCount: 0,
    outgoingRequestsCount: 0,
    activeBorrowingsCount: 0,
    completedExchangesCount: 0,
    savedCount: 0,
  });

  // Tab Data
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [outgoingRequests, setOutgoingRequests] = useState([]);
  const [myListings, setMyListings] = useState([]);
  const [savedResources, setSavedResources] = useState([]);
  const [loading, setLoading] = useState(true);

  // Profile Edit State
  const [profileName, setProfileName] = useState('');
  const [profileCollege, setProfileCollege] = useState('');
  const [profileDepartment, setProfileDepartment] = useState('');
  const [profileYear, setProfileYear] = useState('');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Modals
  const [reviewRequest, setReviewRequest] = useState(null);
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  // Redirect if unauthenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast.error('Please log in to view your dashboard.');
      navigate('/login');
    }
  }, [authLoading, isAuthenticated, navigate]);

  // Set profile form initial values
  useEffect(() => {
    if (user) {
      setProfileName(user.name || '');
      setProfileCollege(user.college || '');
      setProfileDepartment(user.department || '');
      setProfileYear(user.academicYear || '1st Year');
    }
  }, [user]);

  // Fetch summary & tab data
  const fetchData = async () => {
    try {
      setLoading(true);

      const [summaryRes, incomingRes, outgoingRes, listingsRes, savedRes] =
        await Promise.all([
          api.get('/users/me/dashboard-summary'),
          api.get('/requests/incoming'),
          api.get('/requests/outgoing'),
          api.get(`/resources?owner=${user?._id}&limit=50`),
          api.get('/users/me/saved'),
        ]);

      if (summaryRes.success) setSummary(summaryRes.summary);
      if (incomingRes.success) setIncomingRequests(incomingRes.requests || []);
      if (outgoingRes.success) setOutgoingRequests(outgoingRes.requests || []);
      if (listingsRes.success) setMyListings(listingsRes.resources || []);
      if (savedRes.success) setSavedResources(savedRes.savedResources || []);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const handleTabChange = (tab) => {
    setSearchParams({ tab });
  };

  // Request actions (Owner: Accept / Reject)
  const handleUpdateStatus = async (requestId, status) => {
    try {
      const res = await api.patch(`/requests/${requestId}/status`, { status });
      if (res.success) {
        toast.success(`Request ${status.toLowerCase()}!`);
        fetchData();
      }
    } catch (err) {
      toast.error(err.message || 'Action failed.');
    }
  };

  // Return workflow
  const handleMarkReturned = async (requestId) => {
    try {
      const res = await api.post(`/requests/${requestId}/return`);
      if (res.success) {
        toast.success('Resource return confirmed! Marked as available.');
        fetchData();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to mark as returned.');
    }
  };

  // Complete workflow
  const handleCompleteTransaction = async (requestId) => {
    try {
      const res = await api.post(`/requests/${requestId}/complete`);
      if (res.success) {
        toast.success('Transaction marked as completed!');
        fetchData();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to mark as completed.');
    }
  };

  // Delete listing
  const handleDeleteListing = (resourceId) => {
    setConfirmState({
      isOpen: true,
      title: 'Delete Listing',
      message: 'Are you sure you want to delete this resource listing?',
      onConfirm: async () => {
        try {
          const res = await api.delete(`/resources/${resourceId}`);
          if (res.success) {
            toast.success('Listing deleted.');
            fetchData();
          }
        } catch (err) {
          toast.error(err.message || 'Failed to delete listing.');
        } finally {
          setConfirmState((prev) => ({ ...prev, isOpen: false }));
        }
      },
    });
  };

  // Save profile updates
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setUpdatingProfile(true);
    await updateProfile({
      name: profileName,
      college: profileCollege,
      department: profileDepartment,
      academicYear: profileYear,
    });
    setUpdatingProfile(false);
  };

  return (
    <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      {/* Top Welcome Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-subtle">
        <div className="flex items-center gap-4">
          {user?.profileImage ? (
            <img
              src={user.profileImage}
              alt={user.name}
              className="w-14 h-14 rounded-full object-cover border-2 border-emerald-500 shadow-sm"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xl flex items-center justify-center">
              {user?.name?.charAt(0) || 'U'}
            </div>
          )}
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
              Welcome back, {user?.name}!
            </h1>
            <p className="text-xs text-slate-500">
              {user?.department} • {user?.academicYear} • {user?.college}
            </p>
          </div>
        </div>

        <Link
          to="/resources/new"
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-2 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          List New Resource
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
        <div
          onClick={() => handleTabChange('incoming')}
          className={`p-4 rounded-2xl border cursor-pointer transition ${
            activeTab === 'incoming'
              ? 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <span className="block text-2xl font-black text-slate-900">
            {summary.incomingRequestsCount}
          </span>
          <span className="text-[11px] font-semibold text-slate-500">
            Incoming Requests
          </span>
        </div>

        <div
          onClick={() => handleTabChange('outgoing')}
          className={`p-4 rounded-2xl border cursor-pointer transition ${
            activeTab === 'outgoing'
              ? 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <span className="block text-2xl font-black text-slate-900">
            {summary.outgoingRequestsCount}
          </span>
          <span className="text-[11px] font-semibold text-slate-500">
            Outgoing Requests
          </span>
        </div>

        <div
          onClick={() => handleTabChange('listings')}
          className={`p-4 rounded-2xl border cursor-pointer transition ${
            activeTab === 'listings'
              ? 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <span className="block text-2xl font-black text-slate-900">
            {summary.myListingsCount}
          </span>
          <span className="text-[11px] font-semibold text-slate-500">
            My Listings
          </span>
        </div>

        <div
          onClick={() => handleTabChange('borrowings')}
          className={`p-4 rounded-2xl border cursor-pointer transition ${
            activeTab === 'borrowings'
              ? 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <span className="block text-2xl font-black text-slate-900">
            {summary.activeBorrowingsCount}
          </span>
          <span className="text-[11px] font-semibold text-slate-500">
            Active Borrowings
          </span>
        </div>

        <div
          onClick={() => handleTabChange('completed')}
          className={`p-4 rounded-2xl border cursor-pointer transition ${
            activeTab === 'completed'
              ? 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <span className="block text-2xl font-black text-slate-900">
            {summary.completedExchangesCount}
          </span>
          <span className="text-[11px] font-semibold text-slate-500">
            Completed
          </span>
        </div>

        <div
          onClick={() => handleTabChange('saved')}
          className={`p-4 rounded-2xl border cursor-pointer transition ${
            activeTab === 'saved'
              ? 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <span className="block text-2xl font-black text-slate-900">
            {summary.savedCount}
          </span>
          <span className="text-[11px] font-semibold text-slate-500">
            Saved Items
          </span>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex border-b border-slate-200 gap-1 overflow-x-auto no-scrollbar mb-6">
        {[
          { id: 'incoming', label: 'Incoming Requests', icon: Inbox },
          { id: 'outgoing', label: 'Outgoing Requests', icon: Send },
          { id: 'listings', label: 'My Listings', icon: BookOpen },
          { id: 'borrowings', label: 'Active Borrowings', icon: Clock },
          { id: 'completed', label: 'Completed Exchanges', icon: CheckCircle },
          { id: 'saved', label: 'Saved Bookmarks', icon: Bookmark },
          { id: 'profile', label: 'Edit Profile', icon: User },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 whitespace-nowrap transition ${
                isActive
                  ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50 rounded-t-xl'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: INCOMING REQUESTS */}
      {activeTab === 'incoming' && (
        <div className="space-y-4">
          {incomingRequests.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-xs text-slate-400">
              No incoming requests right now. When peers request your items, they'll appear here!
            </div>
          ) : (
            incomingRequests.map((req) => (
              <div
                key={req._id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      {req.requester?.name}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      ({req.requester?.department} • {req.requester?.academicYear})
                    </span>
                    <TypeBadge type={req.requestType} />
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        req.status === 'Pending'
                          ? 'bg-amber-100 text-amber-800'
                          : req.status === 'Accepted'
                          ? 'bg-emerald-100 text-emerald-800'
                          : req.status === 'Rejected'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {req.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 font-medium">
                    Requested item:{' '}
                    <Link
                      to={`/resources/${req.resource?._id}`}
                      className="text-emerald-700 hover:underline font-bold"
                    >
                      {req.resource?.title}
                    </Link>
                  </p>

                  {req.message && (
                    <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      "{req.message}"
                    </p>
                  )}

                  {req.proposedExchangeItem && (
                    <p className="text-xs text-blue-700 font-medium">
                      Offered in return: {req.proposedExchangeItem}
                    </p>
                  )}

                  {req.borrowDurationDays && (
                    <span className="text-[11px] text-slate-400">
                      Proposed duration: {req.borrowDurationDays} Days
                    </span>
                  )}
                </div>

                {/* Actions for owner */}
                <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                  {req.status === 'Pending' && (
                    <>
                      <button
                        onClick={() => handleUpdateStatus(req._id, 'Accepted')}
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1 shadow-xs"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(req._id, 'Rejected')}
                        className="px-3.5 py-2 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 rounded-xl text-xs font-semibold transition flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        Decline
                      </button>
                    </>
                  )}

                  {req.status === 'Accepted' && req.requestType === 'Borrow' && (
                    <button
                      onClick={() => handleMarkReturned(req._id)}
                      className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold transition"
                    >
                      Mark Item Returned
                    </button>
                  )}

                  {req.status === 'Accepted' && req.requestType !== 'Borrow' && (
                    <button
                      onClick={() => handleCompleteTransaction(req._id)}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold transition"
                    >
                      Confirm Exchange Completed
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: OUTGOING REQUESTS */}
      {activeTab === 'outgoing' && (
        <div className="space-y-4">
          {outgoingRequests.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-xs text-slate-400">
              You haven't requested any resources yet. Explore items on campus!
            </div>
          ) : (
            outgoingRequests.map((req) => (
              <div
                key={req._id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      To: {req.owner?.name}
                    </span>
                    <TypeBadge type={req.requestType} />
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        req.status === 'Pending'
                          ? 'bg-amber-100 text-amber-800'
                          : req.status === 'Accepted'
                          ? 'bg-emerald-100 text-emerald-800'
                          : req.status === 'Rejected'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {req.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 font-medium">
                    Requested item:{' '}
                    <Link
                      to={`/resources/${req.resource?._id}`}
                      className="text-emerald-700 hover:underline font-bold"
                    >
                      {req.resource?.title}
                    </Link>
                  </p>

                  {req.message && (
                    <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded-xl">
                      "{req.message}"
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                  {req.status === 'Pending' && (
                    <button
                      onClick={() => handleUpdateStatus(req._id, 'Cancelled')}
                      className="px-3.5 py-2 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-semibold transition"
                    >
                      Cancel Request
                    </button>
                  )}

                  {req.status === 'Completed' && (
                    <button
                      onClick={() => setReviewRequest(req)}
                      className="px-3.5 py-2 bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 rounded-xl text-xs font-semibold transition flex items-center gap-1.5"
                    >
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      Rate Owner
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: MY LISTINGS */}
      {activeTab === 'listings' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-semibold text-slate-500">
              Showing {myListings.length} items listed by you
            </span>
            <Link
              to="/resources/new"
              className="text-xs font-bold text-emerald-700 hover:underline"
            >
              + Add another listing
            </Link>
          </div>

          {myListings.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-xs text-slate-400">
              You haven't listed any resources yet. Share a calculator or textbook to help peers!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {myListings.map((resource) => (
                <div
                  key={resource._id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-subtle flex flex-col justify-between"
                >
                  <div>
                    <div className="h-40 w-full rounded-xl overflow-hidden bg-slate-100 mb-3 relative">
                      <img
                        src={resource.images?.[0] || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600'}
                        alt={resource.title}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                        crossOrigin="anonymous"
                      />
                      <div className="absolute top-2 left-2">
                        <TypeBadge type={resource.type} />
                      </div>
                      <div className="absolute top-2 right-2">
                        <AvailabilityBadge status={resource.availability} />
                      </div>
                    </div>
                    <h3 className="font-bold text-sm text-slate-900 line-clamp-2">
                      {resource.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">{resource.category}</p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                    <Link
                      to={`/resources/${resource._id}`}
                      className="text-xs text-emerald-700 hover:underline font-semibold"
                    >
                      View Details
                    </Link>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/resources/${resource._id}/edit`}
                        className="p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition"
                        title="Edit listing"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDeleteListing(resource._id)}
                        className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition"
                        title="Delete listing"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: ACTIVE BORROWINGS */}
      {activeTab === 'borrowings' && (
        <div className="space-y-4">
          {(() => {
            const activeBorrowings = [
              ...incomingRequests.filter(
                (r) => r.status === 'Accepted' && r.requestType === 'Borrow'
              ),
              ...outgoingRequests.filter(
                (r) => r.status === 'Accepted' && r.requestType === 'Borrow'
              ),
            ];

            if (activeBorrowings.length === 0) {
              return (
                <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-xs text-slate-400">
                  No active borrowings at this moment.
                </div>
              );
            }

            return activeBorrowings.map((b) => (
              <div
                key={b._id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-slate-900">
                      {b.resource?.title}
                    </span>
                    <span className="bg-amber-100 text-amber-800 text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                      Currently on Borrow
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Borrower: {b.requester?.name} | Owner: {b.owner?.name}
                  </p>
                  {b.dueDate && (
                    <p className="text-xs text-rose-600 font-semibold mt-1">
                      Due Date: {new Date(b.dueDate).toLocaleDateString()}
                    </p>
                  )}
                </div>

                <button
                  onClick={() => handleMarkReturned(b._id)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shrink-0"
                >
                  Mark Returned
                </button>
              </div>
            ));
          })()}
        </div>
      )}

      {/* TAB 5: COMPLETED EXCHANGES */}
      {activeTab === 'completed' && (
        <div className="space-y-4">
          {(() => {
            const completed = [
              ...incomingRequests.filter((r) => ['Completed', 'Returned'].includes(r.status)),
              ...outgoingRequests.filter((r) => ['Completed', 'Returned'].includes(r.status)),
            ];

            if (completed.length === 0) {
              return (
                <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-xs text-slate-400">
                  No completed exchanges yet.
                </div>
              );
            }

            return completed.map((c) => (
              <div
                key={c._id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-slate-900">
                      {c.resource?.title}
                    </span>
                    <span className="bg-emerald-100 text-emerald-800 text-[11px] font-semibold px-2 py-0.5 rounded-full">
                      {c.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Participants: {c.requester?.name} & {c.owner?.name}
                  </p>
                </div>

                <button
                  onClick={() => setReviewRequest(c)}
                  className="px-4 py-2 bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-800 border border-slate-200 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 shrink-0"
                >
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  Leave Peer Review
                </button>
              </div>
            ));
          })()}
        </div>
      )}

      {/* TAB 6: SAVED BOOKMARKS */}
      {activeTab === 'saved' && (
        <div>
          {savedResources.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-xs text-slate-400">
              You haven't bookmarked any resources yet. Click the bookmark icon on any resource card to save it for later!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedResources.map((res) => (
                <div
                  key={res._id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-subtle flex flex-col justify-between"
                >
                  <div>
                    <div className="h-40 w-full rounded-xl overflow-hidden bg-slate-100 mb-3 relative">
                      <img
                        src={res.images?.[0] || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600'}
                        alt={res.title}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                        crossOrigin="anonymous"
                      />
                      <div className="absolute top-2 left-2">
                        <TypeBadge type={res.type} />
                      </div>
                    </div>
                    <h3 className="font-bold text-sm text-slate-900 line-clamp-2">
                      {res.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {res.department} • {res.owner?.name}
                    </p>
                  </div>

                  <Link
                    to={`/resources/${res._id}`}
                    className="mt-4 pt-4 border-t border-slate-100 text-xs font-semibold text-emerald-700 hover:underline block text-center"
                  >
                    View Resource Details
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 7: EDIT PROFILE */}
      {activeTab === 'profile' && (
        <div className="max-w-xl bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-subtle">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Edit Student Profile</h2>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                College / University
              </label>
              <input
                type="text"
                value={profileCollege}
                onChange={(e) => setProfileCollege(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Department / Branch
                </label>
                <input
                  type="text"
                  value={profileDepartment}
                  onChange={(e) => setProfileDepartment(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Academic Year
                </label>
                <select
                  value={profileYear}
                  onChange={(e) => setProfileYear(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
                >
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                  <option value="Postgraduate">Postgraduate</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={updatingProfile}
              className="mt-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold transition disabled:opacity-50"
            >
              {updatingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>
      )}

      {/* Review Modal */}
      {reviewRequest && (
        <ReviewModal
          request={reviewRequest}
          isOpen={Boolean(reviewRequest)}
          onClose={() => setReviewRequest(null)}
          onSuccess={() => fetchData()}
        />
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

export default DashboardPage;
