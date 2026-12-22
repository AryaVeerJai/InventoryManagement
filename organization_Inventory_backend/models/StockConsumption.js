// models/StockConsumption.js
const mongoose = require("mongoose");
const stockConsumptionSchema =
new mongoose.Schema({

    item: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Item"
    },

    batch: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "InventoryBatch"
    },

    quantity: Number,

    unitPrice: Number,

    referenceType: String,

    referenceId: mongoose.Schema.Types.ObjectId

});