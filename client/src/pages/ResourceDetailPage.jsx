import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Eye,
  Bookmark,
  Share2,
  AlertTriangle,
  Edit,
  Trash2,
  CheckCircle2,
  Clock,
  Shield,
  User as UserIcon,
  MessageSquare,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { TypeBadge, ConditionBadge, AvailabilityBadge } from '../components/Badge';
import RequestModal from '../components/RequestModal';
import ReportModal from '../components/ReportModal';
import ConfirmDialog from '../components/ConfirmDialog';
import toast from 'react-hot-toast';

export const ResourceDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modals state
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const fetchResource = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get(`/resources/${id}`);
        if (res.success) {
          setResource(res.resource);
          const saved = user?.savedResources?.some(
            (sId) => (typeof sId === 'string' ? sId : sId?._id) === res.resource._id
          );
          setIsSaved(Boolean(saved));
        }
      } catch (err) {
        setError(err.message || 'Resource not found.');
      } finally {
        setLoading(false);
      }
    };

    fetchResource();
  }, [id, user]);

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to bookmark resources.');
      navigate('/login');
      return;
    }
    try {
      const res = await api.post(`/resources/${id}/save`);
      setIsSaved(res.saved);
      toast.success(res.message);
    } catch (err) {
      toast.error('Failed to update bookmark.');
    }
  };

  const handleDeleteResource = async () => {
    try {
      setDeleting(true);
      const res = await api.delete(`/resources/${id}`);
      if (res.success) {
        toast.success('Listing deleted successfully.');
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to delete listing.');
    } finally {
      setDeleting(false);
      setDeleteConfirmOpen(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: resource?.title,
        text: `Check out "${resource?.title}" on CampusLoop!`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="flex-1 max-w-7xl mx-auto px-4 py-12 w-full animate-pulse space-y-6">
        <div className="h-6 w-32 bg-slate-200 rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 h-96 bg-slate-200 rounded-2xl" />
          <div className="h-96 bg-slate-200 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !resource) {
    return (
      <div className="flex-1 max-w-md mx-auto px-4 py-20 text-center">
        <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-800">Resource Not Found</h2>
        <p className="text-xs text-slate-500 mt-1 mb-6">
          This item may have been deleted by the owner or removed by moderators.
        </p>
        <Link
          to="/resources"
          className="px-5 py-2.5 bg-emerald-600 text-white font-semibold text-xs rounded-xl"
        >
          Back to Explore
        </Link>
      </div>
    );
  }

  const isOwner = user?._id && resource.owner?._id === user._id;
  const isAvailable = resource.availability === 'Available';
  const FALLBACK_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='400' viewBox='0 0 800 400' fill='%23f1f5f9'%3E%3Crect width='800' height='400' fill='%23ecfdf5'/%3E%3Ccircle cx='400' cy='180' r='45' fill='%2310b981' opacity='0.2'/%3E%3Cpath d='M380 180h40M400 160v40' stroke='%23059669' stroke-width='4' stroke-linecap='round'/%3E%3Ctext x='50%25' y='260' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-weight='700' font-size='20' fill='%23065f46'%3ECampusLoop Educational Resource%3C/text%3E%3C/svg%3E";

  const imageUrl =
    resource.images && resource.images.length > 0
      ? resource.images[0]
      : FALLBACK_IMAGE;

  return (
    <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      {/* Breadcrumb / Back button */}
      <div className="mb-6 flex items-center justify-between">
        <Link
          to="/resources"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-emerald-700 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all resources
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition"
            title="Share listing"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleToggleSave}
            className={`p-2 rounded-xl border transition ${
              isSaved
                ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
            title={isSaved ? 'Bookmarked' : 'Bookmark'}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 Cols): Image, Details, Description */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Photo Gallery Box */}
          <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-subtle p-2">
            <div className="relative h-80 sm:h-96 w-full rounded-2xl overflow-hidden bg-slate-100">
              <img
                src={imageUrl}
                alt={resource.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                crossOrigin="anonymous"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = FALLBACK_IMAGE;
                }}
              />
              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                <TypeBadge type={resource.type} />
                <ConditionBadge condition={resource.condition} />
              </div>
              <div className="absolute top-4 right-4">
                <AvailabilityBadge status={resource.availability} />
              </div>
            </div>
          </div>

          {/* Title & Metadata Card */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-subtle">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-emerald-700 mb-2">
              <span className="bg-emerald-50 px-2.5 py-1 rounded-lg">
                {resource.category}
              </span>
              <span>•</span>
              <span className="text-slate-500">
                Posted {new Date(resource.createdAt).toLocaleDateString()}
              </span>
              <span>•</span>
              <span className="text-slate-400 flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" />
                {resource.viewCount || 0} views
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug mb-4">
              {resource.title}
            </h1>

            {/* Academic & Campus Details Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 py-4 border-y border-slate-100 text-xs">
              <div>
                <span className="block text-slate-400 font-medium">Department</span>
                <span className="font-bold text-slate-800">{resource.department}</span>
              </div>
              <div>
                <span className="block text-slate-400 font-medium">Academic Year</span>
                <span className="font-bold text-slate-800">{resource.academicYear}</span>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <span className="block text-slate-400 font-medium">Meetup Zone</span>
                <span className="font-bold text-slate-800 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate">{resource.campusLocation}</span>
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="mt-6">
              <h3 className="text-sm font-bold text-slate-900 mb-2">About This Resource</h3>
              <p className="text-xs sm:text-sm text-slate-600 whitespace-pre-line leading-relaxed">
                {resource.description}
              </p>
            </div>
          </div>
        </div>

        {/* Right Column (1 Col): Owner card & Request CTA */}
        <div className="space-y-6">
          {/* Action / Request Card */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-subtle sticky top-24">
            <div className="mb-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-slate-500">Listing Status</span>
                <AvailabilityBadge status={resource.availability} />
              </div>
              <p className="text-xs text-slate-500">
                {isAvailable
                  ? 'Ready for borrowing, exchange, or donation.'
                  : `Currently ${resource.availability.toLowerCase()}. Check back later.`}
              </p>
            </div>

            {/* CTA Buttons */}
            {isOwner ? (
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="bg-emerald-50 text-emerald-800 p-3 rounded-xl text-xs font-medium text-center">
                  This is your listing.
                </div>
                <Link
                  to={`/resources/${resource._id}/edit`}
                  className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition"
                >
                  <Edit className="w-3.5 h-3.5" />
                  Edit Listing
                </Link>
                <button
                  onClick={() => setDeleteConfirmOpen(true)}
                  className="w-full py-2.5 px-4 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Listing
                </button>
              </div>
            ) : (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <button
                  onClick={() => {
                    if (!isAuthenticated) {
                      toast.error('Please log in to submit a resource request.');
                      navigate('/login');
                      return;
                    }
                    setRequestModalOpen(true);
                  }}
                  disabled={!isAvailable}
                  className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm rounded-xl shadow-md shadow-emerald-600/20 transition flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  Request to {resource.type}
                </button>

                <p className="text-[11px] text-slate-400 text-center">
                  No payment involved. Free student-to-student sharing.
                </p>
              </div>
            )}

            {/* Owner Info Block */}
            <div className="mt-6 pt-6 border-t border-slate-100">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-3">
                Listed By
              </span>

              <div className="flex items-center gap-3 mb-4">
                {resource.owner?.profileImage ? (
                  <img
                    src={resource.owner.profileImage}
                    alt={resource.owner.name}
                    className="w-12 h-12 rounded-full object-cover border border-slate-200"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-base flex items-center justify-center">
                    {resource.owner?.name?.charAt(0) || 'U'}
                  </div>
                )}
                <div>
                  <h4 className="font-bold text-sm text-slate-900 leading-snug">
                    {resource.owner?.name || 'Fellow Student'}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {resource.owner?.department} • {resource.owner?.academicYear}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate max-w-[180px]">
                    {resource.owner?.college}
                  </p>
                </div>
              </div>

              <Link
                to={`/users/${resource.owner?._id}`}
                className="w-full py-2 px-3 border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold rounded-xl text-center block transition"
              >
                View Student Profile & Reviews
              </Link>
            </div>

            {/* Safety & Report Listing */}
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-1 text-[11px]">
                <Shield className="w-3.5 h-3.5 text-emerald-600" />
                <span>Verified Peer</span>
              </div>
              <button
                onClick={() => {
                  if (!isAuthenticated) {
                    toast.error('Please log in to report listings.');
                    navigate('/login');
                    return;
                  }
                  setReportModalOpen(true);
                }}
                className="text-slate-400 hover:text-rose-600 text-[11px] font-medium transition"
              >
                Report listing
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Modals */}
      <RequestModal
        resource={resource}
        isOpen={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
        onSuccess={() => {
          // Re-fetch resource or update state
          api.get(`/resources/${id}`).then((res) => {
            if (res.success) setResource(res.resource);
          });
        }}
      />

      <ReportModal
        resourceId={resource._id}
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
      />

      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        title="Delete Listing"
        message="Are you sure you want to permanently delete this resource listing? This action cannot be reversed."
        confirmText="Delete Permanently"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={handleDeleteResource}
        onCancel={() => setDeleteConfirmOpen(false)}
      />
    </div>
  );
};

export default ResourceDetailPage;
