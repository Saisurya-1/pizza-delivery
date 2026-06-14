const Inventory = require('../models/Inventory');
const getMenuItems = async (req, res) => {
  try {
    const items = await Inventory.find({ isAvailable:true, stock:{ $gt:0 } }).sort({ category:1 });
    const menu = items.reduce((acc,item) => { if(!acc[item.category]) acc[item.category]=[]; acc[item.category].push(item); return acc; }, {});
    res.json({ success:true, menu });
  } catch(err) { res.status(500).json({ success:false, message:'Server error' }); }
};
module.exports = { getMenuItems };
