const mongoose = require('mongoose');
const OrderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderNumber: { type: String, unique: true },
  pizza: {
    base: { type: String, required: true },
    sauce: { type: String, required: true },
    cheese: { type: String, required: true },
    veggies: [{ type: String }],
    meat: [{ type: String }]
  },
  price: { type: Number, required: true },
  status: { type: String, enum: ['Order Placed','Order Received','In the Kitchen','Sent to Delivery'], default: 'Order Placed' },
  paymentId: { type: String, default: '' },
  paymentStatus: { type: String, enum: ['Pending','Paid','Failed'], default: 'Pending' },
  razorpayOrderId: { type: String, default: '' }
}, { timestamps: true });
OrderSchema.pre('save', function(next) {
  if (!this.orderNumber) this.orderNumber = 'PZ-' + Date.now();
  next();
});
module.exports = mongoose.model('Order', OrderSchema);
