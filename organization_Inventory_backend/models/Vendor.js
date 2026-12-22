// models/Vendor.js
const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema({
  // Primary fields
  vendorGST: {
    type: String,
    required: [true, 'Vendor GST is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  vendorCompanyName: {
    type: String,
    required: [true, 'Vendor Company Name is required'],
    trim: true
  },
  
  // UCN - Unique Vendor Number (Auto-generated)
  uvn: {
    type: Number,
    required: true,
    unique: true,
    index: true
  },
  
  // Vendor Details
  vendorDefaultPaymentTerms: {
    type: String,
    trim: true
  },
  vendorDefaultPaymentDescription: {
    type: String,
    trim: true
  },
  vendorContactPerson: {
    type: String,
    required: [true, 'Vendor Contact Person is required'],
    trim: true
  },
  
  // Address Information
  vendorStreetAddress: {
    type: String,
    required: [true, 'Vendor Street Address is required'],
    trim: true
  },
  vendorCity: {
    type: String,
    required: [true, 'Vendor City is required'],
    trim: true
  },
  vendorState: {
    type: String,
    required: [true, 'Vendor State is required'],
    trim: true
  },
  vendorPinCode: {
    type: String,
    trim: true
  },
  vendorCountry: {
    type: String,
    required: [true, 'Vendor Country is required'],
    trim: true
  },
  vendorPhone: {
    type: String,
    required: [true, 'Vendor Phone is required'],
    trim: true
  },
  vendorEmail: {
    type: String,
    required: [true, 'Vendor Email is required'],
    lowercase: true,
    trim: true
  },
  
  // Bank Information
  vendorBankName: {
    type: String,
    trim: true
  },
  vendorBankAddress: {
    type: String,
    trim: true
  },
  vendorAccountNumber: {
    type: String,
    trim: true
  },
  vendorIFSC: {
    type: String,
    trim: true
  },
  
  // Metadata
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active'
  }
}, {
  timestamps: true
});

// Indexes
vendorSchema.index({ vendorGST: 1 }, { unique: true });
vendorSchema.index({ uvn: 1 }, { unique: true });
vendorSchema.index({ vendorCompanyName: 1 });
vendorSchema.index({ vendorEmail: 1 });
vendorSchema.index({ vendorPhone: 1 });

// Pre-save middleware to auto-generate UVN
vendorSchema.pre('save', async function(next) {
  if (this.isNew) {
    try {
      const lastVendor = await this.constructor.findOne({}, {}, { sort: { 'uvn': -1 } });
      this.uvn = lastVendor ? lastVendor.uvn + 1 : 1;
      console.log(`Generated UVN: ${this.uvn} for vendor: ${this.vendorCompanyName}`);
      next();
    } catch (error) {
      console.error('Error generating UVN:', error);
      next(error);
    }
  } else {
    next();
  }
});

// Static method to get next UVN
vendorSchema.statics.getNextUVN = async function() {
  const lastVendor = await this.findOne({}, {}, { sort: { 'uvn': -1 } });
  return lastVendor ? lastVendor.uvn + 1 : 1;
};

// Virtual field to get formatted UVN
vendorSchema.virtual('formattedUVN').get(function() {
  return `WVN-${String(this.uvn).padStart(4, '0')}`;
});

// Enable virtuals when converting to JSON
vendorSchema.set('toJSON', { virtuals: true });
vendorSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Vendor', vendorSchema);