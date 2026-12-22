// // routes/vendorRoutes.js

// const express = require("express");
// const router = express.Router();

// const Vendor =
//   require("../models/Vendor");

// router.get("/", async (req, res) => {
//   const vendors =
//     await Vendor.find().sort({
//       name: 1,
//     });

//   res.json(vendors);
// });

// module.exports = router;


// const express = require("express");

// const router = express.Router();

// const controller = require(
//   "../controllers/vendorController"
// );

// router.post(
//   "/",
//   controller.createVendor
// );

// router.get(
//   "/",
//   controller.getVendors
// );

// router.get(
//   "/:id",
//   controller.getVendorById
// );

// router.put(
//   "/:id",
//   controller.updateVendor
// );

// router.delete(
//   "/:id",
//   controller.deleteVendor
// );

// module.exports = router;

// routes/vendorRoutes.js
const express = require('express');
const router = express.Router();
const vendorController = require('../controllers/vendorController');

// Vendor routes
router.get('/', vendorController.getVendors);
router.get('/:id', vendorController.getVendorById);
router.post('/', vendorController.createVendor);
router.post('/bulk-upload', vendorController.bulkCreateVendors);
router.put('/:id', vendorController.updateVendor);
router.delete('/:id', vendorController.deleteVendor);

module.exports = router;