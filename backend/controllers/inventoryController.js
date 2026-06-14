const Inventory = require('../models/Inventory');
const DEFAULT_ITEMS = [
  { category:'base', name:'Classic Thin Crust', price:50, stock:100, threshold:20 },
  { category:'base', name:'Thick Crust', price:60, stock:100, threshold:20 },
  { category:'base', name:'Whole Wheat', price:70, stock:100, threshold:20 },
  { category:'base', name:'Gluten Free', price:90, stock:100, threshold:20 },
  { category:'base', name:'Cheese Burst Base', price:80, stock:100, threshold:20 },
  { category:'sauce', name:'Tomato Marinara', price:30, stock:100, threshold:20 },
  { category:'sauce', name:'BBQ Sauce', price:35, stock:100, threshold:20 },
  { category:'sauce', name:'Pesto', price:40, stock:100, threshold:20 },
  { category:'sauce', name:'Alfredo', price:40, stock:100, threshold:20 },
  { category:'sauce', name:'Buffalo', price:35, stock:100, threshold:20 },
  { category:'cheese', name:'Mozzarella', price:50, stock:100, threshold:20 },
  { category:'cheese', name:'Cheddar', price:55, stock:100, threshold:20 },
  { category:'cheese', name:'Parmesan', price:60, stock:100, threshold:20 },
  { category:'cheese', name:'Vegan Cheese', price:65, stock:100, threshold:20 },
  { category:'cheese', name:'Extra Cheese Blend', price:70, stock:100, threshold:20 },
  { category:'veggie', name:'Bell Peppers', price:20, stock:100, threshold:20 },
  { category:'veggie', name:'Mushrooms', price:25, stock:100, threshold:20 },
  { category:'veggie', name:'Olives', price:20, stock:100, threshold:20 },
  { category:'veggie', name:'Onions', price:15, stock:100, threshold:20 },
  { category:'veggie', name:'Tomatoes', price:15, stock:100, threshold:20 },
  { category:'veggie', name:'Corn', price:20, stock:100, threshold:20 },
  { category:'veggie', name:'Jalapenos', price:25, stock:100, threshold:20 },
  { category:'veggie', name:'Spinach', price:20, stock:100, threshold:20 },
  { category:'meat', name:'Pepperoni', price:60, stock:100, threshold:20 },
  { category:'meat', name:'Chicken', price:70, stock:100, threshold:20 },
  { category:'meat', name:'Beef', price:75, stock:100, threshold:20 },
  { category:'meat', name:'Bacon', price:65, stock:100, threshold:20 }
];
const seedInventory = async () => {
  const count = await Inventory.countDocuments();
  if (count === 0) { await Inventory.insertMany(DEFAULT_ITEMS); console.log('Inventory seeded'); }
};
const getInventory = async (req, res) => {
  try {
    const items = await Inventory.find({ isAvailable:true }).sort({ category:1 });
    const grouped = items.reduce((acc,item) => { if(!acc[item.category]) acc[item.category]=[]; acc[item.category].push(item); return acc; }, {});
    res.json({ success:true, inventory:grouped, all:items });
  } catch(err) { res.status(500).json({ success:false, message:'Server error' }); }
};
const updateStock = async (req, res) => {
  try {
    const { stock, threshold, price } = req.body;
    const item = await Inventory.findByIdAndUpdate(req.params.id, { ...(stock!==undefined&&{stock}), ...(threshold!==undefined&&{threshold}), ...(price!==undefined&&{price}) }, { new:true });
    if (!item) return res.status(404).json({ success:false, message:'Not found' });
    res.json({ success:true, item });
  } catch(err) { res.status(500).json({ success:false, message:'Server error' }); }
};
const addItem = async (req, res) => {
  try {
    const item = await Inventory.create(req.body);
    res.status(201).json({ success:true, item });
  } catch(err) { res.status(400).json({ success:false, message:err.message }); }
};
const deleteItem = async (req, res) => {
  try {
    const item = await Inventory.findByIdAndUpdate(req.params.id, { isAvailable:false }, { new:true });
    if (!item) return res.status(404).json({ success:false, message:'Not found' });
    res.json({ success:true, message:'Item removed' });
  } catch(err) { res.status(500).json({ success:false, message:'Server error' }); }
};
module.exports = { getInventory, updateStock, addItem, deleteItem, seedInventory };
