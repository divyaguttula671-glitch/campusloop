import React, { useState } from 'react';
import { X, Send, Calendar, Repeat, Gift, AlertCircle } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const RequestModal = ({ resource, isOpen, onClose, onSuccess }) => {
  const [message, setMessage] = useState('');
  const [borrowDurationDays, setBorrowDurationDays] = useState(7);
  const [proposedExchangeItem, setProposedExchangeItem] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !resource) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const payload = {
        resourceId: resource._id,
        message: message.trim(),
        borrowDurationDays: resource.type === 'Borrow' ? Number(borrowDurationDays) : undefined,
        proposedExchangeItem: resource.type === 'Exchange' ? proposedExchangeItem.trim() : undefined,
      };

      const res = await api.post('/requests', payload);
      if (res.success) {
        toast.success('Exchange request submitted to the owner!');
        if (onSuccess) onSuccess(res.request);
        onClose();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={submitting}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            {resource.type === 'Borrow' && <Calendar className="w-5 h-5" />}
            {resource.type === 'Exchange' && <Repeat className="w-5 h-5" />}
            {resource.type === 'Donate' && <Gift className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Request to {resource.type}
            </h2>
            <p className="text-xs text-slate-500 truncate max-w-xs">
              "{resource.title}"
            </p>
          </div>
        </div>

        {/* Resource info summary */}
        <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/60 mb-5 text-xs text-slate-600 flex justify-between items-center">
          <div>
            <span className="font-semibold text-slate-800">Owner:</span> {resource.owner?.name} ({resource.owner?.college})
          </div>
          <span className="bg-white px-2 py-0.5 rounded border border-slate-200 font-medium text-emerald-700">
            {resource.condition} Condition
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Borrow Specific Input */}
          {resource.type === 'Borrow' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Borrowing Duration: <span className="text-emerald-700 font-bold">{borrowDurationDays} Days</span>
              </label>
              <input
                type="range"
                min="1"
                max="30"
                value={borrowDurationDays}
                onChange={(e) => setBorrowDurationDays(e.target.value)}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
              />
              <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                <span>1 Day</span>
                <span>2 Weeks</span>
                <span>30 Days</span>
              </div>
            </div>
          )}

          {/* Exchange Specific Input */}
          {resource.type === 'Exchange' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                What item do you offer in exchange? *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Engineering Physics textbook by Gaur & Gupta"
                value={proposedExchangeItem}
                onChange={(e) => setProposedExchangeItem(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
              />
            </div>
          )}

          {/* Message Textarea */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Message to {resource.owner?.name?.split(' ')[0] || 'Owner'} (Optional)
            </label>
            <textarea
              rows="3"
              maxLength="500"
              placeholder="Hi, I'm preparing for my upcoming semester exam. Could we meet at the library to exchange?"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition resize-none"
            />
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-xl hover:bg-slate-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition flex items-center gap-2 disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Send Request'}
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RequestModal;
