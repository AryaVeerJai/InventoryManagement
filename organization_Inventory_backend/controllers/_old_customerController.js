const Customer = require("../models/Customer");

exports.createCustomer = async (
  req,
  res
) => {
  try {
    const customer =
      await Customer.create(req.body);

    res.status(201).json(customer);
  } catch (err) {
    res.status(400).json({
      message: err.message,
    });
  }
};

exports.getCustomers = async (
  req,
  res
) => {
  try {
    const customers =
      await Customer.find().sort({
        createdAt: -1,
      });

    res.json(customers);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.getCustomerById = async (
  req,
  res
) => {
  try {
    const customer =
      await Customer.findById(
        req.params.id
      );

    if (!customer) {
      return res.status(404).json({
        message:
          "Customer not found",
      });
    }

    res.json(customer);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.updateCustomer = async (
  req,
  res
) => {
  try {
    const customer =
      await Customer.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
      );

    res.json(customer);
  } catch (err) {
    res.status(400).json({
      message: err.message,
    });
  }
};

exports.deleteCustomer = async (
  req,
  res
) => {
  try {
    await Customer.findByIdAndDelete(
      req.params.id
    );

    res.json({
      message:
        "Customer deleted successfully",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};