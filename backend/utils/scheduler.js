const cron = require('node-cron');
const Inventory = require('../models/Inventory');
const { sendEmail, lowStockEmailTemplate } = require('./email');
const checkAndNotifyLowStock = async () => {
  try {
    const lowItems = await Inventory.find({ isAvailable: true, $expr: { $lt: ['$stock','$threshold'] } });
    if (lowItems.length > 0) {
      await sendEmail({ to: process.env.ADMIN_EMAIL, subject: `PizzaCraft Low Stock Alert - ${lowItems.length} items need restocking`, html: lowStockEmailTemplate(lowItems) });
    }
  } catch (err) { console.error('Scheduler error:', err.message); }
};
const startScheduler = () => {
  cron.schedule('0 * * * *', async () => { await checkAndNotifyLowStock(); });
  console.log('Stock check scheduler started');
};
module.exports = { startScheduler, checkAndNotifyLowStock };
