import React, { useState } from 'react';
import { createOrder, verifyPayment, loadRazorpayScript, cancelOrder, paymentFailed } from '../services/api';

const PRODUCT = { id: 'item_1', name: 'React.js & Node.js Masterclass', price: 999 };

export default function Checkout({ userId, onPaymentComplete, onPaymentSuccess, onPaymentFailure, onPaymentPending }) {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const handlePayment = async () => {
    setLoading(true);
    setStatus({ type: 'info', msg: 'Initializing...' });

    const isLoaded = await loadRazorpayScript();
    if (!isLoaded) {
      setLoading(false);
      return setStatus({ type: 'error', msg: 'Failed to load Razorpay SDK.' });
    }

    try {
      const res = await createOrder({ userId, items: [{ itemId: PRODUCT.id, quantity: 1 }] });
      const orderData = res.data?.data || res.data || {};
      const key = orderData.key || res.data?.key;
      const amount = orderData.amount || res.data?.amount;
      const currency = orderData.currency || res.data?.currency || 'INR';
      const gatewayOrderId = orderData.gatewayOrderId || res.data?.gatewayOrderId;
      const orderId = orderData.orderId || res.data?.orderId;

      if (!gatewayOrderId || !key) {
        setLoading(false);
        return setStatus({ type: 'error', msg: res.data?.message || 'Failed to create order on server.' });
      }

      const options = {
        key: key,
        amount: amount,
        currency: currency,
        name: 'Tech Task Store',
        description: PRODUCT.name,
        order_id: gatewayOrderId,
        handler: async (response) => {
          setStatus({ type: 'info', msg: 'Verifying payment...' });
          try {
            const verifyRes = await verifyPayment({ ...response, orderId, userId });
            const verifySuccess = verifyRes.data?.success || verifyRes.data?.data?.success;
            if (verifySuccess) {
              setStatus({ type: 'success', msg: 'Payment Successful!' });
              onPaymentComplete();
              if (onPaymentSuccess) {
                onPaymentSuccess({
                  amount: amount,
                  orderId: orderId,
                  paymentId: response.razorpay_payment_id
                });
              }
            } else {
              throw new Error(verifyRes.data?.message || 'Verification failed');
            }
          } catch (err) {
            setStatus({ type: 'error', msg: 'Payment Verification Failed' });
            if (onPaymentFailure) {
              onPaymentFailure({
                amount: amount,
                orderId: orderId,
                failureReason: err.response?.data?.message || err.message,
                retryHandler: handlePayment
              });
            }
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: async () => {
            setLoading(false);
            setStatus({ type: 'error', msg: 'Payment Cancelled.' });
            try {
              await cancelOrder({ orderId });
              onPaymentComplete();
              if (onPaymentFailure) {
                onPaymentFailure({
                  amount: amount,
                  orderId: orderId,
                  failureReason: 'Payment Cancelled by User',
                  retryHandler: handlePayment
                });
              }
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
        setLoading(false);
        setStatus({ type: 'error', msg: resp.error?.description || 'Payment Failed' });
        try {
          await paymentFailed({
            orderId: orderId,
            userId,
            gatewayOrderId: gatewayOrderId,
            gatewayPaymentId: resp.error?.metadata ? resp.error.metadata.payment_id : null,
            failureReason: resp.error?.description || 'Payment failed'
          });
          onPaymentComplete();
          if (onPaymentFailure) {
            onPaymentFailure({
              amount: amount,
              orderId: orderId,
              failureReason: resp.error?.description || 'Payment failed',
              retryHandler: handlePayment
            });
          }
        } catch (err) {
          console.error('Error recording payment failure:', err);
        }
      });
      rzp.open();
    } catch (err) {
      setLoading(false);
      const errMsg = err.response?.data?.message || err.message || 'Error creating order';
      setStatus({ type: 'error', msg: errMsg });
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
      <h2 className="text-xl font-bold mb-4">Checkout</h2>
      <div className="bg-slate-50 border-l-4 border-blue-600 p-4 mb-6 rounded-r">
        <h3 className="font-semibold text-lg">{PRODUCT.name}</h3>
        <p className="text-slate-600 mt-1">Complete Full-Stack Payment Integration Course</p>
        <p className="text-xl font-bold mt-3 text-slate-800">₹{PRODUCT.price}.00</p>
      </div>

      <button
        onClick={handlePayment}
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:bg-blue-300"
      >
        {loading ? 'Processing...' : 'Pay Now'}
      </button>

      {status && (
        <div className={`mt-4 p-3 rounded-lg font-medium text-sm ${
          status.type === 'success' ? 'bg-green-100 text-green-700' : 
          status.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
        }`}>
          {status.msg}
        </div>
      )}
    </div>
  );
}