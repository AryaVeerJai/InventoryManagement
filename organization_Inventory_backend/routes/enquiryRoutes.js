const express = require("express");

const router = express.Router();

const {
  createEnquiry,
  getAllEnquiries,
  getEnquiryById,
  updateEnquiry,
  deleteEnquiry,
  getEnquiriesByCustomer,
} = require("../controllers/enquiryController");


// Create enquiry
router.post("/", createEnquiry);


// Get all enquiries
router.get("/", getAllEnquiries);


// Get enquiries by customer
router.get("/customer/:customerId", getEnquiriesByCustomer);


// Get single enquiry
router.get("/:id", getEnquiryById);


// Update enquiry
router.put("/:id", updateEnquiry);


// Delete enquiry
router.delete("/:id", deleteEnquiry);


module.exports = router;