import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Compass } from 'lucide-react';

export const NotFoundPage = () => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center py-20 px-4 text-center">
      <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-2xl mb-4 shadow-sm">
        404
      </div>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
        Page Not Found
      </h1>
      <p className="text-xs sm:text-sm text-slate-500 mt-2 max-w-sm mb-6">
        The student resource or page you are looking for does not exist or has been moved.
      </p>
      <Link
        to="/resources"
        className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-2"
      >
        <Compass className="w-4 h-4" />
        Explore Resources
      </Link>
    </div>
  );
};

export default NotFoundPage;
