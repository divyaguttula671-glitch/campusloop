import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Bookmark, BookOpen, Layers, Clock, User as UserIcon } from 'lucide-react';
import { TypeBadge, ConditionBadge, AvailabilityBadge } from './Badge';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const FALLBACK_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300' fill='%23f1f5f9'%3E%3Crect width='400' height='300' fill='%23ecfdf5'/%3E%3Ccircle cx='200' cy='130' r='35' fill='%2310b981' opacity='0.2'/%3E%3Cpath d='M185 130h30M200 115v30' stroke='%23059669' stroke-width='3' stroke-linecap='round'/%3E%3Ctext x='50%25' y='190' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-weight='700' font-size='15' fill='%23065f46'%3ECampusLoop Resource%3C/text%3E%3C/svg%3E";

export const ResourceCard = ({ resource, onSaveToggle }) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const isInitiallySaved = user?.savedResources?.some(
    (id) => (typeof id === 'string' ? id : id?._id) === resource._id
  );
  const [isSaved, setIsSaved] = useState(isInitiallySaved);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.error('Please log in to save resources to your bookmarks.');
      navigate('/login');
      return;
    }

    try {
      setSaving(true);
      const res = await api.post(`/resources/${resource._id}/save`);
      setIsSaved(res.saved);
      toast.success(res.message);
      if (onSaveToggle) onSaveToggle(resource._id, res.saved);
    } catch (err) {
      toast.error('Failed to update bookmark.');
    } finally {
      setSaving(false);
    }
  };

  const imageUrl =
    resource.images && resource.images.length > 0
      ? resource.images[0]
      : FALLBACK_IMAGE;

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 hover:border-emerald-300 transition-all duration-300 shadow-subtle hover:shadow-card-hover flex flex-col overflow-hidden relative">
      {/* Top Image Container */}
      <Link to={`/resources/${resource._id}`} className="relative h-48 w-full overflow-hidden bg-slate-100 block">
        <img
          src={imageUrl}
          alt={resource.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
          referrerPolicy="no-referrer"
          crossOrigin="anonymous"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = FALLBACK_IMAGE;
          }}
        />
        
        {/* Badges Overlay */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          <TypeBadge type={resource.type} />
          <ConditionBadge condition={resource.condition} />
        </div>

        {/* Save / Bookmark Button */}
        <button
          onClick={handleSave}
          disabled={saving}
          aria-label={isSaved ? 'Remove from saved' : 'Save resource'}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all shadow-sm z-10 ${
            isSaved
              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
              : 'bg-white/90 text-slate-600 hover:text-emerald-600 hover:bg-white'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {/* Availability Badge */}
        {resource.availability !== 'Available' && (
          <div className="absolute bottom-3 left-3 z-10">
            <AvailabilityBadge status={resource.availability} />
          </div>
        )}
      </Link>

      {/* Content Area */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Category & Branch */}
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-2">
            <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-semibold">
              {resource.category}
            </span>
            <span className="truncate max-w-[140px]" title={resource.department}>
              {resource.department || 'All Branches'}
            </span>
          </div>

          {/* Title */}
          <Link to={`/resources/${resource._id}`} className="block group-hover:text-emerald-600 transition-colors">
            <h3 className="font-bold text-slate-900 text-base line-clamp-2 leading-snug">
              {resource.title}
            </h3>
          </Link>

          {/* Description snippet */}
          <p className="text-slate-600 text-xs mt-2 line-clamp-2 leading-relaxed">
            {resource.description}
          </p>
        </div>

        {/* Footer Area: Owner info & Meetup */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2 min-w-0">
            {resource.owner?.profileImage ? (
              <img
                src={resource.owner.profileImage}
                alt={resource.owner.name}
                className="w-6 h-6 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-[10px]">
                {resource.owner?.name?.charAt(0) || 'U'}
              </div>
            )}
            <span className="font-medium text-slate-700 truncate max-w-[110px]">
              {resource.owner?.name || 'Student'}
            </span>
          </div>

          <div className="flex items-center gap-1 text-slate-500 shrink-0" title={resource.campusLocation}>
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            <span className="truncate max-w-[100px]">{resource.campusLocation?.split(',')[0]}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResourceCard;
