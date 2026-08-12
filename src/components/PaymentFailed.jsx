import React from 'react';

export default function PaymentFailed({ amount, orderId, failureReason, onRetry, onBack }) {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-100 max-w-md w-full text-center">
        {/* Error Icon */}
        <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-red-50 mb-6">
          <svg className="h-12 w-12 text-red-600 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>

        <h1 className="text-3xl font-extrabold text-slate-800 mb-2">Payment Failed</h1>
        <p className="text-slate-500 mb-6 text-sm">
          Something went wrong. Your payment could not be processed.
        </p>

        {/* Failure Details Card */}
        <div className="bg-slate-50 rounded-xl p-4 mb-6 text-left text-sm text-slate-600 border border-slate-100">
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="font-medium text-slate-400">Amount</span>
            <span className="font-bold text-slate-800">₹{(amount / 100).toFixed(2)}</span>
          </div>
          {orderId && (
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="font-medium text-slate-400">Order ID</span>
              <span className="font-mono text-xs font-semibold text-slate-800">{orderId}</span>
            </div>
          )}
          <div className="flex flex-col py-2">
            <span className="font-medium text-slate-400 mb-1">Reason for Failure</span>
            <span className="text-xs font-semibold text-red-600 bg-red-50 p-2 rounded border border-red-100">
              {failureReason || 'Declined by Bank / Closed prematurely.'}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {onRetry && (
            <button
              onClick={onRetry}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-xl transition-all shadow-sm shadow-indigo-100"
            >
              Retry Payment
            </button>
          )}
          <button
            onClick={onBack}
            className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 px-6 rounded-xl transition-all"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
