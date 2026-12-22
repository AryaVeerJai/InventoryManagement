// const mongoose = require("mongoose");

// const inventoryBatchSchema = new mongoose.Schema({
//   item: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "Item",
//     required: true,
//   },

//   vendor: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "Vendor",
//     default: null,
//   },

//   originalQty: {
//     type: Number,
//     required: true,
//   },

//   remainingQty: {
//     type: Number,
//     required: true,
//   },

//   unitPrice: {
//     type: Number,
//     default: 0,
//   },

//   transactionDate: {
//     type: Date,
//     required: true,
//   },

//   stockTransaction: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "StockTransaction",
//   },

// }, { timestamps: true });

// module.exports = mongoose.model(
//   "InventoryBatch",
//   inventoryBatchSchema
// );


const mongoose = require("mongoose");

const inventoryBatchSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item",
      required: true,
    },

    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      default: null,
    },

    originalQty: {
      type: Number,
      required: true,
      min: 0,
    },

    remainingQty: {
      type: Number,
      required: true,
      min: 0,
    },

    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: ["OPEN", "CLOSED"],
      default: "OPEN",
    },

    transactionDate: {
      type: Date,
      required: true,
    },

    stockTransaction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StockTransaction",
    },
    vendor_0: {
      type: Boolean,
      default: false,
    }
  },
  {
    timestamps: true,
  }
);

inventoryBatchSchema.index({
  item: 1,
  transactionDate: 1,
});

module.exports = mongoose.model(
  "InventoryBatch",
  inventoryBatchSchema
);