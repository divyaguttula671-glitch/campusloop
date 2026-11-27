import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { BookOpen, UserPlus, Lock, Mail, User, School, BookMarked } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Full name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Please confirm your password'),
    college: z.string().min(2, 'College name is required'),
    department: z.string().min(2, 'Department / branch is required'),
    academicYear: z.enum([
      '1st Year',
      '2nd Year',
      '3rd Year',
      '4th Year',
      'Postgraduate',
      'Faculty/Other',
    ]),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const RegisterPage = () => {
  const { register: registerAuth } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      college: 'Apex University of Technology',
      department: 'Computer Science & Engineering',
      academicYear: '1st Year',
    },
  });

  const onSubmit = async (data) => {
    setSubmitting(true);
    const res = await registerAuth(data);
    setSubmitting(false);
    if (res?.success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-xl w-full space-y-6">
        {/* Header */}
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 mb-4 group">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-2xl text-slate-900">
              Campus<span className="text-emerald-600">Loop</span>
            </span>
          </Link>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Create your student account
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Connect with peers and start sharing educational resources
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200/80 shadow-subtle">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="e.g. Maya Iyer"
                  {...register('name')}
                  className={`w-full pl-9 pr-3.5 py-2.5 text-xs sm:text-sm bg-white border rounded-xl outline-none transition ${
                    errors.name ? 'border-rose-400' : 'border-slate-300 focus:border-emerald-500'
                  }`}
                />
              </div>
              {errors.name && (
                <p className="text-xs text-rose-600 mt-1">{errors.name.message}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="maya.iyer@campus.edu"
                  {...register('email')}
                  className={`w-full pl-9 pr-3.5 py-2.5 text-xs sm:text-sm bg-white border rounded-xl outline-none transition ${
                    errors.email ? 'border-rose-400' : 'border-slate-300 focus:border-emerald-500'
                  }`}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>
              )}
            </div>

            {/* College */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                College or University *
              </label>
              <div className="relative">
                <School className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="e.g. Apex University of Technology"
                  {...register('college')}
                  className={`w-full pl-9 pr-3.5 py-2.5 text-xs sm:text-sm bg-white border rounded-xl outline-none transition ${
                    errors.college ? 'border-rose-400' : 'border-slate-300 focus:border-emerald-500'
                  }`}
                />
              </div>
              {errors.college && (
                <p className="text-xs text-rose-600 mt-1">{errors.college.message}</p>
              )}
            </div>

            {/* Department & Academic Year */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Department / Branch *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Computer Science & Eng"
                  {...register('department')}
                  className={`w-full px-3.5 py-2.5 text-xs sm:text-sm bg-white border rounded-xl outline-none transition ${
                    errors.department ? 'border-rose-400' : 'border-slate-300 focus:border-emerald-500'
                  }`}
                />
                {errors.department && (
                  <p className="text-xs text-rose-600 mt-1">{errors.department.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Academic Year *
                </label>
                <select
                  {...register('academicYear')}
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl outline-none focus:border-emerald-500"
                >
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                  <option value="Postgraduate">Postgraduate</option>
                  <option value="Faculty/Other">Faculty / Other</option>
                </select>
              </div>
            </div>

            {/* Password & Confirm */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    {...register('password')}
                    className={`w-full pl-9 pr-3.5 py-2.5 text-xs sm:text-sm bg-white border rounded-xl outline-none transition ${
                      errors.password ? 'border-rose-400' : 'border-slate-300 focus:border-emerald-500'
                    }`}
                  />
                </div>
                {errors.password && (
                  <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Confirm Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    {...register('confirmPassword')}
                    className={`w-full pl-9 pr-3.5 py-2.5 text-xs sm:text-sm bg-white border rounded-xl outline-none transition ${
                      errors.confirmPassword ? 'border-rose-400' : 'border-slate-300 focus:border-emerald-500'
                    }`}
                  />
                </div>
                {errors.confirmPassword && (
                  <p className="text-xs text-rose-600 mt-1">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <UserPlus className="w-4 h-4" />
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-emerald-700 hover:underline">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
