import axios from "axios";

const API = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api/payments`,
});

export const createOrder = (payload) => API.post("/create-order", payload);
export const verifyPayment = (payload) => API.post("/verify-payment", payload);
export const cancelOrder = (payload) => API.post("/cancel-order", payload);
export const paymentFailed = (payload) => API.post("/payment-failed", payload);
export const getConfig = () => API.get("/config");
export const getPaymentHistory = (userId) => API.get(`/history/${userId}`);

export const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};
