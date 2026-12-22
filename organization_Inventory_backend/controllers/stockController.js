// controllers/stockController.js
const StockTransaction = require("../models/StockTransaction");
const InventoryBatch = require("../models/InventoryBatch");
const Vendor = require("../models/Vendor");
const Stock = require("../models/Stock");
const BOM = require("../models/BOM");
const Item = require("../models/Item");
const mongoose = require("mongoose");
const { consumeFIFO } =
  require("../services/fifoService");

// =========================
// 📦 CREATE MANUAL TRANSACTION
// =========================
exports.createTransaction = async (req, res) => {
  // console.log("Creating transaction with data:", req.body);
  try {
    // const { item, type, quantity, note } = req.body;
    const {
      item,
      type,
      quantity,

      vendor,
      unitPrice,

      transactionDate,

      totalAmount,

      note
    } = req.body;

    if (!item || !type || !quantity) {
      return res.status(400).json({
        message: "item, type, quantity required",
      });
    }

    // 1️⃣ Save transaction
    const tx = await StockTransaction.create({
      item,
      vendor,
      unitPrice,
      totalAmount: totalAmount || (unitPrice * quantity),
      type,
      quantity,
      reason: "MANUAL",
      note,
    });

    if (type === "IN") {

      await InventoryBatch.create({

        item,

        vendor,

        originalQty: quantity,

        remainingQty: quantity,

        unitPrice,

        transactionDate,

        totalAmount,

        stockTransaction: tx._id

      });

    }

    // 2️⃣ Update stock
    const updateQty = type === "IN" ? quantity : -quantity;

    await Stock.findOneAndUpdate(
      { item },
      { $inc: { quantity: updateQty } },
      { upsert: true }
    );

    res.json({ success: true, data: tx });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};


// exports.createTransaction = async (req, res) => {
//   try {
//     const { item, type, quantity, note } = req.body;

//     if (!item || !type || !quantity) {
//       return res.status(400).json({
//         message: "item, type, quantity required",
//       });
//     }

//     // 1️⃣ Save transaction
//     const tx = await StockTransaction.create({
//       item,
//       type,
//       quantity,
//       reason: "MANUAL",
//       note,
//     });

//     // 2️⃣ Update stock
//     const updateQty = type === "IN" ? quantity : -quantity;

//     await Stock.findOneAndUpdate(
//       { item },
//       { $inc: { quantity: updateQty } },
//       { upsert: true }
//     );

//     res.json({ success: true, data: tx });

//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: err.message });
//   }
// };



const consumeStockRecursive = async (
  itemId,
  qty,
  session = null
) => {

  const bom = await BOM.findOne({
    parentItem: itemId
  });

  // PART
  if (!bom) {

    await StockTransaction.create([{
      item: itemId,
      type: "OUT",
      quantity: qty,
      reason: "AUTO_CONSUME"
    }], { session });

    await Stock.findOneAndUpdate(
      { item: itemId },
      { $inc: { quantity: -qty } },
      { upsert: true, session }
    );

    await consumeFIFO(
      itemId,
      qty,
      session
    );

    return;
  }

  const componentIds =
    bom.components.map(c => c.item);

  const items =
    await Item.find({
      _id: { $in: componentIds }
    });

  const itemMap = {};

  items.forEach(item => {
    itemMap[item._id.toString()] = item;
  });

  for (const comp of bom.components) {

    const requiredQty =
      comp.quantity * qty;

    const componentItem =
      itemMap[comp.item.toString()];

    if (
      componentItem.type ===
      "SUBASSEMBLY"
    ) {

      await StockTransaction.create([{
        item: comp.item,
        type: "OUT",
        quantity: requiredQty,
        reason: "AUTO_CONSUME"
      }], { session });

      await Stock.findOneAndUpdate(
        { item: comp.item },
        {
          $inc: {
            quantity: -requiredQty
          }
        },
        {
          upsert: true,
          session
        }
      );

      await consumeFIFO(
        comp.item,
        requiredQty,
        session
      );

      continue;
    }

    await consumeStockRecursive(
      comp.item,
      requiredQty,
      session
    );
  }
};


// =========================
// ⚙️ PRODUCE ITEM (BOM)
// =========================

// exports.produceItem = async (req, res) => {
//   try {
//     const { itemId, quantity } = req.body;

//     const bom = await BOM.findOne({ parentItem: itemId });

//     if (!bom) {
//       return res.status(400).json({
//         message: "No BOM found",
//       });
//     }

//     // 🔍 Check stock availability
//     for (const comp of bom.components) {
//       const stock = await Stock.findOne({ item: comp.item });

//       const requiredQty = comp.quantity * quantity;

//       if (!stock || stock.quantity < requiredQty) {
//         return res.status(400).json({
//           message: `Insufficient stock for component`,
//         });
//       }
//     }

//     // 🔻 Deduct components
//     for (const comp of bom.components) {
//       const deductQty = comp.quantity * quantity;

//       await StockTransaction.create({
//         item: comp.item,
//         type: "OUT",
//         quantity: deductQty,
//         reason: "AUTO_CONSUME",
//       });

//       await Stock.findOneAndUpdate(
//         { item: comp.item },
//         { $inc: { quantity: -deductQty } }
//       );
//     }

//     // 🔺 Add final product
//     await StockTransaction.create({
//       item: itemId,
//       type: "IN",
//       quantity,
//       reason: "PRODUCTION",
//     });

//     await Stock.findOneAndUpdate(
//       { item: itemId },
//       { $inc: { quantity } },
//       { upsert: true }
//     );

//     res.json({
//       success: true,
//       message: "Production completed",
//     });

//   } catch (err) {
//     console.error(err);
//     res.status(500).json({
//       message: "Production failed",
//     });
//   }
// };

exports.produceItem = async (
  req,
  res
) => {

  const session =
    await mongoose.startSession();

  session.startTransaction();

  try {

    const {
      itemId,
      quantity
    } = req.body;

    if (!itemId || !quantity) {
      throw new Error(
        "itemId and quantity required"
      );
    }

    await consumeStockRecursive(
      itemId,
      quantity,
      session
    );

    const tx =
      await StockTransaction.create([{
        item: itemId,
        type: "IN",
        quantity,
        reason: "PRODUCTION"
      }], { session });

    await Stock.findOneAndUpdate(
      { item: itemId },
      { $inc: { quantity } },
      {
        upsert: true,
        session
      }
    );

    await InventoryBatch.create([{
      item: itemId,

      originalQty: quantity,

      remainingQty: quantity,

      unitPrice: 0,

      transactionDate:
        new Date(),

      stockTransaction:
        tx[0]._id
    }], { session });

    await session.commitTransaction();

    session.endSession();

    res.json({
      success: true,
      message:
        "Production completed"
    });

  } catch (err) {

    await session.abortTransaction();

    session.endSession();

    console.error(err);

    res.status(500).json({
      message: err.message
    });
  }
};



// =========================
// 📊 GET TRANSACTIONS
// =========================
exports.getTransactions = async (req, res) => {
  try {
    const data = await StockTransaction.find()
      .populate("item", "name type")
      .populate(
        "vendor",
        "vendorCompanyName uvn"
      )
      .sort({ createdAt: -1 });

      // console.log("Fetched transactions:", data);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// =========================
// ⚡ FAST STOCK SUMMARY
// =========================
exports.getStockSummary = async (req, res) => {
  try {
    const data = await Stock.find()
      .populate("item", "name type image")
      .sort({ updatedAt: -1 });

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// exports.bulkStockUpload = async (req, res) => {
//   try {
//     const rows = req.body; // array

//     if (!Array.isArray(rows) || !rows.length) {
//       return res.status(400).json({ message: "No data provided" });
//     }

//     for (const row of rows) {
//       const { item, type, quantity, reason } = row;

//       await StockTransaction.create({
//         item,
//         type,
//         quantity,
//         reason: reason || "BULK_UPLOAD",
//       });

//       const updateQty = type === "IN" ? quantity : -quantity;

//       await Stock.findOneAndUpdate(
//         { item },
//         { $inc: { quantity: updateQty } },
//         { upsert: true }
//       );
//     }

//     res.json({
//       success: true,
//       message: "Bulk stock updated",
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: err.message });
//   }
// };

exports.bulkStockUpload = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const rows = req.body;

    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error("No rows received");
    }

    // ==========================
    // Preload Items
    // ==========================
    const allItems = await Item.find(
      {},
      {
        _id: 1,
        invNumber: 1,
      }
    ).lean();

    const itemMap = new Map();

    allItems.forEach((item) => {
      itemMap.set(item.invNumber, item);
    });

    // ==========================
    // Preload Vendors
    // ==========================
    const allVendors = await Vendor.find(
      {},
      {
        _id: 1,
        vendorCode: 1,
      }
    ).lean();

    const vendorMap = new Map();

    allVendors.forEach((vendor) => {
      vendorMap.set(
        vendor.vendorCode,
        vendor
      );
    });

    // ==========================
    // Process Rows
    // ==========================
    for (const row of rows) {
      const {
        invNumber,
        vendor,
        type,
        quantity,
        reason,
        note,
        unitPrice,
        date,
      } = row;

      const qty = Number(quantity);
      const price = Number(unitPrice || 0);

      if (!invNumber) {
        throw new Error(
          "invNumber is required"
        );
      }

      if (
        !type ||
        !["IN", "OUT"].includes(type)
      ) {
        throw new Error(
          `Invalid transaction type for ${invNumber}`
        );
      }

      if (!qty || qty <= 0) {
        throw new Error(
          `Invalid quantity for ${invNumber}`
        );
      }

      const item =
        itemMap.get(invNumber);

      if (!item) {
        throw new Error(
          `Item not found: ${invNumber}`
        );
      }

      const vendorDoc = vendor
        ? vendorMap.get(vendor)
        : null;

      const totalAmount =
        qty * price;

      // ==========================
      // Create Transaction
      // ==========================
      const tx =
        await StockTransaction.create(
          [
            {
              item: item._id,

              vendor:
                vendorDoc?._id,

              type,

              quantity: qty,

              reason:
                reason || "MANUAL",

              note,

              unitPrice: price,

              totalAmount,

              transactionDate:
                date ||
                new Date(),
            },
          ],
          { session }
        );

      const transaction =
        tx[0];

      // ==========================
      // Create Batch
      // ==========================
      if (type === "IN") {
        await InventoryBatch.create(
          [
            {
              item: item._id,

              vendor:
                vendorDoc?._id,

              originalQty: qty,

              remainingQty: qty,

              unitPrice: price,

              totalAmount,

              transactionDate:
                date ||
                new Date(),

              stockTransaction:
                transaction._id,
            },
          ],
          { session }
        );
      }

      // ==========================
      // Update Stock
      // ==========================
      const updateQty =
        type === "IN"
          ? qty
          : -qty;

      await Stock.findOneAndUpdate(
        {
          item: item._id,
        },
        {
          $inc: {
            quantity: updateQty,
          },
        },
        {
          upsert: true,
          new: true,
          session,
        }
      );
    }

    await session.commitTransaction();

    res.json({
      success: true,
      processedRows: rows.length,
      message:
        "Bulk stock uploaded successfully",
    });
  } catch (err) {
    await session.abortTransaction();

    console.error(
      "Bulk Upload Error:",
      err
    );

    res.status(500).json({
      success: false,
      message: err.message,
    });
  } finally {
    session.endSession();
  }
};

// exports.bulkStockUpload = async (req, res) => {
//   try {
//     const rows = req.body;

//     for (const row of rows) {
//       const { invNumber, type, quantity, reason, note } = row;

//       // 🔍 FIND ITEM BY invNumber
//       const item = await Item.findOne({ invNumber });

//       if (!item) {
//         console.log("Item not found:", invNumber);
//         continue;
//       }

//       // 1️⃣ Create transaction
//       await StockTransaction.create({
//         item: item._id,
//         type,
//         quantity,
//         reason,
//         note,
//       });

//       // 2️⃣ Update stock
//       const updateQty = type === "IN" ? quantity : -quantity;

//       await Stock.findOneAndUpdate(
//         { item: item._id },
//         { $inc: { quantity: updateQty } },
//         { upsert: true }
//       );
//     }

//     res.json({
//       success: true,
//       message: "Bulk stock updated using invNumber",
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: err.message });
//   }
// };


exports.getInventoryBatches = async (
  req,
  res
) => {
  try {
    const data =
      await InventoryBatch.find()
        .populate(
          "item",
          "name type image"
        )
        .populate(
          "vendor",
          "name vendorCode"
        )
        .sort({
          transactionDate: 1,
        });

    res.json(data);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};