// routes/itemRoutes.js
const express = require("express");
const router = express.Router();
const controller = require("../controllers/itemController");
const { upload } = require("../middleware/fileupload");
const uploadCsv = require("../middleware/uploadCsv");

// Create item
// router.post("/", controller.createItem);

router.put(
  "/upload-images",

  // (req, res, next) => {
  //   console.log("\n=================================");
  //   console.log("🔥 BULK IMAGE ROUTE HIT");
  //   console.log("URL:", req.originalUrl);
  //   console.log("METHOD:", req.method);
  //   console.log("CONTENT-TYPE:", req.headers["content-type"]);
  //   console.log("=================================\n");

  //   next();
  // },

  upload.array("images", 100),

  // (req, res, next) => {
  //   console.log("\n=================================");
  //   console.log("🔥 MULTER SUCCESS");
  //   console.log("FILES:", req.files);
  //   console.log("=================================\n");

  //   next();
  // },

  controller.bulkUploadItemImages
);

router.post(
  "/",
  upload.single("image"),
  controller.createItem
);

// Get all items
router.get("/", controller.getAllItems);

router.get("/last-number/:type", controller.getLastNumber);
router.get("/last-uin", controller.getLastUin)

// Get single item
router.get("/:id", controller.getItemById);

// Update item
router.put(
    "/:id",
    upload.single("image"),
    controller.updateItem
);
// router.put("/:id", controller.updateItem);

// Delete item
router.delete("/:id", controller.deleteItem);

router.post(
  "/bulk-upload",
  uploadCsv.single("file"),
  controller.bulkUploadItems
);

// router.put(
//   "/upload-images",
//   upload.array("images", 100),
//   controller.bulkUploadItemImages
// );



module.exports = router;


// Net version of dynamicPartRoutes