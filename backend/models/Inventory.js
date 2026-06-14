const mongoose = require('mongoose');
const InventorySchema = new mongoose.Schema({
  category: { type: String, enum: ['base','sauce','cheese','veggie','meat'], required: true },
  name: { type: String, required: true, trim: true },
  stock: { type: Number, default: 100, min: 0 },
  threshold: { type: Number, default: 20 },
  price: { type: Number, required: true },
  isAvailable: { type: Boolean, default: true }
}, { timestamps: true });
module.exports = mongoose.model('Inventory', InventorySchema);
