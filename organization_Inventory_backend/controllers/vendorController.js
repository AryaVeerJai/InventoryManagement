// controllers/vendorController.js
const Vendor = require('../models/Vendor');

// Helper function to validate GST number
const validateGST = (gst) => {
  if (!gst) return true;
  const cleanGST = gst.toString().toUpperCase().trim();
  
  // Allow test GST numbers
  if (/^GST\d{3,6}$/.test(cleanGST)) return true;
  if (/^GSTIN\d{3,6}$/.test(cleanGST)) return true;
  if (/^GST-\d{3,6}$/.test(cleanGST)) return true;
  
  // Standard GST regex
  const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  return gstRegex.test(cleanGST);
};

// Helper function to validate email
const validateEmail = (email) => {
  if (!email) return true;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Helper function to validate phone
const validatePhone = (phone) => {
  if (!phone) return true;
  const cleanPhone = phone.toString().replace(/[\s\-()]/g, '');
  const phoneRegex = /^[0-9]{10,15}$/;
  return phoneRegex.test(cleanPhone);
};

// Helper function to validate IFSC
const validateIFSC = (ifsc) => {
  if (!ifsc) return true;
  const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
  return ifscRegex.test(ifsc.toUpperCase());
};

// Validate vendor data
const validateVendorData = (data) => {
  const errors = {};

  // Required fields
  if (!data.vendorGST || data.vendorGST.toString().trim() === '') {
    errors.vendorGST = 'Vendor GST is required';
  } else if (!validateGST(data.vendorGST)) {
    errors.vendorGST = 'Invalid GST format';
  }

  if (!data.vendorCompanyName || data.vendorCompanyName.toString().trim() === '') {
    errors.vendorCompanyName = 'Vendor Company Name is required';
  }

  if (!data.vendorContactPerson || data.vendorContactPerson.toString().trim() === '') {
    errors.vendorContactPerson = 'Vendor Contact Person is required';
  }

  if (!data.vendorStreetAddress || data.vendorStreetAddress.toString().trim() === '') {
    errors.vendorStreetAddress = 'Vendor Street Address is required';
  }

  if (!data.vendorCity || data.vendorCity.toString().trim() === '') {
    errors.vendorCity = 'Vendor City is required';
  }

  if (!data.vendorState || data.vendorState.toString().trim() === '') {
    errors.vendorState = 'Vendor State is required';
  }

  if (!data.vendorCountry || data.vendorCountry.toString().trim() === '') {
    errors.vendorCountry = 'Vendor Country is required';
  }

  if (!data.vendorPhone || data.vendorPhone.toString().trim() === '') {
    errors.vendorPhone = 'Vendor Phone is required';
  } else if (!validatePhone(data.vendorPhone)) {
    errors.vendorPhone = 'Invalid phone number (must be 10-15 digits)';
  }

  if (!data.vendorEmail || data.vendorEmail.toString().trim() === '') {
    errors.vendorEmail = 'Vendor Email is required';
  } else if (!validateEmail(data.vendorEmail)) {
    errors.vendorEmail = 'Invalid email format';
  }

  // Optional field validations
  if (data.vendorPinCode && !/^[0-9]{5,6}$/.test(data.vendorPinCode.toString().replace(/\s/g, ''))) {
    errors.vendorPinCode = 'Invalid PIN code (must be 5-6 digits)';
  }

  if (data.vendorIFSC && !validateIFSC(data.vendorIFSC)) {
    errors.vendorIFSC = 'Invalid IFSC code format';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors: errors
  };
};

// Create single vendor
exports.createVendor = async (req, res) => {
  try {
    const validation = validateVendorData(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }

    const existingVendor = await Vendor.findOne({ vendorGST: req.body.vendorGST });
    if (existingVendor) {
      return res.status(400).json({
        success: false,
        message: 'Vendor with this GST already exists',
        field: 'vendorGST'
      });
    }

    const vendor = await Vendor.create(req.body);
    res.status(201).json({
      success: true,
      message: `Vendor created successfully with UVN: ${vendor.uvn}`,
      data: vendor
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate GST or UVN',
        field: Object.keys(err.keyPattern)[0]
      });
    }
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// Bulk create vendors - WITH BETTER DEBUGGING
exports.bulkCreateVendors = async (req, res) => {
  try {
    console.log('Received bulk upload request');
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    
    let vendors = req.body;

    if (!Array.isArray(vendors)) {
      if (vendors.vendors) {
        vendors = vendors.vendors;
      } else {
        vendors = [vendors];
      }
    }

    console.log(`Processing ${vendors.length} vendors`);

    if (!vendors || !Array.isArray(vendors) || vendors.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of vendors'
      });
    }

    if (vendors.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Maximum 1000 vendors can be uploaded at once'
      });
    }

    const lastVendor = await Vendor.findOne({}, {}, { sort: { 'uvn': -1 } });
    let nextUVN = lastVendor ? lastVendor.uvn + 1 : 1;

    const validationErrors = [];
    const duplicateErrors = [];
    const validVendors = [];

    for (let i = 0; i < vendors.length; i++) {
      const vendor = vendors[i];
      const rowNumber = i + 1;
      
      console.log(`Validating row ${rowNumber}:`, vendor);
      
      // Assign UVN
      vendor.uvn = nextUVN++;
      
      const validation = validateVendorData(vendor);
      if (!validation.isValid) {
        console.log(`Row ${rowNumber} has errors:`, validation.errors);
        validationErrors.push({
          row: rowNumber,
          errors: validation.errors
        });
      } else {
        console.log(`Row ${rowNumber} is valid`);
        validVendors.push(vendor);
      }
    }

    console.log(`Valid vendors: ${validVendors.length}, Errors: ${validationErrors.length}`);

    if (validVendors.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'All rows have validation errors',
        validationErrors: validationErrors,
        validCount: 0,
        totalCount: vendors.length
      });
    }

    // Check for duplicates
    const allGSTs = validVendors.map(v => v.vendorGST).filter(g => g && g.toString().trim() !== '');
    let existingGSTSet = new Set();
    
    if (allGSTs.length > 0) {
      const existingVendors = await Vendor.find({
        vendorGST: { $in: allGSTs }
      });
      existingGSTSet = new Set(existingVendors.map(v => v.vendorGST));
    }

    const finalValidVendors = validVendors.filter(v => {
      if (v.vendorGST && existingGSTSet.has(v.vendorGST)) {
        duplicateErrors.push({
          row: validVendors.indexOf(v) + 1,
          vendorGST: v.vendorGST,
          message: 'GST already exists in database'
        });
        return false;
      }
      return true;
    });

    console.log(`Final valid vendors after duplicate check: ${finalValidVendors.length}`);

    if (finalValidVendors.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'All vendors have duplicate GST or validation errors',
        validationErrors: validationErrors,
        duplicateErrors: duplicateErrors
      });
    }

    try {
      const createdVendors = await Vendor.insertMany(finalValidVendors, {
        ordered: false
      });

      const response = {
        success: true,
        message: `Successfully created ${createdVendors.length} vendors`,
        totalProcessed: vendors.length,
        createdCount: createdVendors.length,
        data: createdVendors
      };

      if (validationErrors.length > 0 || duplicateErrors.length > 0) {
        response.warnings = {
          validationErrors: validationErrors,
          duplicateErrors: duplicateErrors,
          failedCount: validationErrors.length + duplicateErrors.length
        };
        response.message = `Partially successful: ${createdVendors.length} created, ${validationErrors.length + duplicateErrors.length} failed`;
      }

      res.status(201).json(response);

    } catch (insertError) {
      console.error('Insert error:', insertError);
      if (insertError.code === 11000) {
        return res.status(400).json({
          success: false,
          message: 'Duplicate GST or UVN found in database',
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

// // Bulk create vendors
// exports.bulkCreateVendors = async (req, res) => {
//   try {
//     let vendors = req.body;

//     if (!Array.isArray(vendors)) {
//       if (vendors.vendors) {
//         vendors = vendors.vendors;
//       } else {
//         vendors = [vendors];
//       }
//     }

//     if (!vendors || !Array.isArray(vendors) || vendors.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: 'Please provide an array of vendors'
//       });
//     }

//     if (vendors.length > 1000) {
//       return res.status(400).json({
//         success: false,
//         message: 'Maximum 1000 vendors can be uploaded at once'
//       });
//     }

//     const lastVendor = await Vendor.findOne({}, {}, { sort: { 'uvn': -1 } });
//     let nextUVN = lastVendor ? lastVendor.uvn + 1 : 1;

//     const validationErrors = [];
//     const duplicateErrors = [];
//     const validVendors = [];

//     for (let i = 0; i < vendors.length; i++) {
//       const vendor = vendors[i];
//       const rowNumber = i + 1;
      
//       vendor.uvn = nextUVN++;
      
//       const validation = validateVendorData(vendor);
//       if (!validation.isValid) {
//         validationErrors.push({
//           row: rowNumber,
//           errors: validation.errors
//         });
//       } else {
//         validVendors.push(vendor);
//       }
//     }

//     if (validVendors.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: 'All rows have validation errors',
//         validationErrors: validationErrors,
//         validCount: 0,
//         totalCount: vendors.length
//       });
//     }

//     const allGSTs = validVendors.map(v => v.vendorGST).filter(g => g && g.toString().trim() !== '');
//     let existingGSTSet = new Set();
    
//     if (allGSTs.length > 0) {
//       const existingVendors = await Vendor.find({
//         vendorGST: { $in: allGSTs }
//       });
//       existingGSTSet = new Set(existingVendors.map(v => v.vendorGST));
//     }

//     const finalValidVendors = validVendors.filter(v => {
//       if (v.vendorGST && existingGSTSet.has(v.vendorGST)) {
//         duplicateErrors.push({
//           row: validVendors.indexOf(v) + 1,
//           vendorGST: v.vendorGST,
//           message: 'GST already exists in database'
//         });
//         return false;
//       }
//       return true;
//     });

//     if (finalValidVendors.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: 'All vendors have duplicate GST or validation errors',
//         validationErrors: validationErrors,
//         duplicateErrors: duplicateErrors
//       });
//     }

//     try {
//       const createdVendors = await Vendor.insertMany(finalValidVendors, {
//         ordered: false
//       });

//       const response = {
//         success: true,
//         message: `Successfully created ${createdVendors.length} vendors`,
//         totalProcessed: vendors.length,
//         createdCount: createdVendors.length,
//         data: createdVendors
//       };

//       if (validationErrors.length > 0 || duplicateErrors.length > 0) {
//         response.warnings = {
//           validationErrors: validationErrors,
//           duplicateErrors: duplicateErrors,
//           failedCount: validationErrors.length + duplicateErrors.length
//         };
//         response.message = `Partially successful: ${createdVendors.length} created, ${validationErrors.length + duplicateErrors.length} failed`;
//       }

//       res.status(201).json(response);

//     } catch (insertError) {
//       console.error('Insert error:', insertError);
//       if (insertError.code === 11000) {
//         return res.status(400).json({
//           success: false,
//           message: 'Duplicate GST or UVN found in database',
//           duplicateKey: Object.keys(insertError.keyPattern)[0]
//         });
//       }
//       throw insertError;
//     }

//   } catch (err) {
//     console.error('Bulk create error:', err);
//     res.status(500).json({
//       success: false,
//       message: err.message || 'Internal server error'
//     });
//   }
// };

// Get all vendors
exports.getVendors = async (req, res) => {
  try {
    const { page = 1, limit = 50, search } = req.query;
    const skip = (page - 1) * limit;

    let query = {};
    if (search) {
      query = {
        $or: [
          { vendorCompanyName: { $regex: search, $options: 'i' } },
          { vendorGST: { $regex: search, $options: 'i' } },
          { vendorEmail: { $regex: search, $options: 'i' } },
          { vendorContactPerson: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const [vendors, total] = await Promise.all([
      Vendor.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Vendor.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: vendors,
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

// Get vendor by ID
exports.getVendorById = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: 'Vendor not found'
      });
    }
    res.json({
      success: true,
      data: vendor
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Update vendor
exports.updateVendor = async (req, res) => {
  try {
    const validation = validateVendorData(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }

    if (req.body.vendorGST) {
      const existingVendor = await Vendor.findOne({
        vendorGST: req.body.vendorGST,
        _id: { $ne: req.params.id }
      });
      if (existingVendor) {
        return res.status(400).json({
          success: false,
          message: 'Vendor with this GST already exists',
          field: 'vendorGST'
        });
      }
    }

    const vendor = await Vendor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: 'Vendor not found'
      });
    }

    res.json({
      success: true,
      message: 'Vendor updated successfully',
      data: vendor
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

// Delete vendor
exports.deleteVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findByIdAndDelete(req.params.id);
    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: 'Vendor not found'
      });
    }
    res.json({
      success: true,
      message: 'Vendor deleted successfully'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};