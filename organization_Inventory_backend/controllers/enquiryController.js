const Enquiry = require("../models/Enquiry");

// =====================================================
// CREATE ENQUIRY
// =====================================================

exports.createEnquiry = async (req, res) => {
    // console.log("Create Enquiry Request Body:", req.body);
  try {
    const enquiryData = req.body;

    // Check duplicate enquiry number
    const existingEnquiry = await Enquiry.findOne({
      enquiryNumber: enquiryData.enquiryNumber,
    });

    if (existingEnquiry) {
      return res.status(409).json({
        success: false,
        message: "Enquiry number already exists",
      });
    }

    const enquiry = await Enquiry.create(enquiryData);

    const populatedEnquiry = await Enquiry.findById(enquiry._id)
      .populate("customerId")
      .populate("products.item");

    res.status(201).json({
      success: true,
      message: "Enquiry created successfully",
      data: populatedEnquiry,
    });
  } catch (err) {
    console.error("Create Enquiry Error:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};


// =====================================================
// GET ALL ENQUIRIES
// =====================================================

exports.getAllEnquiries = async (req, res) => {
  try {
    const enquiries = await Enquiry.find()
      .populate("customerId")
      .populate("products.item")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: enquiries.length,
      data: enquiries,
    });
  } catch (err) {
    console.error("Get Enquiries Error:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};


// =====================================================
// GET SINGLE ENQUIRY
// =====================================================

exports.getEnquiryById = async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id)
      .populate("customerId")
      .populate("products.item");

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found",
      });
    }

    res.json({
      success: true,
      data: enquiry,
    });
  } catch (err) {
    console.error("Get Enquiry Error:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};


// =====================================================
// UPDATE ENQUIRY
// =====================================================

exports.updateEnquiry = async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found",
      });
    }

    // If enquiry number is being changed,
    // make sure another enquiry doesn't already use it.
    if (
      req.body.enquiryNumber &&
      req.body.enquiryNumber !== enquiry.enquiryNumber
    ) {
      const duplicate = await Enquiry.findOne({
        enquiryNumber: req.body.enquiryNumber,
        _id: { $ne: req.params.id },
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Enquiry number already exists",
        });
      }
    }

    Object.assign(enquiry, req.body);

    await enquiry.save();

    const updatedEnquiry = await Enquiry.findById(enquiry._id)
      .populate("customerId")
      .populate("products.item");

    res.json({
      success: true,
      message: "Enquiry updated successfully",
      data: updatedEnquiry,
    });
  } catch (err) {
    console.error("Update Enquiry Error:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};


// =====================================================
// DELETE ENQUIRY
// =====================================================

exports.deleteEnquiry = async (req, res) => {
  try {
    const enquiry = await Enquiry.findByIdAndDelete(req.params.id);

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found",
      });
    }

    res.json({
      success: true,
      message: "Enquiry deleted successfully",
    });
  } catch (err) {
    console.error("Delete Enquiry Error:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};


// =====================================================
// GET ENQUIRIES BY CUSTOMER
// =====================================================

exports.getEnquiriesByCustomer = async (req, res) => {
  try {
    const enquiries = await Enquiry.find({
      customerId: req.params.customerId,
    })
      .populate("customerId")
      .populate("products.item")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: enquiries.length,
      data: enquiries,
    });
  } catch (err) {
    console.error("Get Customer Enquiries Error:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};