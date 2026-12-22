// models/Item.js

// models/Item.js
const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({
  uin: {
    type: Number,
    unique: true,
  },
  name: { 
    type: String, 
    required: true 
  },
  image: {
    type: String,
    default: null,
  },
  type: {
    type: String,
    enum: ["PART", "SUBASSEMBLY", "ASSEMBLY"],
    required: true
  },
  value: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  // Vendor fields
  vendor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vendor',
    required: true
  },
  vendorName: {
    type: String,
    required: true
  },
  currency: {
    type: String,
    required: true
  },
  // Cost fields
  costAt1: {
    type: Number,
    required: true,
    min: 0
  },
  costAt10: {
    type: Number,
    required: true,
    min: 0
  },
  costAt100: {
    type: Number,
    required: true,
    min: 0
  },
  costAt1000: {
    type: Number,
    required: true,
    min: 0
  },
  uom: {
    type: String,
    required: true
  },
  // Remove
  invNumber: { 
    type: String, 
    required: true, 
    unique: true 
  },


  attributes: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  }

}, { timestamps: true });

// Index for better query performance
itemSchema.index({ vendor: 1 });
itemSchema.index({ type: 1 });
itemSchema.index({ invNumber: 1 });

module.exports = mongoose.model("Item", itemSchema);

// const mongoose = require("mongoose");

// const itemSchema = new mongoose.Schema({
//   name: { type: String, required: true },
//   type: {
//     type: String,
//     enum: ["PART", "SUBASSEMBLY", "ASSEMBLY"],
//     required: true
//   },
//   image: {
//     type: String,
//     default: null,
//   },
//   invNumber: { type: String, required: true, unique: true },
//   uin: {
//     type: Number,
//     unique: true,
//   },

//   attributes: {
//     type: Map,
//     of: mongoose.Schema.Types.Mixed
//   }

// }, { timestamps: true });

// module.exports = mongoose.model("Item", itemSchema);