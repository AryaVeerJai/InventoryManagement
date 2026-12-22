// controllers/itemController.js
const Item = require("../models/Item");
const CustomField = require("../models/CustomField");
const Vendor = require("../models/Vendor"); // Add this import

const fs = require("fs");
const csv = require("csv-parser");
const path = require("path");


const generateInvNumber = async (type) => {
  const prefixMap = {
    PART: "P-",
    SUBASSEMBLY: "SA-",
    ASSEMBLY: "A-",
  };

  const prefix = prefixMap[type];

  // Find last item of same type
  const lastItem = await Item.findOne({
    invNumber: { $regex: `^${prefix}` }
  }).sort({ createdAt: -1 });

  let nextNumber = 1;

  if (lastItem) {
    const lastNum = parseInt(lastItem.invNumber.replace(prefix, ""), 10);
    nextNumber = lastNum + 1;
  }

  return prefix + String(nextNumber).padStart(1, "0");
};

const generateUin = async () => {
  const lastItem = await Item.findOne().sort({ uin: -1 });
  const nextUin = lastItem ? lastItem.uin + 1 : 1;
  return nextUin;
};


// 🔥 Helper: Validate Attributes
const validateAttributes = async (attributes) => {
  const fields = await CustomField.find({ isActive: true });

  for (let field of fields) {
    const value = attributes?.[field.fieldName];

    // Required check
    if (field.required && (value === undefined || value === null || value === "")) {
      throw new Error(`${field.label} is required`);
    }

    if (value !== undefined) {
      switch (field.type) {
        case "number":
          if (isNaN(value)) throw new Error(`${field.label} must be a number`);
          break;

        case "boolean":
          if (typeof value !== "boolean") throw new Error(`${field.label} must be boolean`);
          break;

        case "date":
          if (isNaN(Date.parse(value))) throw new Error(`${field.label} must be a valid date`);
          break;

        case "string":
        default:
          break;
      }
    }
  }
};

// ✅ Helper: Validate Vendor
const validateVendor = async (vendorId) => {
  if (!vendorId) {
    throw new Error("Vendor is required");
  }

  const vendor = await Vendor.findById(vendorId);
  if (!vendor) {
    throw new Error("Invalid vendor selected");
  }

  return vendor;
};

// ✅ Helper: Validate Costs
const validateCosts = (costAt1, costAt10, costAt100, costAt1000) => {
  const costs = [costAt1, costAt10, costAt100, costAt1000];
  
  for (let cost of costs) {
    if (cost === undefined || cost === null || cost === "") {
      throw new Error("All cost fields are required");
    }
    
    const numCost = Number(cost);
    if (isNaN(numCost)) {
      throw new Error("Cost must be a valid number");
    }
    
    if (numCost < 0) {
      throw new Error("Cost cannot be negative");
    }
  }

  // Optional: Validate cost progression (should increase with quantity)
  if (Number(costAt1) < Number(costAt10) || 
      Number(costAt10) < Number(costAt100) || 
      Number(costAt100) < Number(costAt1000)) {
    // This is just a warning, not an error, as bulk discounts could vary
    console.warn("Cost progression warning: Costs should decrease with quantity");
  }
};

// ✅ Create Item
exports.createItem = async (req, res) => {
  // console.log("🔥 Incoming request body:", req.body);
  try {
    let { 
      uin,
      name, 
      type, 
      description,
      value,
      vendor,        // Vendor ID
      vendorName,    // Vendor company name
      currency,
      costAt1,
      costAt10,
      costAt100,
      costAt1000,
      uom,
      attributes, 
    } = req.body;

    // Parse JSON attributes
    attributes = attributes
      ? JSON.parse(attributes)
      : {};

    // Validate vendor
    const vendorDoc = await validateVendor(vendor);
    
    // Validate costs
    validateCosts(costAt1, costAt10, costAt100, costAt1000);

    // Validate custom attributes
    await validateAttributes(attributes);

    // Generate inventory number
    const invNumber = await generateInvNumber(type);
    
    // Use provided UIN or generate new one
    const finalUin = uin || await generateUin();

    const item = await Item.create({
      uin: finalUin,
      name,
      image: req.file ? `/uploads/${req.file.filename}` : null,
      type,
      description,
      value,
      vendor: vendorDoc._id,
      vendorName: vendorDoc.vendorCompanyName,
      currency,
      costAt1: Number(costAt1),
      costAt10: Number(costAt10),
      costAt100: Number(costAt100),
      costAt1000: Number(costAt1000),
      uom,
      invNumber,
      attributes,
    });

    // Populate vendor details for response
    await item.populate('vendor', 'vendorCompanyName vendorEmail vendorPhone');

    res.status(201).json(item);

  } catch (err) {
    res.status(400).json({
      message: err.message,
    });
  }
};

// ✅ Get All Items
exports.getAllItems = async (req, res) => {
  // console.log(" Fetching all items...");
  try {
    const items = await Item.find()
      .populate('vendor', 'vendorCompanyName vendorEmail vendorPhone')
      .sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Get Item by ID
exports.getItemById = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id)
      .populate('vendor', 'vendorCompanyName vendorEmail vendorPhone');

    if (!item) return res.status(404).json({ message: "Item not found" });

    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Update Item
exports.updateItem = async (req, res) => {
  try {
    let { 
      name, 
      type,
      description,
      value,
      currency,
      uom,
      vendor,
      vendorName,
      costAt1,
      costAt10,
      costAt100,
      costAt1000,
      attributes,
    } = req.body;

    // Parse JSON attributes
    attributes = attributes
      ? JSON.parse(attributes)
      : {};

    // Find existing item
    const existingItem = await Item.findById(req.params.id);

    if (!existingItem) {
      return res.status(404).json({
        message: "Item not found",
      });
    }

    // Validate vendor if provided
    let vendorDoc = null;
    if (vendor) {
      vendorDoc = await validateVendor(vendor);
    }

    // Validate costs if provided
    if (costAt1 !== undefined && costAt10 !== undefined && 
        costAt100 !== undefined && costAt1000 !== undefined) {
      validateCosts(costAt1, costAt10, costAt100, costAt1000);
    }

    // Validate custom attributes
    await validateAttributes(attributes);

    // Preserve old image
    let image = existingItem.image;

    // Replace image if uploaded
    if (req.file) {
      image = `/uploads/${req.file.filename}`;
    }

    // Build update object
    const updateData = {
      name: name || existingItem.name,
      type: type || existingItem.type,
      description: description || existingItem.description,
      value: value || existingItem.value,
      currency: currency || existingItem.currency,
      uom: uom || existingItem.uom,
      attributes,
      image,
    };

    // Update vendor if provided
    if (vendorDoc) {
      updateData.vendor = vendorDoc._id;
      updateData.vendorName = vendorDoc.vendorCompanyName;
    }

    // Update costs if provided
    if (costAt1 !== undefined) updateData.costAt1 = Number(costAt1);
    if (costAt10 !== undefined) updateData.costAt10 = Number(costAt10);
    if (costAt100 !== undefined) updateData.costAt100 = Number(costAt100);
    if (costAt1000 !== undefined) updateData.costAt1000 = Number(costAt1000);

    const item = await Item.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('vendor', 'vendorCompanyName vendorEmail vendorPhone');

    res.json(item);

  } catch (err) {
    res.status(400).json({
      message: err.message,
    });
  }
};

// ✅ Delete Item
exports.deleteItem = async (req, res) => {
  try {
    const item = await Item.findByIdAndDelete(req.params.id);

    if (!item) return res.status(404).json({ message: "Item not found" });

    res.json({ message: "Item deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Preview only (DO NOT use for saving)
exports.getLastNumber = async (req, res) => {
  try {
    const { type } = req.params;

    const prefixMap = {
      PART: "P-",
      SUBASSEMBLY: "SA-",
      ASSEMBLY: "A-",
    };

    const prefix = prefixMap[type];

    const lastItem = await Item.findOne({
      invNumber: { $regex: `^${prefix}` },
    }).sort({ createdAt: -1 });

    let nextNumber = 1;

    if (lastItem) {
      const lastNum = parseInt(lastItem.invNumber.replace(prefix, ""), 10);
      nextNumber = lastNum + 1;
    }

    const preview = prefix + String(nextNumber).padStart(1, "0");

    res.json({ invNumber: preview });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Preview only (DO NOT use for saving)
exports.getLastUin = async (req, res) => {
  try {
    const lastItem = await Item.findOne().sort({ uin: -1 });

    const nextUin = lastItem ? lastItem.uin + 1 : 1;

    res.json({ uin: nextUin });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Bulk Upload Items
exports.bulkUploadItems = async (req, res) => {
// console.log("Bulk upload request body:", req.body);
// console.log("Bulk upload request file:", req.file);
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "CSV file is required",
      });
    }

    // Read the file content
    const fileContent = fs.readFileSync(req.file.path, 'utf8');
    
    // Split into lines and remove empty lines
    const lines = fileContent.split('\n').filter(line => line.trim() !== '');
    
    if (lines.length === 0) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({
        message: "CSV file is empty",
      });
    }

    // Parse headers from first line
    const headerLine = lines[0];
    const headers = headerLine.split(',').map(h => h.trim());

    // Check for required columns
    const hasName = headers.some(h => h.toLowerCase() === 'name');
    const hasType = headers.some(h => h.toLowerCase() === 'type');
    const hasVendor = headers.some(h => h.toLowerCase() === 'vendor');
    const hasCostFields = headers.some(h => h.toLowerCase() === 'costat1') &&
                          headers.some(h => h.toLowerCase() === 'costat10') &&
                          headers.some(h => h.toLowerCase() === 'costat100') &&
                          headers.some(h => h.toLowerCase() === 'costat1000');
    
    if (!hasName || !hasType) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({
        message: `CSV is missing required columns: ${!hasName ? 'name' : ''} ${!hasType ? 'type' : ''}`.trim(),
        availableHeaders: headers,
        requiredHeaders: ['name', 'type', 'vendor', 'costAt1', 'costAt10', 'costAt100', 'costAt1000'],
      });
    }

    // Parse data rows
    const results = [];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      // Parse CSV with quoted values support
      const values = [];
      let currentValue = '';
      let inQuotes = false;
      
      for (let char of line) {
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          values.push(currentValue.trim());
          currentValue = '';
        } else {
          currentValue += char;
        }
      }
      values.push(currentValue.trim());
      
      const row = {};
      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });
      results.push(row);
    }

    // Get all custom fields from database
    const customFields = await CustomField.find({ isActive: true });
    const customFieldNames = customFields.map(f => f.fieldName);

    const createdItems = [];
    const errors = [];

    for (const [index, row] of results.entries()) {
      try {
        // const name = row.name?.toString().trim();
        // const type = row.type?.toString().trim();
        // const vendorName = row.vendor?.toString().trim();
        // const costAt1 = row.costAt1?.toString().trim();
        // const costAt10 = row.costAt10?.toString().trim();
        // const costAt100 = row.costAt100?.toString().trim();
        // const costAt1000 = row.costAt1000?.toString().trim();

        const name = row.name?.toString().trim();
        const type = row.type?.toString().trim();
        const vendorName = row.vendor?.toString().trim();

        const description = row.description?.toString().trim();
        const value = row.value?.toString().trim();
        const currency = row.currency?.toString().trim();
        const uom = row.uom?.toString().trim();

        const costAt1 = row.costAt1?.toString().trim();
        const costAt10 = row.costAt10?.toString().trim();
        const costAt100 = row.costAt100?.toString().trim();
        const costAt1000 = row.costAt1000?.toString().trim();

        // Validate required fields
        // if (!name) throw new Error(`'name' is required`);
        // if (!type) throw new Error(`'type' is required`);
        // if (!vendorName) throw new Error(`'vendor' is required`);
        // if (!costAt1 || !costAt10 || !costAt100 || !costAt1000) {
        //   throw new Error('All cost fields are required');
        // }

        if (!name) throw new Error(`'name' is required`);
        if (!type) throw new Error(`'type' is required`);
        if (!vendorName) throw new Error(`'vendor' is required`);

        if (!description) throw new Error(`'description' is required`);
        if (!value) throw new Error(`'value' is required`);
        if (!currency) throw new Error(`'currency' is required`);
        if (!uom) throw new Error(`'uom' is required`);

        if (!costAt1 || !costAt10 || !costAt100 || !costAt1000) {
          throw new Error('All cost fields are required');
        }

        // Find vendor by name
        const vendor = await Vendor.findOne({ vendorCompanyName: vendorName });
        if (!vendor) {
          throw new Error(`Vendor "${vendorName}" not found. Please add this vendor first.`);
        }

        // Validate costs
        validateCosts(costAt1, costAt10, costAt100, costAt1000);

        // Build attributes object from dynamic fields
        const attributes = {};
        customFieldNames.forEach(fieldName => {
          if (row[fieldName] !== undefined && row[fieldName] !== null) {
            const value = row[fieldName].toString().trim();
            if (value) {
              attributes[fieldName] = value;
            }
          }
        });

        // Generate UIN and invNumber
        const uin = await generateUin();
        const invNumber = await generateInvNumber(type);

        // Validate custom attributes
        await validateAttributes(attributes);

        // Create the item
        // const item = await Item.create({
        //   name,
        //   type,
        //   image: row.image || null,
        //   invNumber,
        //   uin,
        //   vendor: vendor._id,
        //   vendorName: vendor.vendorCompanyName,
        //   costAt1: Number(costAt1),
        //   costAt10: Number(costAt10),
        //   costAt100: Number(costAt100),
        //   costAt1000: Number(costAt1000),
        //   attributes,
        // });
        // console.log("CSV ROW:", row);
        // console.log("ITEM DATA:", {
        //   name,
        //   type,
        //   description,
        //   value,
        //   currency,
        //   uom,
        //   vendor: vendor._id,
        //   vendorName: vendor.vendorCompanyName,
        //   costAt1,
        //   costAt10,
        //   costAt100,
        //   costAt1000,
        // });
        
        const item = await Item.create({
          name,
          type,

          description,
          value,
          currency,
          uom,

          image: row.image || null,

          invNumber,
          uin,

          vendor: vendor._id,
          vendorName: vendor.vendorCompanyName,

          costAt1: Number(costAt1),
          costAt10: Number(costAt10),
          costAt100: Number(costAt100),
          costAt1000: Number(costAt1000),

          attributes,
        });

        await item.populate('vendor', 'vendorCompanyName');
        createdItems.push(item);

      } catch (err) {
        console.error(`❌ Row ${index + 1}: Error - ${err.message}`);
        errors.push({
          row: index + 1,
          data: row,
          error: err.message
        });
      }
    }

    // Clean up file
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkErr) {
        console.error("Error deleting file:", unlinkErr);
      }
    }

    // Return response
    if (errors.length > 0) {
      return res.status(207).json({
        message: `Bulk upload completed with ${errors.length} error(s) out of ${results.length} rows`,
        total: results.length,
        created: createdItems.length,
        errors: errors,
        items: createdItems,
      });
    }

    if (createdItems.length === 0) {
      return res.status(400).json({
        message: "No items were created. Please check your CSV data.",
        total: results.length,
        created: 0,
      });
    }

    return res.status(201).json({
      message: "Bulk upload successful",
      total: createdItems.length,
      items: createdItems,
    });

  } catch (err) {
    // Clean up file if error occurs
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkErr) {
        console.error("Error deleting file:", unlinkErr);
      }
    }
    
    console.error("🔥 Bulk upload error:", err);
    return res.status(500).json({
      message: err.message,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });
  }
};


// const fs = require("fs");
// const path = require("path");
// const Item = require("../models/Item");

exports.bulkUploadItemImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No images were uploaded.",
      });
    }

    const results = {
      total: req.files.length,
      updated: [],
      notFound: [],
      invalid: [],
      duplicate: [],
      failed: [],
    };

    const processedInventoryNumbers = new Set();

    for (const file of req.files) {
      const originalName = file.originalname;

      try {
        // -----------------------------------------
        // Extract inventory number from filename
        // Example:
        // P-7.png -> P-7
        // P-23.jpg -> P-23
        // -----------------------------------------

        const extension = path.extname(originalName);

        const filenameWithoutExtension = path.basename(
          originalName,
          extension
        );

        const invNumber = filenameWithoutExtension
          .trim()
          .toUpperCase();

        if (!invNumber) {
          results.invalid.push({
            filename: originalName,
            reason: "Inventory number could not be identified.",
          });

          deleteUploadedFile(file);
          continue;
        }

        // -----------------------------------------
        // Prevent duplicate inventory numbers
        // in the same upload request
        // -----------------------------------------

        if (processedInventoryNumbers.has(invNumber)) {
          results.duplicate.push({
            filename: originalName,
            invNumber,
            reason:
              "Another image with the same inventory number was already uploaded in this request.",
          });

          deleteUploadedFile(file);
          continue;
        }

        processedInventoryNumbers.add(invNumber);

        // -----------------------------------------
        // Find item
        // -----------------------------------------

        const item = await Item.findOne({
          invNumber: invNumber,
        });

        if (!item) {
          results.notFound.push({
            filename: originalName,
            invNumber,
            reason: `No item found with inventory number "${invNumber}".`,
          });

          // Remove uploaded image because no item exists
          deleteUploadedFile(file);

          continue;
        }

        // -----------------------------------------
        // Save old image path
        // -----------------------------------------

        const oldImage = item.image;

        // New image path
        const newImage = `/uploads/${file.filename}`;

        // -----------------------------------------
        // IMPORTANT:
        // Use findOneAndUpdate instead of item.save()
        // so Mongoose does NOT validate all required
        // fields of the existing document.
        // -----------------------------------------

        await Item.findOneAndUpdate(
          {
            _id: item._id,
          },
          {
            $set: {
              image: newImage,
            },
          },
          {
            new: true,
            runValidators: false,
          }
        );

        // -----------------------------------------
        // Delete previous image
        // -----------------------------------------

        if (oldImage) {
          deleteOldImage(oldImage);
        }

        // -----------------------------------------
        // Success
        // -----------------------------------------

        results.updated.push({
          filename: originalName,
          invNumber,
          itemId: item._id,
          oldImage,
          newImage,
          message: "Image updated successfully.",
        });

      } catch (error) {
        console.error(
          `Error processing ${originalName}:`,
          error
        );

        results.failed.push({
          filename: originalName,
          reason: error.message,
        });

        // Remove uploaded file if processing failed
        deleteUploadedFile(file);
      }
    }

    // -----------------------------------------
    // Final response
    // -----------------------------------------

    return res.status(200).json({
      success: true,
      message: "Bulk image upload completed.",
      results,
    });

  } catch (error) {
    console.error(
      "Bulk image upload error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Bulk image upload failed.",
      error: error.message,
    });
  }
};


// =====================================================
// Delete newly uploaded file
// =====================================================

const deleteUploadedFile = (file) => {
  try {
    if (
      file &&
      file.path &&
      fs.existsSync(file.path)
    ) {
      fs.unlinkSync(file.path);

      console.log(
        "Deleted uploaded file:",
        file.path
      );
    }
  } catch (error) {
    console.error(
      "Failed to delete uploaded file:",
      error.message
    );
  }
};


// =====================================================
// Delete old image
// =====================================================

const deleteOldImage = (imagePath) => {
  try {
    if (!imagePath) return;

    // Convert:
    // /uploads/abc.jpg
    // to:
    // uploads/abc.jpg

    const cleanPath = imagePath.replace(
      /^\/+/,
      ""
    );

    const fullPath = path.join(
      process.cwd(),
      cleanPath
    );

    console.log(
      "Checking old image:",
      fullPath
    );

    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);

      console.log(
        "Deleted old image:",
        fullPath
      );
    }
  } catch (error) {
    console.error(
      "Failed to delete old image:",
      error.message
    );
  }
};