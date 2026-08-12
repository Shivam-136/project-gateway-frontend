import React from 'react';

export default function PaymentPending({ amount, orderId, onCheckStatus, onBack }) {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-100 max-w-md w-full text-center">
        {/* Spinner Loader Icon */}
        <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-yellow-50 mb-6">
          <svg className="h-12 w-12 text-yellow-600 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        </div>

        <h1 className="text-3xl font-extrabold text-slate-800 mb-2">Payment Pending</h1>
        <p className="text-slate-500 mb-6 text-sm">
          Your payment is currently processing. Do not close or refresh this page.
        </p>

        {/* Pending Details Card */}
        <div className="bg-slate-50 rounded-xl p-4 mb-6 text-left text-sm text-slate-600 border border-slate-100">
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="font-medium text-slate-400">Amount</span>
            <span className="font-bold text-slate-800">₹{(amount / 100).toFixed(2)}</span>
          </div>
          {orderId && (
            <div className="flex justify-between py-2">
              <span className="font-medium text-slate-400">Order ID</span>
              <span className="font-mono text-xs font-semibold text-slate-800">{orderId}</span>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3">
          {onCheckStatus && (
            <button
              onClick={onCheckStatus}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-xl transition-all shadow-sm shadow-indigo-100"
            >
              Refresh Status
            </button>
          )}
          <button
            onClick={onBack}
            className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 px-6 rounded-xl transition-all"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
