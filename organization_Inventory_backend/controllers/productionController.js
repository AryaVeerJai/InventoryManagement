// controllers/productionController.js
const mongoose = require("mongoose");

const StockTransaction = require("../models/StockTransaction");
const Stock = require("../models/Stock");
const InventoryBatch = require("../models/InventoryBatch");
// const { consumeStockRecursive } = require("../services/stockService");
const {
  consumeDirectComponents
} = require("../services/stockService");

const {
  consumeFIFO
} = require("../services/fifoService");

exports.produceItem = async (req, res) => {
  // console.log("Production request received:", req.body);

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { itemId, quantity } = req.body;

    if (!itemId || !quantity) {
      throw new Error("itemId and quantity required");
    }

    // 1️⃣ Deduct components (recursive)
    // await consumeStockRecursive(itemId, quantity, session);

    await consumeDirectComponents(
      itemId,
      quantity,
      session
    );

    // 2️⃣ Add production transaction
    // await StockTransaction.create([{
    //   item: itemId,
    //   type: "IN",
    //   quantity,
    //   reason: "PRODUCTION"
    // }], { session });

    const [tx] = await StockTransaction.create([{
      item: itemId,
      type: "IN",
      quantity,
      reason: "PRODUCTION"
    }], { session });

    await InventoryBatch.create([{
      item: itemId,

      vendor_0: true,

      originalQty: quantity,

      remainingQty: quantity,

      unitPrice: 0,

      transactionDate: new Date(),

      stockTransaction: tx._id
    }], { session });

    // 3️⃣ 🔥 UPDATE ACTUAL STOCK (THIS WAS MISSING)
    await Stock.findOneAndUpdate(
      { item: itemId },
      { $inc: { quantity: quantity } },
      { upsert: true, session }
    );

    // await consumeFIFO(
    //   comp.item,
    //   requiredQty,
    //   session
    // );

    await session.commitTransaction();
    session.endSession();

    res.json({ message: "Production completed" });

  } catch (err) {
    await session.abortTransaction();
    session.endSession();

    console.error(err);
    res.status(500).json({ message: err.message });
  }
};



// exports.produceItem = async (req, res) => {
//   console.log("Production request received:", req.body);

//   const session = await mongoose.startSession();
//   session.startTransaction();

//   try {
//     const { itemId, quantity } = req.body;

//     if (!itemId || !quantity) {
//       throw new Error("itemId and quantity required");
//     }

//     // 1️⃣ Deduct components (recursive)
//     await consumeStockRecursive(itemId, quantity, session);

//     // 2️⃣ Add production transaction
//     await StockTransaction.create([{
//       item: itemId,
//       type: "IN",
//       quantity,
//       reason: "PRODUCTION"
//     }], { session });

//     // 3️⃣ 🔥 UPDATE ACTUAL STOCK (THIS WAS MISSING)
//     await Stock.findOneAndUpdate(
//       { item: itemId },
//       { $inc: { quantity: quantity } },
//       { upsert: true, session }
//     );

//     await session.commitTransaction();
//     session.endSession();

//     res.json({ message: "Production completed" });

//   } catch (err) {
//     await session.abortTransaction();
//     session.endSession();

//     console.error(err);
//     res.status(500).json({ message: err.message });
//   }
// };