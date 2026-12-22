// models/Vendor.js
// const mongoose = require("mongoose");
// const vendorSchema = new mongoose.Schema({
//   name: String,
//   vendorCode: String,
//   email: String,
//   phone: String
// });

// module.exports = mongoose.model("Vendor", vendorSchema);


const mongoose = require("mongoose");

const vendorSchema = new mongoose.Schema(
  {
    vendorCode: {
      type: String,
      required: true,
      unique: true,
    },

    name: {
      type: String,
      required: true,
    },

    email: String,

    phone: String,

    address: String,

    gstNumber: String,

    contactPerson: String,

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "Vendor",
  vendorSchema
);