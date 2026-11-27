import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  User,
  GraduationCap,
  Calendar,
  Star,
  BookOpen,
  CheckCircle,
  MessageSquare,
  Edit,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ResourceCard from '../components/ResourceCard';

export const ProfilePage = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [reviewsData, setReviewsData] = useState({ reviews: [], averageRating: 0, count: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setLoading(true);
        const [profileRes, reviewsRes] = await Promise.all([
          api.get(`/users/${id}`),
          api.get(`/reviews/user/${id}`),
        ]);

        if (profileRes.success) setProfile(profileRes.profile);
        if (reviewsRes.success) setReviewsData(reviewsRes);
      } catch (err) {
        console.error('Failed to load profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex-1 max-w-7xl mx-auto px-4 py-12 text-center text-slate-400 animate-pulse">
        Loading student profile...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex-1 max-w-md mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-slate-800">Student Profile Not Found</h2>
        <Link to="/resources" className="text-xs text-emerald-600 font-bold hover:underline mt-2 inline-block">
          Return to Explore
        </Link>
      </div>
    );
  }

  const isSelf = currentUser?._id === profile._id;

  return (
    <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-8">
      {/* Profile Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-subtle flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          {profile.profileImage ? (
            <img
              src={profile.profileImage}
              alt={profile.name}
              className="w-20 h-20 rounded-2xl object-cover border-2 border-emerald-500 shadow-md"
            />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-emerald-100 text-emerald-800 font-black text-3xl flex items-center justify-center">
              {profile.name?.charAt(0) || 'U'}
            </div>
          )}

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                {profile.name}
              </h1>
              {isSelf && (
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                  You
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-0.5">
              {profile.department} • {profile.academicYear}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">{profile.college}</p>

            <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Joined {new Date(profile.createdAt).toLocaleDateString()}
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                {profile.completedExchangesCount} Completed Exchanges
              </span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        {isSelf ? (
          <Link
            to="/dashboard?tab=profile"
            className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Edit className="w-3.5 h-3.5" />
            Edit Profile
          </Link>
        ) : (
          /* Peer Rating summary */
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-center min-w-[140px]">
            <div className="flex items-center justify-center gap-1 text-amber-500">
              <Star className="w-5 h-5 fill-amber-400" />
              <span className="text-xl font-black text-slate-900">
                {reviewsData.averageRating > 0 ? reviewsData.averageRating : 'New'}
              </span>
            </div>
            <span className="text-[11px] text-slate-400 font-medium">
              {reviewsData.count} Peer {reviewsData.count === 1 ? 'Review' : 'Reviews'}
            </span>
          </div>
        )}
      </div>

      {/* Student's Active Listings */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-emerald-600" />
          Active Listings by {profile.name} ({profile.activeListings?.length || 0})
        </h2>

        {profile.activeListings?.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
            No active listings published right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {profile.activeListings.map((resource) => (
              <ResourceCard key={resource._id} resource={resource} />
            ))}
          </div>
        )}
      </div>

      {/* Peer Reviews Section */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-emerald-600" />
          Peer Reviews & Trust Score ({reviewsData.count})
        </h2>

        {reviewsData.reviews.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
            No reviews yet. Completed borrowing and exchange transactions generate peer reviews.
          </div>
        ) : (
          <div className="space-y-3">
            {reviewsData.reviews.map((rev) => (
              <div
                key={rev._id}
                className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-subtle space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center">
                      {rev.reviewer?.name?.charAt(0) || 'U'}
                    </div>
                    <span className="text-xs font-bold text-slate-900">
                      {rev.reviewer?.name}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      ({rev.reviewer?.department})
                    </span>
                  </div>

                  <div className="flex items-center gap-0.5 text-amber-400">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                </div>

                {rev.comment && (
                  <p className="text-xs text-slate-600 leading-relaxed">
                    "{rev.comment}"
                  </p>
                )}

                <span className="text-[10px] text-slate-400 block">
                  {new Date(rev.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
