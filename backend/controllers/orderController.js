const Order = require('../models/Order');
const Inventory = require('../models/Inventory');
const { checkAndNotifyLowStock } = require('../utils/scheduler');
const { sendEmail, orderStatusTemplate } = require('../utils/email');
const createOrder = async (req, res) => {
  try {
    const { pizza, razorpayOrderId, paymentId } = req.body;
    const { base, sauce, cheese, veggies=[], meat=[] } = pizza;
    if (!base||!sauce||!cheese) return res.status(400).json({ success:false, message:'Base, sauce, cheese required' });
    let totalPrice = 50;
    const allItems = [base, sauce, cheese, ...veggies, ...meat];
    for (const itemName of allItems) {
      const inv = await Inventory.findOne({ name:itemName, isAvailable:true });
      if (inv) { totalPrice += inv.price; inv.stock = Math.max(0, inv.stock-1); await inv.save(); }
    }
    const order = await Order.create({ user:req.user._id, pizza, price:totalPrice, razorpayOrderId:razorpayOrderId||'', paymentId:paymentId||'', paymentStatus:paymentId?'Paid':'Pending', status:'Order Placed' });
    await checkAndNotifyLowStock();
    res.status(201).json({ success:true, order });
  } catch(err) { console.error(err); res.status(500).json({ success:false, message:'Server error' }); }
};
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user:req.user._id }).sort({ createdAt:-1 });
    res.json({ success:true, orders });
  } catch(err) { res.status(500).json({ success:false, message:'Server error' }); }
};
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user','name email');
    if (!order) return res.status(404).json({ success:false, message:'Not found' });
    res.json({ success:true, order });
  } catch(err) { res.status(500).json({ success:false, message:'Server error' }); }
};
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate('user','name email').sort({ createdAt:-1 });
    res.json({ success:true, orders });
  } catch(err) { res.status(500).json({ success:false, message:'Server error' }); }
};
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const valid = ['Order Placed','Order Received','In the Kitchen','Sent to Delivery'];
    if (!valid.includes(status)) return res.status(400).json({ success:false, message:'Invalid status' });
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new:true }).populate('user','name email');
    if (!order) return res.status(404).json({ success:false, message:'Not found' });
    await sendEmail({ to:order.user.email, subject:`PizzaCraft - Order #${order.orderNumber} Update`, html:orderStatusTemplate(order.user.name, order.orderNumber, status) });
    res.json({ success:true, order });
  } catch(err) { res.status(500).json({ success:false, message:'Server error' }); }
};
const getAdminStats = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const pendingOrders = await Order.countDocuments({ status:{ $ne:'Sent to Delivery' } });
    const today = new Date(); today.setHours(0,0,0,0);
    const todayOrders = await Order.find({ createdAt:{ $gte:today } });
    const revenueToday = todayOrders.reduce((s,o)=>s+o.price, 0);
    const lowStockItems = await Inventory.countDocuments({ isAvailable:true, $expr:{ $lt:['$stock','$threshold'] } });
    const statusCounts = await Order.aggregate([{ $group:{ _id:'$status', count:{ $sum:1 } } }]);
    res.json({ success:true, stats:{ totalOrders, pendingOrders, revenueToday, lowStockItems, statusCounts } });
  } catch(err) { res.status(500).json({ success:false, message:'Server error' }); }
};
module.exports = { createOrder, getMyOrders, getOrderById, getAllOrders, updateOrderStatus, getAdminStats };
