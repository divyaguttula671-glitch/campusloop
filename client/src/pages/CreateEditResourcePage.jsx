import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Upload,
  ArrowLeft,
  Image as ImageIcon,
  CheckCircle,
  AlertCircle,
  X,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const resourceSchema = z.object({
  title: z
    .string()
    .min(3, 'Title must be at least 3 characters long')
    .max(150, 'Title cannot exceed 150 characters'),
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters long')
    .max(2000, 'Description cannot exceed 2000 characters'),
  category: z.enum([
    'Books',
    'Notes',
    'Electronics',
    'Stationery',
    'Lab Equipment',
    'Other',
  ]),
  type: z.enum(['Borrow', 'Exchange', 'Donate']),
  condition: z.enum(['New', 'Like New', 'Good', 'Fair']),
  department: z.string().min(2, 'Department is required'),
  academicYear: z.string().min(1, 'Academic year is required'),
  campusLocation: z.string().min(3, 'Meetup location is required'),
});

const DEFAULT_IMAGE_SUGGESTIONS = {
  Books: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80',
  Notes: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&auto=format&fit=crop&q=80',
  Electronics: 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=800&auto=format&fit=crop&q=80',
  Stationery: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=800&auto=format&fit=crop&q=80',
  'Lab Equipment': 'https://images.unsplash.com/photo-1553406830-ef2513450d76?w=800&auto=format&fit=crop&q=80',
  Other: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80',
};

export const CreateEditResourcePage = () => {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loadingResource, setLoadingResource] = useState(isEditing);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resourceSchema),
    defaultValues: {
      title: '',
      description: '',
      category: 'Books',
      type: 'Borrow',
      condition: 'Good',
      department: user?.department || 'Computer Science & Engineering',
      academicYear: user?.academicYear || '2nd Year',
      campusLocation: 'Central Library, Ground Floor',
    },
  });

  const selectedCategory = watch('category');

  // Protect route
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast.error('You must log in to create or edit listings.');
      navigate('/login');
    }
  }, [authLoading, isAuthenticated, navigate]);

  // Load resource data if editing
  useEffect(() => {
    if (isEditing) {
      const loadResource = async () => {
        try {
          const res = await api.get(`/resources/${id}`);
          if (res.success && res.resource) {
            const r = res.resource;
            // Check ownership
            if (r.owner._id !== user?._id && user?.role !== 'admin') {
              toast.error('You are not authorized to edit this listing.');
              navigate(`/resources/${id}`);
              return;
            }
            setValue('title', r.title);
            setValue('description', r.description);
            setValue('category', r.category);
            setValue('type', r.type);
            setValue('condition', r.condition);
            setValue('department', r.department);
            setValue('academicYear', r.academicYear);
            setValue('campusLocation', r.campusLocation);
            if (r.images && r.images.length > 0) {
              setPreviewUrl(r.images[0]);
            }
          }
        } catch (err) {
          toast.error('Failed to load resource data.');
          navigate('/resources');
        } finally {
          setLoadingResource(false);
        }
      };
      loadResource();
    }
  }, [isEditing, id, user, setValue, navigate]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size cannot exceed 5MB.');
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewUrl('');
  };

  const onSubmit = async (data) => {
    try {
      setSubmitting(true);
      const formData = new FormData();

      Object.keys(data).forEach((key) => {
        formData.append(key, data[key]);
      });

      if (selectedFile) {
        formData.append('image', selectedFile);
      } else if (!previewUrl) {
        // Use realistic category stock photo if none uploaded
        formData.append('imageUrl', DEFAULT_IMAGE_SUGGESTIONS[data.category] || DEFAULT_IMAGE_SUGGESTIONS.Books);
      }

      let res;
      if (isEditing) {
        res = await api.patch(`/resources/${id}`, formData);
        toast.success('Resource listing updated successfully!');
        navigate(`/resources/${id}`);
      } else {
        res = await api.post('/resources', formData);
        toast.success('Resource published to campus network!');
        navigate(`/resources/${res.resource._id}`);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to save resource.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingResource) {
    return (
      <div className="flex-1 max-w-3xl mx-auto px-4 py-16 text-center text-slate-500 animate-pulse">
        Loading listing information...
      </div>
    );
  }

  return (
    <div className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-emerald-700 transition mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>

      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 shadow-subtle">
        <div className="border-b border-slate-100 pb-5 mb-8">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {isEditing ? 'Edit Resource Listing' : 'List a Resource'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {isEditing
              ? 'Update the details or condition of your listing'
              : 'Share textbooks, instruments, or study materials with other students'}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Image Upload Area */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Resource Photo
            </label>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              {previewUrl ? (
                <div className="relative w-40 h-40 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute top-2 right-2 p-1.5 bg-slate-900/70 text-white rounded-full hover:bg-rose-600 transition"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="w-40 h-40 rounded-2xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 bg-slate-50 shrink-0">
                  <ImageIcon className="w-8 h-8 mb-1" />
                  <span className="text-[11px] font-medium">No photo selected</span>
                </div>
              )}

              <div className="flex-1 w-full">
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold transition">
                  <Upload className="w-4 h-4 text-emerald-600" />
                  <span>Choose Image File</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                <p className="text-[11px] text-slate-400 mt-2">
                  JPG, PNG or WEBP up to 5MB. If left blank, an educational category stock image will be provided automatically.
                </p>
              </div>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Resource Title *
            </label>
            <input
              type="text"
              placeholder="e.g. Casio fx-991EX ClassWiz Scientific Calculator"
              {...register('title')}
              className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl outline-none transition ${
                errors.title
                  ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                  : 'border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
              }`}
            />
            {errors.title && (
              <p className="text-xs text-rose-600 mt-1">{errors.title.message}</p>
            )}
          </div>

          {/* Category & Exchange Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Category *
              </label>
              <select
                {...register('category')}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
              >
                <option value="Books">Books</option>
                <option value="Notes">Notes</option>
                <option value="Electronics">Electronics</option>
                <option value="Stationery">Stationery</option>
                <option value="Lab Equipment">Lab Equipment</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Exchange Type *
              </label>
              <select
                {...register('type')}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
              >
                <option value="Borrow">Borrow (Peer will return it)</option>
                <option value="Exchange">Exchange (Item for item)</option>
                <option value="Donate">Donate (Keep permanently)</option>
              </select>
            </div>
          </div>

          {/* Condition & Academic Year */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Item Condition *
              </label>
              <select
                {...register('condition')}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
              >
                <option value="New">New (Unopened / Pristine)</option>
                <option value="Like New">Like New (Minimal or no signs of use)</option>
                <option value="Good">Good (Minor wear, completely functional)</option>
                <option value="Fair">Fair (Noticeable wear, still usable)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Relevant Academic Year *
              </label>
              <select
                {...register('academicYear')}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
              >
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="Postgraduate">Postgraduate</option>
                <option value="Any Year">Any Year / General</option>
              </select>
            </div>
          </div>

          {/* Department & Meetup Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Target Department / Branch *
              </label>
              <input
                type="text"
                placeholder="e.g. Computer Science, Mechanical, All"
                {...register('department')}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
              />
              {errors.department && (
                <p className="text-xs text-rose-600 mt-1">{errors.department.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Approximate Meetup Location *
              </label>
              <input
                type="text"
                placeholder="e.g. Central Library 2nd floor, Student Hub"
                {...register('campusLocation')}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
              />
              {errors.campusLocation && (
                <p className="text-xs text-rose-600 mt-1">{errors.campusLocation.message}</p>
              )}
            </div>
          </div>

          {/* Detailed Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Detailed Description *
            </label>
            <textarea
              rows="4"
              placeholder="Describe syllabus coverage, edition number, notes quality, included accessories, or reasons for sharing..."
              {...register('description')}
              className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl outline-none transition resize-none ${
                errors.description
                  ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                  : 'border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
              }`}
            />
            {errors.description && (
              <p className="text-xs text-rose-600 mt-1">{errors.description.message}</p>
            )}
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-5 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-xl hover:bg-slate-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition disabled:opacity-50"
            >
              {submitting
                ? 'Saving...'
                : isEditing
                ? 'Save Changes'
                : 'Publish Resource'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEditResourcePage;
