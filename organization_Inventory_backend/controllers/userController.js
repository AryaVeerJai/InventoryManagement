const User = require('../models/user');
const ErrorHandler = require("../utilis/errorHandler");
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const csv = require('csv-parser');
// Add bulk upload functionality
// Ensure upload directory exists
const uploadDir = 'uploads/user-image';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename: profilePic-timestamp-randomnumber.ext
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'user-image-' + uniqueSuffix + ext);
  }
});

// File filter to accept only images
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

// Multer upload configuration
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: fileFilter
});


// Create a new User
const createUser = async (req, res) => {
    console.log('Request file:', req.file);
  
  try {
    const userData = {
      name: req.body.name,
      email: req.body.email,
      role: req.body.role,
      phoneNo: parseInt(req.body.phoneNo),
      // so that the new user can log in
      password: req.body.password,
      isVerified: true,
      verifiedByAdmin: 1,
    };

    if (typeof userData.password !== 'string' || userData.password.length < 6) {
      return res.status(400).json({ message: 'Password of at least 6 characters is required' });
    }

    // Add profilePic path if file was uploaded
    if (req.file) {
      // Store relative path or just filename based on your needs
      userData.profilePic = `/uploads/user-image/${req.file.filename}`;
      // OR if you want full path: userData.profilePic = req.file.path;
    }


    const newDynamicDoc = new User(userData);
    await newDynamicDoc.save();
    
    res.status(201).json({
      message: 'User created successfully',
      data: { ...newDynamicDoc.toObject(), password: undefined },
    });
  } catch (error) {
    console.log('Error:', error.message);
    
    // Delete uploaded file if database save fails
    if (req.file && req.file.path) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({ 
      message: 'Error creating User', 
      error: error.message 
    });
  }
};


// Get a User by ID
const getUserById = async (req, res) => {
  try {
    const doc = await User.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }
    res.status(200).json(doc);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching document', error: error.message });
  }
};


// Update organization
const updateUser = async (req, res) => {
  console.log("Update User", req.body)
  try {
    const updateData = {
      name: req.body.name,
      email: req.body.email,
      role: req.body.role,
      phoneNo: req.body.phoneNo,
    };

    // If new profilePic uploaded, update it
    if (req.file) {
      updateData.profilePic = `/uploads/user-image/${req.file.filename}`;
    }

    const updatedOrg = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedOrg) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({
      message: 'User updated successfully',
      data: updatedOrg,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating user', error: error.message });
  }
};

// Delete a dynamic field
const deleteUser = async (req, res) => {
  try {
    const { fieldName } = req.body;

    // Delete a custom field dynamically
    const updateObj = {};
    updateObj[`customFields.${fieldName}`] = 1;
    const updatedDoc = await User.findByIdAndUpdate(
      req.params.id,
      { $unset: updateObj },
      { new: true }
    );

    if (!updatedDoc) {
      return res.status(404).json({ message: 'Document not found' });
    }

    res.status(200).json({
      message: `Field '${fieldName}' deleted successfully`,
      data: updatedDoc,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting field', error: error.message });
  }
};

const deleteMultipleUser = async (req, res, next) => {
  console.log(req.body)
  const { orgUserIds } = req.body;

  if (!orgUserIds || orgUserIds.length === 0) {
    return next(new ErrorHandler("No Organization IDs provided", 400));
  }

  // Check if all IDs exist
  const organizations = await User.find({ _id: { $in: orgUserIds } });
  console.log(organizations)

  if (organizations.length !== orgUserIds.length) {
    return next(new ErrorHandler("One or more organizations not found", 404));
  }

  // Delete all users
  await User.deleteMany({ _id: { $in: orgUserIds } });

  res.status(200).json({
    success: true,
    message: `${orgUserIds.length} User deleted successfully`,
  });
};

// Get all Users
const getAllUser = async (req, res) => {
    try {
      const docs = await User.find(); // Find all Users
      res.status(200).json(docs);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching documents', error: error.message });
    }
  };




// Bulk upload users from CSV
const bulkUploadUsers = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a CSV file'
      });
    }

    const results = [];
    const allowedRoles = [
      'managing-director', 'ceo-director', 'sales-engineer', 'sales-manager',
      'engineer', 'engineering-manager', 'purchase-executive', 'purchase-manager',
      'store-keeper', 'stores-manager', 'production-engineer', 'production-manager',
      'quality-engineer', 'quality-manager', 'project-engineer', 'project-manager',
      'finance-assistant', 'finance-manager', 'service-engineer', 'service-manager',
      'hr-representative', 'hr-manager', 'system-administrator'
    ];

    // Parse CSV file
    await new Promise((resolve, reject) => {
      fs.createReadStream(req.file.path)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', resolve)
        .on('error', reject);
    });

    // Validate and create users
    const createdUsers = [];
    const errors = [];

    for (const row of results) {
      try {
        // Validate required fields
        if (!row.name || !row.email || !row.role || !row.phoneNo) {
          errors.push(`Missing required fields for user: ${row.name || 'unknown'}`);
          continue;
        }

        // Validate role
        if (!allowedRoles.includes(row.role)) {
          errors.push(`Invalid role "${row.role}" for user: ${row.name}`);
          continue;
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email: row.email });
        if (existingUser) {
          errors.push(`User with email ${row.email} already exists`);
          continue;
        }

        // Create user
        const user = new User({
          name: row.name,
          email: row.email,
          role: row.role,
          phoneNo: parseInt(row.phoneNo),
        });

        await user.save();
        createdUsers.push(user);
      } catch (error) {
        errors.push(`Error creating user ${row.name}: ${error.message}`);
      }
    }

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    res.status(200).json({
      success: true,
      message: `Successfully created ${createdUsers.length} users`,
      data: {
        created: createdUsers.length,
        errors: errors,
        users: createdUsers
      }
    });

  } catch (error) {
    // Clean up uploaded file if exists
    if (req.file && req.file.path) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({
      success: false,
      message: 'Error uploading users',
      error: error.message
    });
  }
};

module.exports = {
  createUser,
  getUserById,
  updateUser,
  deleteUser,
  deleteMultipleUser,
  bulkUploadUsers,
  getAllUser,
  upload
};
