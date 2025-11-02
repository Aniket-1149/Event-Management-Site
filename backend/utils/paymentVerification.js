// Razorpay integration temporarily commented out
// import Razorpay from 'razorpay';

// const razorpay = new Razorpay({
//   key_id: process.env.RAZORPAY_KEY_ID,
//   key_secret: process.env.RAZORPAY_SECRET,
// });

export const createPaymentOrder = async (amount) => {
  // Return dummy order data for now
  return {
    id: 'dummy_order_' + Date.now(),
    amount: amount * 100,
    currency: 'INR',
    status: 'created'
  };
};

export const verifyPayment = (razorpayOrderId, razorpayPaymentId, razorpaySignature) => {
  // Payment verification temporarily disabled
  // Will be implemented later with Razorpay integration
  return true; // Always return success for now
};