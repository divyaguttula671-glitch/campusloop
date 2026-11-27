import React from 'react';

export const SkeletonCard = () => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-subtle animate-pulse">
      <div className="h-48 bg-slate-200 w-full" />
      <div className="p-5 space-y-4">
        <div className="flex justify-between items-center">
          <div className="h-5 w-20 bg-slate-200 rounded-full" />
          <div className="h-5 w-16 bg-slate-200 rounded-md" />
        </div>
        <div className="space-y-2">
          <div className="h-6 w-3/4 bg-slate-200 rounded-md" />
          <div className="h-4 w-full bg-slate-200 rounded-md" />
          <div className="h-4 w-2/3 bg-slate-200 rounded-md" />
        </div>
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-slate-200 rounded-full" />
            <div className="h-4 w-24 bg-slate-200 rounded-md" />
          </div>
          <div className="h-4 w-16 bg-slate-200 rounded-md" />
        </div>
      </div>
    </div>
  );
};

export default SkeletonCard;
