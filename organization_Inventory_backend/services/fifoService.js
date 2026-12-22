const InventoryBatch =
require("../models/InventoryBatch");

async function consumeFIFO(
  itemId,
  requiredQty,
  session = null
) {

  let remaining = requiredQty;

  const batches =
    await InventoryBatch.find({

      item: itemId,

      remainingQty: {
        $gt: 0
      }

    })
    .sort({
      transactionDate: 1,
      createdAt: 1
    })
    .session(session);

  for (const batch of batches) {

    if (remaining <= 0)
      break;

    const consumeQty =
      Math.min(
        batch.remainingQty,
        remaining
      );

    batch.remainingQty -= consumeQty;

    await batch.save({ session });

    remaining -= consumeQty;
  }

  if (remaining > 0) {
    throw new Error(
      "Insufficient stock"
    );
  }
}

module.exports = {
  consumeFIFO
};