import React, { useState } from 'react';
import Checkout from './components/Checkout';
import PaymentHistory from './components/PaymentHistory';
import PaymentSuccess from './components/PaymentSuccess';
import PaymentFailed from './components/PaymentFailed';
import PaymentPending from './components/PaymentPending';

export default function App() {
  const [refreshHistory, setRefreshHistory] = useState(0);
  const [view, setView] = useState('dashboard'); // 'dashboard' | 'success' | 'failed' | 'pending'
  const [paymentContext, setPaymentContext] = useState(null);
  const MOCK_USER_ID = 'user_123';

  const handlePaymentSuccess = ({ amount, orderId, paymentId }) => {
    setPaymentContext({ amount, orderId, paymentId });
    setView('success');
    setRefreshHistory(prev => prev + 1);
  };

  const handlePaymentFailure = ({ amount, orderId, failureReason, retryHandler }) => {
    setPaymentContext({ amount, orderId, failureReason, retryHandler });
    setView('failed');
    setRefreshHistory(prev => prev + 1);
  };

  const handlePaymentPending = ({ amount, orderId }) => {
    setPaymentContext({ amount, orderId });
    setView('pending');
    setRefreshHistory(prev => prev + 1);
  };

  const handleRetry = async () => {
    const retryFn = paymentContext?.retryHandler;
    setView('dashboard');
    if (retryFn) {
      setTimeout(() => {
        retryFn();
      }, 100);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <nav className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-[95%] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">P</span>
            </div>
            <span className="text-xl font-bold text-slate-800 tracking-tight">PayFlow Integration</span>
          </div>
        </div>
      </nav>

      <div className="max-w-[95%] mx-auto px-6 py-10">
        {view === 'dashboard' && (
          <main className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4">
              <Checkout 
                userId={MOCK_USER_ID} 
                onPaymentComplete={() => setRefreshHistory(prev => prev + 1)} 
                onPaymentSuccess={handlePaymentSuccess}
                onPaymentFailure={handlePaymentFailure}
                onPaymentPending={handlePaymentPending}
              />
            </div>
            <div className="lg:col-span-8">
              <PaymentHistory userId={MOCK_USER_ID} refreshTrigger={refreshHistory} />
            </div>
          </main>
        )}

        {view === 'success' && (
          <PaymentSuccess
            amount={paymentContext?.amount}
            paymentId={paymentContext?.paymentId}
            orderId={paymentContext?.orderId}
            onBack={() => setView('dashboard')}
          />
        )}

        {view === 'failed' && (
          <PaymentFailed
            amount={paymentContext?.amount}
            orderId={paymentContext?.orderId}
            failureReason={paymentContext?.failureReason}
            onRetry={handleRetry}
            onBack={() => setView('dashboard')}
          />
        )}

        {view === 'pending' && (
          <PaymentPending
            amount={paymentContext?.amount}
            orderId={paymentContext?.orderId}
            onBack={() => setView('dashboard')}
          />
        )}
      </div>
    </div>
  );
}