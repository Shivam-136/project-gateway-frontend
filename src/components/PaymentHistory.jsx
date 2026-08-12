import React, { useEffect, useState } from 'react';
import { getPaymentHistory, loadRazorpayScript, getConfig, verifyPayment, cancelOrder, paymentFailed } from '../services/api';

export default function PaymentHistory({ userId, refreshTrigger }) {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await getPaymentHistory(userId);
      const data = res.data?.data || res.data || {};
      const history = Array.isArray(data) ? data : (data.payments || res.data?.payments || []);
      setPayments(history);
    } catch (err) {
      console.error('Error fetching history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [userId, refreshTrigger]);

  const handleRetry = async (p) => {
    try {
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) return alert('Failed to load Razorpay SDK');

      // Fetch Razorpay configuration key
      const configRes = await getConfig();
      const configData = configRes.data?.data || configRes.data || {};
      const razorpayKey = configData.key || configRes.data?.key;

      const options = {
        key: razorpayKey,
        amount: p.amount,
        currency: 'INR',
        name: 'Tech Task Store',
        description: 'Retry Payment',
        order_id: p.gatewayOrderId,
        handler: async (response) => {
          try {
            const verifyRes = await verifyPayment({
              ...response,
              orderId: p.orderId,
              userId: p.userId
            });
            const verifySuccess = verifyRes.data?.success || verifyRes.data?.data?.success;
            if (verifySuccess) {
              alert('Payment Retry Successful!');
              fetchHistory();
            }
          } catch (err) {
            alert('Payment Verification Failed');
            fetchHistory();
          }
        },
        modal: {
          ondismiss: async () => {
            try {
              await cancelOrder({ orderId: p.orderId });
              fetchHistory();
            } catch (err) {
              console.error('Error cancelling order:', err);
            }
          }
        },
        prefill: { name: 'John Doe', email: 'john@example.com', contact: '9999999999' },
        theme: { color: '#2563eb' }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', async (resp) => {
        try {
          await paymentFailed({
            orderId: p.orderId,
            userId: p.userId,
            gatewayOrderId: p.gatewayOrderId,
            gatewayPaymentId: resp.error?.metadata ? resp.error.metadata.payment_id : null,
            failureReason: resp.error?.description || 'Payment failed'
          });
          fetchHistory();
        } catch (err) {
          console.error('Error recording payment failure:', err);
        }
      });
      rzp.open();
    } catch (err) {
      console.error('Error initiating retry:', err);
      alert('Error initiating retry: ' + err.message);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
      <h2 className="text-xl font-bold mb-4">Payment History</h2>
      {loading ? (
        <p className="text-slate-500 animate-pulse">Loading history...</p>
      ) : payments.length === 0 ? (
        <p className="text-slate-500 text-center py-4">No transactions found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="p-3 rounded-tl-lg">Payment ID</th>
                <th className="p-3">Order ID</th>
                <th className="p-3">Method</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Status</th>
                <th className="p-3">Date</th>
                <th className="p-3 rounded-tr-lg text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p._id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                  <td className="p-3 font-mono text-xs">{p.gatewayPaymentId || 'N/A'}</td>
                  <td className="p-3 font-mono text-xs">{p.gatewayOrderId || 'N/A'}</td>
                  <td className="p-3 text-xs capitalize">{p.paymentMethod || 'N/A'}</td>
                  <td className="p-3 font-semibold text-slate-800">₹{(p.amount / 100).toFixed(2)}</td>
                  <td className="p-3">
                    <div className="flex flex-col">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold w-max ${
                        p.status === 'SUCCESS' ? 'bg-green-100 text-green-700' :
                        p.status === 'FAILED' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {p.status}
                      </span>
                      {p.status === 'FAILED' && p.failureReason && (
                        <span className="text-[10px] text-red-500 mt-1 max-w-[150px] truncate" title={p.failureReason}>
                          {p.failureReason}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-3 text-xs">{new Date(p.createdAt).toLocaleString()}</td>
                  <td className="p-3 text-right">
                    {(p.status === 'FAILED' || p.status === 'PENDING') && (
                      <button
                        onClick={() => handleRetry(p)}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-1 px-3 rounded transition-colors"
                      >
                        Retry
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}