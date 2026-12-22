// // // routes/customerRoutes.js

// const express = require("express");

// const router = express.Router();

// const controller = require(
//   "../controllers/customerController"
// );

// router.post(
//   "/",
//   controller.createCustomer
// );

// router.get(
//   "/",
//   controller.getCustomers
// );

// router.get(
//   "/:id",
//   controller.getCustomerById
// );

// router.put(
//   "/:id",
//   controller.updateCustomer
// );

// router.delete(
//   "/:id",
//   controller.deleteCustomer
// );

// module.exports = router;


const router = require('express').Router();
const customerController = require('../controllers/customerController');

// Customer routes
router.get('/', customerController.getCustomers);
router.get('/:id', customerController.getCustomerById);
router.post('/', customerController.createCustomer);
router.post('/bulk-upload', customerController.bulkCreateCustomers);
router.put('/:id', customerController.updateCustomer);
router.delete('/:id', customerController.deleteCustomer);

module.exports = router;