const mongoose = require("mongoose");

const enquiryProductSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item",
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const enquirySchema = new mongoose.Schema(
  {
    // Enquiry / Offer Details
    enquiryNumber: {
      type: String,
      required: true,
      trim: true,
    },

    offerNumber: {
      type: String,
      trim: true,
    },

    rev: {
      type: String,
      trim: true,
    },

    enquiryIncomingDate: {
      type: Date,
    },

    enquiryTenderCloseDate: {
      type: Date,
    },

    // Customer Reference
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },

    // Customer Snapshot
    // These values can be saved with the enquiry/offer
    brandName: {
      type: String,
      trim: true,
    },

    contactName: {
      type: String,
      trim: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
    },

    phone: {
      type: String,
      trim: true,
    },

    address: {
      type: String,
      trim: true,
    },

    gstNumber: {
      type: String,
      trim: true,
      uppercase: true,
    },

    // Project / Offer Information
    systemRequired: {
      type: String,
      trim: true,
    },

    offerSentDate: {
      type: Date,
    },

    projectName: {
      type: String,
      trim: true,
    },

    make: {
      type: String,
      trim: true,
    },

    consultant: {
      type: String,
      trim: true,
    },

    enquiryGeneratedBy: {
      type: String,
      trim: true,
    },

    responsible: {
      type: String,
      trim: true,
    },

    nooftimesContactedCustomer: {
      type: Number,
      default: 0,
      min: 0,
    },

    probabilityOfConversion: {
      type: String,
      enum: [
        "Low",
        "Medium",
        "High",
        "Very High",
        "Won",
        "Lost",
      ],
      default: "Low",
    },

    // Products
    products: [enquiryProductSchema],

    // Pricing
    subtotal: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    gstPercent: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },

    gstAmount: {
      type: Number,
      min: 0,
      default: 0,
    },

    grandTotal: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Enquiry", enquirySchema);