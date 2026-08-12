import React from 'react';

export default function PaymentSuccess({ amount, paymentId, orderId, onBack }) {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-100 max-w-md w-full text-center">
        {/* Animated Check Icon */}
        <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-green-50 mb-6">
          <svg className="h-12 w-12 text-green-600 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="text-3xl font-extrabold text-slate-800 mb-2">Payment Successful!</h1>
        <p className="text-slate-500 mb-6 text-sm">
          Thank you for your purchase. Your transaction was processed successfully.
        </p>

        {/* Transaction Details Card */}
        <div className="bg-slate-50 rounded-xl p-4 mb-6 text-left text-sm text-slate-600 border border-slate-100">
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="font-medium text-slate-400">Amount Paid</span>
            <span className="font-bold text-slate-800">₹{(amount / 100).toFixed(2)}</span>
          </div>
          {paymentId && (
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="font-medium text-slate-400">Payment ID</span>
              <span className="font-mono text-xs font-semibold text-slate-800">{paymentId}</span>
            </div>
          )}
          {orderId && (
            <div className="flex justify-between py-2">
              <span className="font-medium text-slate-400">Order ID</span>
              <span className="font-mono text-xs font-semibold text-slate-800">{orderId}</span>
            </div>
          )}
        </div>

        <button
          onClick={onBack}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-xl transition-all shadow-sm shadow-indigo-100"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}
