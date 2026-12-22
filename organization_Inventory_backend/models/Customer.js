// const mongoose = require('mongoose');

// const customerSchema = new mongoose.Schema({
//   // Primary fields
//   customerGST: {
//     type: String,
//     required: [true, 'Customer GST is required'],
//     unique: true,
//     uppercase: true,
//     trim: true
//   },
//   customerLegalName: {
//     type: String,
//     required: [true, 'Customer Legal Name is required'],
//     trim: true
//   },
//   ucn:{
//     type: Number,
//     required: true
//   },
  
//   // Billing information
//   billingDept: String,
//   billingStreetAddress: String,
//   billingCity: String,
//   billingState: String,
//   billingPinCode: String,
//   billingCountry: String,
//   billingPhoneNumber: String,
//   billingEmail: {
//     type: String,
//     required: [true, 'Billing Email is required'],
//     lowercase: true,
//     trim: true
//   },
//   billingGST: String,
//   billingContactName: {
//     type: String,
//     required: [true, 'Billing Contact Name is required'],
//     trim: true
//   },
  
//   // Delivery information
//   deliveryCompany: String,
//   deliveryDept: String,
//   deliveryStreetAddress: String,
//   deliveryCity: String,
//   deliveryState: String,
//   deliveryPin: String,
//   deliveryCountry: String,
//   deliveryPhoneNumber: String,
//   deliveryEmail: String,
//   deliveryGST: String,
//   deliveryContactName: String,
  
//   // Metadata
//   status: {
//     type: String,
//     enum: ['active', 'inactive', 'suspended'],
//     default: 'active'
//   },
//   createdAt: {
//     type: Date,
//     default: Date.now
//   },
//   updatedAt: {
//     type: Date,
//     default: Date.now
//   }
// }, {
//   timestamps: true
// });

// // Index for better search performance
// customerSchema.index({ customerGST: 1 });
// customerSchema.index({ customerLegalName: 1 });
// customerSchema.index({ billingEmail: 1 });

// module.exports = mongoose.model('Customer', customerSchema);

const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  // Primary fields
  customerGST: {
    type: String,
    required: [true, 'Customer GST is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  customerLegalName: {
    type: String,
    required: [true, 'Customer Legal Name is required'],
    trim: true
  },
  
  // UCN - Unique Customer Number (Auto-generated)
  ucn: {
    type: Number,
    required: true,
    unique: true,
    index: true
  },
  
  // Billing information
  billingDept: String,
  billingStreetAddress: String,
  billingCity: String,
  billingState: String,
  billingPinCode: String,
  billingCountry: String,
  billingPhoneNumber: String,
  billingEmail: {
    type: String,
    required: [true, 'Billing Email is required'],
    lowercase: true,
    trim: true
  },
  billingGST: String,
  billingContactName: {
    type: String,
    required: [true, 'Billing Contact Name is required'],
    trim: true
  },
  
  // Delivery information
  deliveryCompany: String,
  deliveryDept: String,
  deliveryStreetAddress: String,
  deliveryCity: String,
  deliveryState: String,
  deliveryPin: String,
  deliveryCountry: String,
  deliveryPhoneNumber: String,
  deliveryEmail: String,
  deliveryGST: String,
  deliveryContactName: String,
  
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
customerSchema.index({ customerGST: 1 }, { unique: true });
customerSchema.index({ ucn: 1 }, { unique: true });
customerSchema.index({ customerLegalName: 1 });
customerSchema.index({ billingEmail: 1 });
customerSchema.index({ billingPhoneNumber: 1 });

// Pre-save middleware to auto-generate UCN
customerSchema.pre('save', async function(next) {
  // Only generate UCN if it's a new document (not updating)
  if (this.isNew) {
    try {
      // Find the maximum UCN in the collection
      const lastCustomer = await this.constructor.findOne({}, {}, { sort: { 'ucn': -1 } });
      
      // If there's a last customer, increment by 1, otherwise start from 1
      this.ucn = lastCustomer ? lastCustomer.ucn + 1 : 1;
      
      console.log(`Generated UCN: ${this.ucn} for customer: ${this.customerLegalName}`);
      next();
    } catch (error) {
      console.error('Error generating UCN:', error);
      next(error);
    }
  } else {
    // For updates, don't change the UCN
    next();
  }
});

// Pre-validate middleware to ensure UCN is always present
customerSchema.pre('validate', function(next) {
  if (this.isNew && !this.ucn) {
    // If UCN is not set for some reason, generate it now
    this.constructor.findOne({}, {}, { sort: { 'ucn': -1 } })
      .then(lastCustomer => {
        this.ucn = lastCustomer ? lastCustomer.ucn + 1 : 1;
        next();
      })
      .catch(error => {
        next(error);
      });
  } else {
    next();
  }
});

// Static method to get next UCN
customerSchema.statics.getNextUCN = async function() {
  const lastCustomer = await this.findOne({}, {}, { sort: { 'ucn': -1 } });
  return lastCustomer ? lastCustomer.ucn + 1 : 1;
};

// Virtual field to get formatted UCN (e.g., CUST-0001)
customerSchema.virtual('formattedUCN').get(function() {
  return `CUST-${String(this.ucn).padStart(4, '0')}`;
});

// Enable virtuals when converting to JSON
customerSchema.set('toJSON', { virtuals: true });
customerSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Customer', customerSchema);