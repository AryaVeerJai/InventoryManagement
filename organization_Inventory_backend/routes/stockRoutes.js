// routes/stockRoutes.js
const express = require("express");
const router = express.Router();

const {
  createTransaction,
  produceItem,
  getTransactions,
  getStockSummary,
  bulkStockUpload,
  getInventoryBatches,
} = require("../controllers/stockController");

router.post("/create", createTransaction);
router.post("/bulk-upload", bulkStockUpload);
router.post("/produce", produceItem);

router.get("/", getTransactions);
router.get("/summary", getStockSummary);

router.get("/lots", getInventoryBatches);

module.exports = router;