// services/stockService.js
const BOM = require("../models/BOM");
const Stock = require("../models/Stock");
const StockTransaction = require("../models/StockTransaction");

const {
  consumeFIFO
} = require("./fifoService");

const consumeDirectComponents = async (
  parentItemId,
  productionQty,
  session = null
) => {

  const bom = await BOM.findOne({
    parentItem: parentItemId
  });

  if (!bom) {
    throw new Error(
      "No BOM found for item"
    );
  }

  for (const comp of bom.components) {

    const requiredQty =
      comp.quantity * productionQty;

    await StockTransaction.create([{
      item: comp.item,
      type: "OUT",
      quantity: requiredQty,
      reason: "AUTO_CONSUME"
    }], { session });

    await consumeFIFO(
      comp.item,
      requiredQty,
      session
    );

    await Stock.findOneAndUpdate(
      { item: comp.item },
      { $inc: { quantity: -requiredQty } },
      { upsert: true, session }
    );
  }
};

module.exports = {
  consumeDirectComponents
};




// const BOM = require("../models/BOM");
// const Item = require("../models/Item");
// const Stock = require("../models/Stock");
// const StockTransaction = require("../models/StockTransaction");

// const {
//   consumeFIFO
// } = require("../services/fifoService");

// const consumeStockRecursive = async (
//   itemId,
//   qty,
//   session = null
// ) => {

//   const item = await Item.findById(itemId);

//   if (!item) {
//     throw new Error("Item not found");
//   }

//   const bom = await BOM.findOne({
//     parentItem: itemId
//   });

//   // ==================================================
//   // PART
//   // ==================================================
//   if (!bom) {

//     await StockTransaction.create([{
//       item: itemId,
//       type: "OUT",
//       quantity: qty,
//       reason: "AUTO_CONSUME"
//     }], { session });

//     await consumeFIFO(
//       itemId,
//       qty,
//       session
//     );

//     await Stock.findOneAndUpdate(
//       { item: itemId },
//       { $inc: { quantity: -qty } },
//       { upsert: true, session }
//     );

//     return;
//   }

//   // ==================================================
//   // SUBASSEMBLY / ASSEMBLY
//   // ==================================================

//   const stock = await Stock.findOne({
//     item: itemId
//   });

//   const availableQty =
//     stock?.quantity || 0;

//   // Use existing stock first
//   if (availableQty >= qty) {

//     await StockTransaction.create([{
//       item: itemId,
//       type: "OUT",
//       quantity: qty,
//       reason: "AUTO_CONSUME"
//     }], { session });

//     await consumeFIFO(
//       itemId,
//       qty,
//       session
//     );

//     await Stock.findOneAndUpdate(
//       { item: itemId },
//       { $inc: { quantity: -qty } },
//       { upsert: true, session }
//     );

//     return;
//   }

//   // Consume available stock first
//   if (availableQty > 0) {

//     await StockTransaction.create([{
//       item: itemId,
//       type: "OUT",
//       quantity: availableQty,
//       reason: "AUTO_CONSUME"
//     }], { session });

//     await consumeFIFO(
//       itemId,
//       availableQty,
//       session
//     );

//     await Stock.findOneAndUpdate(
//       { item: itemId },
//       { $inc: { quantity: -availableQty } },
//       { upsert: true, session }
//     );
//   }

//   // Remaining qty must be built
//   const remainingToBuild =
//     qty - availableQty;

//   for (const comp of bom.components) {

//     const requiredQty =
//       comp.quantity *
//       remainingToBuild;

//     await consumeStockRecursive(
//       comp.item,
//       requiredQty,
//       session
//     );
//   }
// };

// module.exports = {
//   consumeStockRecursive
// };


// const BOM = require("../models/BOM");
// const StockTransaction = require("../models/StockTransaction");
// const Stock = require("../models/Stock");
// const {
//   consumeFIFO
// } = require("../services/fifoService");

// // 🔁 Recursive consumption
// const consumeStockRecursive = async (itemId, qty, session = null) => {
//   const bom = await BOM.findOne({ parentItem: itemId });

//   // 👉 If NO BOM → PART → deduct directly
//   if (!bom) {
//     // 1️⃣ Create transaction
//     await StockTransaction.create([{
//       item: itemId,
//       type: "OUT",
//       quantity: qty,
//       reason: "AUTO_CONSUME"
//     }], { session });

//     // // 2️⃣ Update actual stock
//     // await Stock.findOneAndUpdate(
//     //   { item: itemId },
//     //   { $inc: { quantity: -qty } },
//     //   { upsert: true, session }
//     // );
//     // await consumeFIFO(
//     //   { item: itemId },
//     //   { $inc: { quantity: -qty } },
//     //   { upsert: true, session }
//     // );

//     await consumeFIFO(
//       itemId,
//       qty,
//       session
//     );

//     // 2️⃣ Update actual stock  Deduct summary stock
//     await Stock.findOneAndUpdate(
//       { item: itemId },
//       { $inc: { quantity: -qty } },
//       { upsert: true, session }
//     );

//     return;
//   }

//   // 👉 If BOM exists → go deeper
//   for (const comp of bom.components) {
//     const requiredQty = comp.quantity * qty;

//     await consumeStockRecursive(
//       comp.item,
//       requiredQty,
//       session
//     );
//   }
// };

// // const consumeStockRecursive = async (itemId, qty, session = null) => {
// //   const bom = await BOM.findOne({ parentItem: itemId });

// //   // 👉 If NO BOM → PART → deduct directly
// //   if (!bom) {
// //     // 1️⃣ Create transaction
// //     await StockTransaction.create([{
// //       item: itemId,
// //       type: "OUT",
// //       quantity: qty,
// //       reason: "AUTO_CONSUME"
// //     }], { session });

// //     // 2️⃣ Update actual stock
// //     await Stock.findOneAndUpdate(
// //       { item: itemId },
// //       { $inc: { quantity: -qty } },
// //       { upsert: true, session }
// //     );

// //     return;
// //   }

// //   // 👉 If BOM exists → go deeper
// //   for (const comp of bom.components) {
// //     const requiredQty = comp.quantity * qty;

// //     await consumeStockRecursive(
// //       comp.item,
// //       requiredQty,
// //       session
// //     );
// //   }
// // };

// module.exports = {
//   consumeStockRecursive,
// };