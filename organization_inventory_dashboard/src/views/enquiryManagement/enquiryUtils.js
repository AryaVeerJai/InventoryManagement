// ============================================================
// ENQUIRY UTILITY FUNCTIONS
// ============================================================

/**
 * Convert API ISO date into HTML input[type="date"] format.
 *
 * Example:
 * 2026-09-01T00:00:00.000Z
 * =>
 * 2026-09-01
 */
export const formatDateForInput = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return parsedDate.toISOString().split("T")[0];
};


// ============================================================
// EMPTY EDIT FORM
// ============================================================

export const getEmptyEnquiryForm = () => ({
  enquiryNumber: "",
  offerNumber: "",
  rev: "",

  enquiryIncomingDate: "",
  enquiryTenderCloseDate: "",

  customerId: "",

  brandName: "",
  contactName: "",
  email: "",
  phone: "",
  address: "",
  gstNumber: "",

  systemRequired: "",
  offerSentDate: "",

  projectName: "",
  make: "",
  consultant: "",
  enquiryGeneratedBy: "",
  responsible: "",

  nooftimesContactedCustomer: 0,
  probabilityOfConversion: "",

  products: [],

  subtotal: 0,
  gstPercent: 0,
  gstAmount: 0,
  grandTotal: 0,
});


// ============================================================
// GET CUSTOMER ID
// ============================================================
//
// customerId may be:
//
// {
//   _id: "...",
//   customerLegalName: "..."
// }
//
// OR:
//
// "6a350de8d7473454aa500e14"
//

export const getCustomerId = (customerId) => {
  if (!customerId) {
    return "";
  }

  if (typeof customerId === "object") {
    return customerId?._id || "";
  }

  return customerId;
};


// ============================================================
// GET PRODUCT ID
// ============================================================
//
// product.item may be:
//
// {
//   _id: "...",
//   name: "Mouse"
// }
//
// OR:
//
// "6a0184411017a4365ab35d15"
//

export const getProductId = (item) => {
  if (!item) {
    return "";
  }

  if (typeof item === "object") {
    return item?._id || "";
  }

  return item;
};


// ============================================================
// GET PRODUCT DISPLAY NAME
// ============================================================

export const getProductName = (item) => {
  if (!item) {
    return "-";
  }

  if (typeof item === "object") {
    return (
      item?.name ||
      item?.itemName ||
      item?.productName ||
      item?.description ||
      item?._id ||
      "-"
    );
  }

  return item;
};


// ============================================================
// GET PRODUCT INVENTORY NUMBER
// ============================================================

export const getProductInventoryNumber = (item) => {
  if (!item || typeof item !== "object") {
    return "-";
  }

  return item?.invNumber || "-";
};


// ============================================================
// PREPARE ENQUIRY FOR EDITING
// ============================================================
//
// Converts the API response into the exact structure
// required by EditEnquiryModal.
//

export const prepareEnquiryForEdit = (enquiry) => {
  if (!enquiry) {
    return getEmptyEnquiryForm();
  }

  const customerId = getCustomerId(
    enquiry.customerId
  );

  const products = Array.isArray(enquiry.products)
    ? enquiry.products.map((product) => ({
        // Keep populated object here.
        // This allows us to display product name/inventory no.
        item: product?.item || "",

        quantity: Number(
          product?.quantity || 0
        ),

        unitPrice: Number(
          product?.unitPrice || 0
        ),

        totalPrice: Number(
          product?.totalPrice || 0
        ),
      }))
    : [];

  return {
    enquiryNumber:
      enquiry.enquiryNumber || "",

    offerNumber:
      enquiry.offerNumber || "",

    rev:
      enquiry.rev || "",

    enquiryIncomingDate:
      formatDateForInput(
        enquiry.enquiryIncomingDate
      ),

    enquiryTenderCloseDate:
      formatDateForInput(
        enquiry.enquiryTenderCloseDate
      ),

    customerId,

    brandName:
      enquiry.brandName || "",

    contactName:
      enquiry.contactName || "",

    email:
      enquiry.email || "",

    phone:
      enquiry.phone || "",

    address:
      enquiry.address || "",

    gstNumber:
      enquiry.gstNumber || "",

    systemRequired:
      enquiry.systemRequired || "",

    offerSentDate:
      formatDateForInput(
        enquiry.offerSentDate
      ),

    projectName:
      enquiry.projectName || "",

    make:
      enquiry.make || "",

    consultant:
      enquiry.consultant || "",

    enquiryGeneratedBy:
      enquiry.enquiryGeneratedBy || "",

    responsible:
      enquiry.responsible || "",

    nooftimesContactedCustomer:
      Number(
        enquiry.nooftimesContactedCustomer || 0
      ),

    probabilityOfConversion:
      enquiry.probabilityOfConversion || "",

    products,

    subtotal:
      Number(enquiry.subtotal || 0),

    gstPercent:
      Number(enquiry.gstPercent || 0),

    gstAmount:
      Number(enquiry.gstAmount || 0),

    grandTotal:
      Number(enquiry.grandTotal || 0),
  };
};


// ============================================================
// CALCULATE ENQUIRY TOTALS
// ============================================================

export const calculateEnquiryTotals = (
  products = [],
  gstPercent = 0
) => {
  const subtotal = products.reduce(
    (sum, product) => {
      const quantity =
        Number(product?.quantity || 0);

      const unitPrice =
        Number(product?.unitPrice || 0);

      return (
        sum +
        quantity * unitPrice
      );
    },
    0
  );

  const gst = Number(gstPercent || 0);

  const gstAmount =
    (subtotal * gst) / 100;

  const grandTotal =
    subtotal + gstAmount;

  return {
    subtotal,
    gstPercent: gst,
    gstAmount,
    grandTotal,
  };
};


// ============================================================
// PREPARE UPDATE PAYLOAD
// ============================================================
//
// IMPORTANT:
// Backend should receive IDs, not populated objects.
//

export const prepareEnquiryUpdatePayload = (
  form
) => {
  return {
    enquiryNumber:
      form.enquiryNumber || "",

    offerNumber:
      form.offerNumber || "",

    rev:
      form.rev || "",

    enquiryIncomingDate:
      form.enquiryIncomingDate || null,

    enquiryTenderCloseDate:
      form.enquiryTenderCloseDate || null,

    customerId:
      getCustomerId(form.customerId),

    brandName:
      form.brandName || "",

    contactName:
      form.contactName || "",

    email:
      form.email || "",

    phone:
      form.phone || "",

    address:
      form.address || "",

    gstNumber:
      form.gstNumber || "",

    systemRequired:
      form.systemRequired || "",

    offerSentDate:
      form.offerSentDate || null,

    projectName:
      form.projectName || "",

    make:
      form.make || "",

    consultant:
      form.consultant || "",

    enquiryGeneratedBy:
      form.enquiryGeneratedBy || "",

    responsible:
      form.responsible || "",

    nooftimesContactedCustomer:
      Number(
        form.nooftimesContactedCustomer || 0
      ),

    probabilityOfConversion:
      form.probabilityOfConversion || "",

    products:
      Array.isArray(form.products)
        ? form.products.map((product) => {
            const quantity =
              Number(
                product?.quantity || 0
              );

            const unitPrice =
              Number(
                product?.unitPrice || 0
              );

            return {
              item:
                getProductId(
                  product?.item
                ),

              quantity,

              unitPrice,

              totalPrice:
                quantity * unitPrice,
            };
          })
        : [],

    subtotal:
      Number(form.subtotal || 0),

    gstPercent:
      Number(form.gstPercent || 0),

    gstAmount:
      Number(form.gstAmount || 0),

    grandTotal:
      Number(form.grandTotal || 0),
  };
};


// ============================================================
// MONEY FORMATTER
// ============================================================

export const formatCurrency = (value) => {
  return `₹${Number(value || 0).toLocaleString(
    "en-IN",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  )}`;
};

