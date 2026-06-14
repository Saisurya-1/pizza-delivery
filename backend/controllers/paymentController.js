const Razorpay = require('razorpay');
const crypto = require('crypto');
const razorpay = new Razorpay({ key_id:process.env.RAZORPAY_KEY_ID, key_secret:process.env.RAZORPAY_KEY_SECRET });
const createRazorpayOrder = async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount) return res.status(400).json({ success:false, message:'Amount required' });
    const order = await razorpay.orders.create({ amount:Math.round(amount*100), currency:'INR', receipt:`receipt_${Date.now()}`, payment_capture:1 });
    res.json({ success:true, orderId:order.id, amount:order.amount, currency:order.currency, key:process.env.RAZORPAY_KEY_ID });
  } catch(err) { console.error(err); res.status(500).json({ success:false, message:'Payment failed' }); }
};
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(body).digest('hex');
    if (expected !== razorpay_signature) return res.status(400).json({ success:false, message:'Verification failed' });
    res.json({ success:true, message:'Payment verified', paymentId:razorpay_payment_id, orderId:razorpay_order_id });
  } catch(err) { res.status(500).json({ success:false, message:'Server error' }); }
};
module.exports = { createRazorpayOrder, verifyPayment };
