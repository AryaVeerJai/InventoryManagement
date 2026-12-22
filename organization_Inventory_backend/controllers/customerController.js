const Customer = require("../models/Customer");

// Helper function to validate GST number - UPDATED
const validateGST = (gst) => {
  if (!gst) return true; // Optional field
  
  const cleanGST = gst.toString().toUpperCase().trim();
  
  // Allow test GST numbers (GST001, GST002, etc.)
  if (/^GST\d{3}$/.test(cleanGST)) {
    return true;
  }
  
  // Allow simple GST numbers for testing
  if (/^GST\d{3,6}$/.test(cleanGST)) {
    return true;
  }
  
  // Standard GST regex for Indian GST numbers
  // Format: 2 digits, 5 letters, 4 digits, 1 letter, 1 alphanumeric, Z, 1 alphanumeric
  const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  return gstRegex.test(cleanGST);
};

// Helper function to validate email
const validateEmail = (email) => {
  if (!email) return true; // Optional field
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Helper function to validate phone number - UPDATED
const validatePhone = (phone) => {
  if (!phone) return true; // Optional field
  // Allow various phone formats
  const cleanPhone = phone.toString().replace(/[\s\-()]/g, '');
  const phoneRegex = /^[0-9]{10,15}$/;
  return phoneRegex.test(cleanPhone);
};

// Helper function to validate PIN code - UPDATED
const validatePinCode = (pin) => {
  if (!pin) return true; // Optional field
  const cleanPin = pin.toString().replace(/\s/g, '');
  const pinRegex = /^[0-9]{5,6}$/;
  return pinRegex.test(cleanPin);
};

// Helper function to validate customer data - UPDATED with better error messages
const validateCustomerData = (data) => {
  const errors = {};

  // Required fields validation
  if (!data.customerGST || data.customerGST.toString().trim() === '') {
    errors.customerGST = 'Customer GST is required';
  } else if (!validateGST(data.customerGST)) {
    errors.customerGST = 'Invalid GST format. Use format: 22AAAAA0000A1Z5 or GST001 for testing';
  }

  if (!data.customerLegalName || data.customerLegalName.toString().trim() === '') {
    errors.customerLegalName = 'Customer Legal Name is required';
  }

  if (!data.billingEmail || data.billingEmail.toString().trim() === '') {
    errors.billingEmail = 'Billing Email is required';
  } else if (!validateEmail(data.billingEmail)) {
    errors.billingEmail = 'Invalid billing email format';
  }

  if (!data.billingContactName || data.billingContactName.toString().trim() === '') {
    errors.billingContactName = 'Billing Contact Name is required';
  }

  // Optional fields validation
  if (data.billingPhoneNumber && !validatePhone(data.billingPhoneNumber)) {
    errors.billingPhoneNumber = 'Invalid billing phone number (must be 10-15 digits)';
  }

  if (data.billingPinCode && !validatePinCode(data.billingPinCode)) {
    errors.billingPinCode = 'Invalid billing PIN code (must be 5-6 digits)';
  }

  if (data.billingGST && !validateGST(data.billingGST)) {
    errors.billingGST = 'Invalid billing GST format';
  }

  if (data.deliveryPhoneNumber && !validatePhone(data.deliveryPhoneNumber)) {
    errors.deliveryPhoneNumber = 'Invalid delivery phone number (must be 10-15 digits)';
  }

  if (data.deliveryPin && !validatePinCode(data.deliveryPin)) {
    errors.deliveryPin = 'Invalid delivery PIN code (must be 5-6 digits)';
  }

  if (data.deliveryEmail && !validateEmail(data.deliveryEmail)) {
    errors.deliveryEmail = 'Invalid delivery email format';
  }

  if (data.deliveryGST && !validateGST(data.deliveryGST)) {
    errors.deliveryGST = 'Invalid delivery GST format';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors: errors
  };
};


// Bulk create customers - UPDATED with UCN support
exports.bulkCreateCustomers = async (req, res) => {
  try {
    console.log('Received bulk upload request');
    
    let customers = req.body;

    if (!Array.isArray(customers)) {
      if (customers.customers) {
        customers = customers.customers;
      } else {
        customers = [customers];
      }
    }

    console.log(`Processing ${customers.length} customers`);

    if (!customers || !Array.isArray(customers) || customers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of customers'
      });
    }

    if (customers.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Maximum 1000 customers can be uploaded at once'
      });
    }

    // Get the next UCN for bulk upload
    const lastCustomer = await Customer.findOne({}, {}, { sort: { 'ucn': -1 } });
    let nextUCN = lastCustomer ? lastCustomer.ucn + 1 : 1;

    const validationErrors = [];
    const duplicateErrors = [];
    const validCustomers = [];

    // Validate each customer and assign UCN
    for (let i = 0; i < customers.length; i++) {
      const customer = customers[i];
      const rowNumber = i + 1;
      
      // Assign UCN for bulk upload
      customer.ucn = nextUCN++;
      
      // Validate data
      const validation = validateCustomerData(customer);
      if (!validation.isValid) {
        validationErrors.push({
          row: rowNumber,
          errors: validation.errors
        });
        console.log(`Row ${rowNumber} has errors:`, validation.errors);
      } else {
        validCustomers.push(customer);
        console.log(`Row ${rowNumber} is valid with UCN: ${customer.ucn}`);
      }
    }

    console.log(`Valid customers: ${validCustomers.length}, Errors: ${validationErrors.length}`);

    if (validCustomers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'All rows have validation errors',
        validationErrors: validationErrors,
        validCount: 0,
        totalCount: customers.length
      });
    }

    // Check for duplicates in database (GST)
    const allGSTs = validCustomers
      .map(c => c.customerGST)
      .filter(g => g && g.toString().trim() !== '');
    
    let existingGSTSet = new Set();
    
    if (allGSTs.length > 0) {
      const existingCustomers = await Customer.find({
        customerGST: { $in: allGSTs }
      });
      existingGSTSet = new Set(existingCustomers.map(c => c.customerGST));
    }

    // Filter out duplicates
    const finalValidCustomers = validCustomers.filter(c => {
      if (c.customerGST && existingGSTSet.has(c.customerGST)) {
        duplicateErrors.push({
          row: validCustomers.indexOf(c) + 1,
          customerGST: c.customerGST,
          message: 'GST already exists in database'
        });
        return false;
      }
      return true;
    });

    console.log(`Final valid customers after duplicate check: ${finalValidCustomers.length}`);

    if (finalValidCustomers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'All customers have duplicate GST or validation errors',
        validationErrors: validationErrors,
        duplicateErrors: duplicateErrors
      });
    }

    // Create valid customers
    try {
      const createdCustomers = await Customer.insertMany(finalValidCustomers, {
        ordered: false
      });

      const response = {
        success: true,
        message: `Successfully created ${createdCustomers.length} customers`,
        totalProcessed: customers.length,
        createdCount: createdCustomers.length,
        data: createdCustomers
      };

      if (validationErrors.length > 0 || duplicateErrors.length > 0) {
        response.warnings = {
          validationErrors: validationErrors,
          duplicateErrors: duplicateErrors,
          failedCount: validationErrors.length + duplicateErrors.length
        };
        response.message = `Partially successful: ${createdCustomers.length} created, ${validationErrors.length + duplicateErrors.length} failed`;
      }

      res.status(201).json(response);

    } catch (insertError) {
      console.error('Insert error:', insertError);
      if (insertError.code === 11000) {
        return res.status(400).json({
          success: false,
          message: 'Duplicate GST or UCN found in database',
          duplicateKey: Object.keys(insertError.keyPattern)[0]
        });
      }
      throw insertError;
    }

  } catch (err) {
    console.error('Bulk create error:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Internal server error',
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
  }
};

// Create single customer - UPDATED with UCN
exports.createCustomer = async (req, res) => {
  try {
    // Validate the data
    const validation = validateCustomerData(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }

    // Check for duplicate GST
    const existingCustomer = await Customer.findOne({ 
      customerGST: req.body.customerGST 
    });
    if (existingCustomer) {
      return res.status(400).json({
        success: false,
        message: 'Customer with this GST already exists',
        field: 'customerGST'
      });
    }

    // UCN will be auto-generated by the pre-save middleware
    const customer = await Customer.create(req.body);
    
    res.status(201).json({
      success: true,
      message: `Customer created successfully with UCN: ${customer.ucn}`,
      data: customer
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate GST or UCN',
        field: Object.keys(err.keyPattern)[0]
      });
    }
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// Get customer statistics with UCN info
exports.getCustomerStats = async (req, res) => {
  try {
    const [total, active, withGST, withBilling, lastCustomer] = await Promise.all([
      Customer.countDocuments(),
      Customer.countDocuments({ status: 'active' }),
      Customer.countDocuments({ customerGST: { $ne: null, $ne: '' } }),
      Customer.countDocuments({ billingEmail: { $ne: null, $ne: '' } }),
      Customer.findOne({}, {}, { sort: { 'ucn': -1 } })
    ]);

    res.json({
      success: true,
      data: {
        totalCustomers: total,
        activeCustomers: active,
        customersWithGST: withGST,
        customersWithBilling: withBilling,
        nextUCN: lastCustomer ? lastCustomer.ucn + 1 : 1
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Bulk create customers
// exports.bulkCreateCustomers = async (req, res) => {
//   try {
//     console.log('Received bulk upload request');
    
//     let customers = req.body;

//     // If customers is not an array, check if it's the new structure
//     if (!Array.isArray(customers)) {
//       if (customers.customers) {
//         customers = customers.customers;
//       } else {
//         customers = [customers];
//       }
//     }

//     console.log(`Processing ${customers.length} customers`);

//     if (!customers || !Array.isArray(customers) || customers.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: 'Please provide an array of customers'
//       });
//     }

//     if (customers.length > 1000) {
//       return res.status(400).json({
//         success: false,
//         message: 'Maximum 1000 customers can be uploaded at once'
//       });
//     }

//     const validationErrors = [];
//     const duplicateErrors = [];
//     const validCustomers = [];

//     // Validate each customer
//     for (let i = 0; i < customers.length; i++) {
//       const customer = customers[i];
//       const rowNumber = i + 1;
      
//       console.log(`Validating row ${rowNumber}:`, customer);
      
//       // Validate data
//       const validation = validateCustomerData(customer);
//       if (!validation.isValid) {
//         validationErrors.push({
//           row: rowNumber,
//           errors: validation.errors
//         });
//         console.log(`Row ${rowNumber} has errors:`, validation.errors);
//       } else {
//         validCustomers.push(customer);
//         console.log(`Row ${rowNumber} is valid`);
//       }
//     }

//     console.log(`Valid customers: ${validCustomers.length}, Errors: ${validationErrors.length}`);

//     // If no valid customers, return errors
//     if (validCustomers.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: 'All rows have validation errors',
//         validationErrors: validationErrors,
//         validCount: 0,
//         totalCount: customers.length
//       });
//     }

//     // Check for duplicates in database
//     const allGSTs = validCustomers
//       .map(c => c.customerGST)
//       .filter(g => g && g.toString().trim() !== '');
    
//     let existingGSTSet = new Set();
    
//     if (allGSTs.length > 0) {
//       const existingCustomers = await Customer.find({
//         customerGST: { $in: allGSTs }
//       });
//       existingGSTSet = new Set(existingCustomers.map(c => c.customerGST));
//     }

//     // Filter out duplicates
//     const finalValidCustomers = validCustomers.filter(c => {
//       if (c.customerGST && existingGSTSet.has(c.customerGST)) {
//         duplicateErrors.push({
//           row: validCustomers.indexOf(c) + 1,
//           customerGST: c.customerGST,
//           message: 'GST already exists in database'
//         });
//         return false;
//       }
//       return true;
//     });

//     console.log(`Final valid customers after duplicate check: ${finalValidCustomers.length}`);

//     // If no customers after duplicate check
//     if (finalValidCustomers.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: 'All customers have duplicate GST or validation errors',
//         validationErrors: validationErrors,
//         duplicateErrors: duplicateErrors
//       });
//     }

//     // Create valid customers
//     try {
//       const createdCustomers = await Customer.insertMany(finalValidCustomers, {
//         ordered: false
//       });

//       const response = {
//         success: true,
//         message: `Successfully created ${createdCustomers.length} customers`,
//         totalProcessed: customers.length,
//         createdCount: createdCustomers.length,
//         data: createdCustomers
//       };

//       if (validationErrors.length > 0 || duplicateErrors.length > 0) {
//         response.warnings = {
//           validationErrors: validationErrors,
//           duplicateErrors: duplicateErrors,
//           failedCount: validationErrors.length + duplicateErrors.length
//         };
//         response.message = `Partially successful: ${createdCustomers.length} created, ${validationErrors.length + duplicateErrors.length} failed`;
//       }

//       res.status(201).json(response);

//     } catch (insertError) {
//       console.error('Insert error:', insertError);
//       if (insertError.code === 11000) {
//         return res.status(400).json({
//           success: false,
//           message: 'Duplicate GST found in database',
//           duplicateKey: Object.keys(insertError.keyPattern)[0]
//         });
//       }
//       throw insertError;
//     }

//   } catch (err) {
//     console.error('Bulk create error:', err);
//     res.status(500).json({
//       success: false,
//       message: err.message || 'Internal server error',
//       stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
//     });
//   }
// };

// Create single customer
// exports.createCustomer = async (req, res) => {
//   try {
//     // Validate the data
//     const validation = validateCustomerData(req.body);
//     if (!validation.isValid) {
//       return res.status(400).json({
//         success: false,
//         message: 'Validation failed',
//         errors: validation.errors
//       });
//     }

//     // Check for duplicate GST
//     const existingCustomer = await Customer.findOne({ 
//       customerGST: req.body.customerGST 
//     });
//     if (existingCustomer) {
//       return res.status(400).json({
//         success: false,
//         message: 'Customer with this GST already exists',
//         field: 'customerGST'
//       });
//     }

//     const customer = await Customer.create(req.body);
//     res.status(201).json({
//       success: true,
//       message: 'Customer created successfully',
//       data: customer
//     });
//   } catch (err) {
//     if (err.code === 11000) {
//       return res.status(400).json({
//         success: false,
//         message: 'Duplicate GST number',
//         field: Object.keys(err.keyPattern)[0]
//       });
//     }
//     res.status(400).json({
//       success: false,
//       message: err.message
//     });
//   }
// };

// Get all customers
exports.getCustomers = async (req, res) => {
  try {
    const { page = 1, limit = 50, search } = req.query;
    const skip = (page - 1) * limit;

    let query = {};
    if (search) {
      query = {
        $or: [
          { ucn: { $regex: search, $options: 'i' } },
          { customerLegalName: { $regex: search, $options: 'i' } },
          { customerGST: { $regex: search, $options: 'i' } },
          { billingEmail: { $regex: search, $options: 'i' } },
          { billingContactName: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const [customers, total] = await Promise.all([
      Customer.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Customer.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: customers,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    res.json({
      success: true,
      data: customer
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.updateCustomer = async (req, res) => {
  try {
    // Validate the data
    const validation = validateCustomerData(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }

    // Check if GST is being changed and if it already exists
    if (req.body.customerGST) {
      const existingCustomer = await Customer.findOne({
        customerGST: req.body.customerGST,
        _id: { $ne: req.params.id }
      });
      
      if (existingCustomer) {
        return res.status(400).json({
          success: false,
          message: 'Customer with this GST already exists',
          field: 'customerGST'
        });
      }
    }

    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    res.json({
      success: true,
      message: 'Customer updated successfully',
      data: customer
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate entry',
        field: Object.keys(err.keyPattern)[0]
      });
    }
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

exports.deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);
    
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    res.json({
      success: true,
      message: 'Customer deleted successfully'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};