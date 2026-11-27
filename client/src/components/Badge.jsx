import React from 'react';

export const Badge = ({ children, variant = 'default', size = 'sm', className = '' }) => {
  const baseClasses = 'inline-flex items-center font-medium rounded-full';

  const sizeClasses = {
    xs: 'px-2 py-0.5 text-xs',
    sm: 'px-2.5 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
  };

  const variantClasses = {
    default: 'bg-slate-100 text-slate-700 border border-slate-200',
    primary: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    borrow: 'bg-emerald-100 text-emerald-800 border border-emerald-300',
    exchange: 'bg-blue-100 text-blue-800 border border-blue-200',
    donate: 'bg-amber-100 text-amber-800 border border-amber-200',
    available: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
    borrowed: 'bg-amber-100 text-amber-800 border border-amber-200',
    reserved: 'bg-purple-100 text-purple-800 border border-purple-200',
    completed: 'bg-slate-100 text-slate-800 border border-slate-300',
    danger: 'bg-rose-100 text-rose-800 border border-rose-200',
  };

  return (
    <span
      className={`${baseClasses} ${sizeClasses[size] || sizeClasses.sm} ${
        variantClasses[variant] || variantClasses.default
      } ${className}`}
    >
      {children}
    </span>
  );
};

export const TypeBadge = ({ type }) => {
  const map = {
    Borrow: { variant: 'borrow', label: 'Borrow' },
    Exchange: { variant: 'exchange', label: 'Exchange' },
    Donate: { variant: 'donate', label: 'Free Donation' },
  };
  const config = map[type] || { variant: 'default', label: type };
  return <Badge variant={config.variant}>{config.label}</Badge>;
};

export const AvailabilityBadge = ({ status }) => {
  const map = {
    Available: { variant: 'available', label: 'Available' },
    Reserved: { variant: 'reserved', label: 'Reserved' },
    Borrowed: { variant: 'borrowed', label: 'Currently Borrowed' },
    Completed: { variant: 'completed', label: 'Completed' },
    Unavailable: { variant: 'danger', label: 'Unavailable' },
  };
  const config = map[status] || { variant: 'default', label: status };
  return <Badge variant={config.variant}>{config.label}</Badge>;
};

export const ConditionBadge = ({ condition }) => {
  const map = {
    New: 'bg-teal-50 text-teal-700 border border-teal-200',
    'Like New': 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    Good: 'bg-blue-50 text-blue-700 border border-blue-200',
    Fair: 'bg-slate-100 text-slate-600 border border-slate-200',
  };
  const custom = map[condition] || 'bg-slate-100 text-slate-700';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${custom}`}>
      {condition}
    </span>
  );
};

export default Badge;
