// import React, { useEffect, useMemo, useState } from "react";
// import {
//   CButton,
//   CCard,
//   CCardBody,
//   CTable,
//   CTableBody,
//   CTableDataCell,
//   CTableHead,
//   CTableHeaderCell,
//   CTableRow,
//   CSpinner,
// } from "@coreui/react";

// import { api } from "../../services/api";
// import { getConfig } from "../../config";

// const BoqProductSelection = ({
//   products,
//   setProducts,
//   items,
// }) => {

//   const [loading, setLoading] = useState(false);
//   const [openDropdown, setOpenDropdown] = useState(null);

//   const { API_URL } = useMemo(() => getConfig(), []);


//   // =========================
//   // CLOSE DROPDOWN ON OUTSIDE CLICK
//   // (FIXED VERSION)
//   // =========================
//   useEffect(() => {
//     const handleClick = (e) => {
//       if (!e.target.closest(".boq-dropdown-wrapper")) {
//         setOpenDropdown(null);
//       }
//     };

//     document.addEventListener("mousedown", handleClick);
//     return () => document.removeEventListener("mousedown", handleClick);
//   }, []);

//   // =========================
//   // ADD PRODUCT
//   // =========================
//   // const addProduct = () => {
//   //   setProducts((prev) => [
//   //     ...prev,
//   //     {
//   //       item: "",
//   //       quantity: 1,
//   //       search: "",
//   //     },
//   //   ]);
//   // };

//   const addProduct = () => {
//   setProducts((prev) => [
//     ...prev,
//     {
//       item: "",
//       quantity: 1,
//       unitPrice: 0,
//       totalPrice: 0,
//       search: "",
//     },
//   ]);
// };

//   // =========================
//   // UPDATE PRODUCT
//   // =========================
//   // const updateProduct = (index, key, value) => {
//   //   setProducts((prev) => {
//   //     const updated = [...prev];
//   //     updated[index] = {
//   //       ...updated[index],
//   //       [key]: value,
//   //     };
//   //     return updated;
//   //   });
//   // };

//   const updateProduct = (index, key, value) => {
//     console.log("Updating product at index:", index, "key:", key, "value:", value);
//   setProducts((prev) => {
//     const updated = [...prev];

//     updated[index] = {
//       ...updated[index],
//       [key]: value,
//     };

//     const qty = Number(updated[index].quantity || 0);
//     const price = Number(updated[index].unitPrice || 0);

//     updated[index].totalPrice = qty * price;

//     return updated;
//   });
// };

//   // =========================
//   // REMOVE PRODUCT
//   // =========================
//   const removeProduct = (index) => {
//     setProducts((prev) => prev.filter((_, i) => i !== index));
//   };

//   // =========================
//   // GET ITEM
//   // =========================
//   const getItem = (id) =>
//     items.find((i) => String(i._id) === String(id));

//   return (
//     <CCard className="shadow-0 border-0">
//       <CCardBody className="p-3">

//         {/* HEADER */}
//         <div className="d-flex justify-content-between align-items-center mb-3">
//           <h5 className="mb-0">BOQ Product List</h5>

//           <CButton color="primary" onClick={addProduct}>
//             + Add Product
//           </CButton>
//         </div>

//         {/* LOADING */}
//         {loading && (
//           <div className="d-flex align-items-center gap-2 mb-3">
//             <CSpinner size="sm" />
//             Saving...
//           </div>
//         )}

//         {/* TABLE */}
//         <CTable hover>
//           <CTableHead>
//             <CTableRow>
//               <CTableHeaderCell>Product</CTableHeaderCell>
//               <CTableHeaderCell width="150">Qty</CTableHeaderCell>
//               <CTableHeaderCell width="150">
//                 Unit Price
//               </CTableHeaderCell>
//               <CTableHeaderCell width="100">
//                 Total
//               </CTableHeaderCell>
//               <CTableHeaderCell width="90">Action</CTableHeaderCell>

//             </CTableRow>
//           </CTableHead>

//           <CTableBody>
//             {products.length === 0 ? (
//               <CTableRow>
//                 <CTableDataCell colSpan={5} className="text-center text-muted">
//                   No products added
//                 </CTableDataCell>
//               </CTableRow>
//             ) : (
//               products.map((p, index) => {
//                 const itemData = getItem(p.item);

//                 return (
//                   <React.Fragment key={index}>

//                     {/* MAIN ROW */}
//                     <CTableRow>

//                       {/* PRODUCT SELECT */}
//                       <CTableDataCell
//                         className="boq-dropdown-wrapper"
//                         style={{ position: "relative" }}
//                       >
//                         <input
//                           className="form-control"
//                           placeholder="Search product..."
//                           value={p.search || ""}
//                           onChange={(e) =>
//                             updateProduct(index, "search", e.target.value)
//                           }
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             setOpenDropdown(index);
//                           }}
//                         />

//                         {/* DROPDOWN */}
//                         {openDropdown === index && (
//                           <div
//                             className="border bg-white shadow-sm position-absolute w-100"
//                             style={{
//                               zIndex: 9999,
//                               maxHeight: 220,
//                               overflowY: "auto",
//                             }}
//                           >
//                             {items
//                               .filter((i) =>
//                                 i.name
//                                   .toLowerCase()
//                                   .includes((p.search || "").toLowerCase())
//                               )
//                               .slice(0, 50)
//                               .map((i) => (
//                                 <div
//                                   key={i._id}
//                                   className="p-2"
//                                   style={{ cursor: "pointer" }}
//                                   onClick={() => {
//                                     updateProduct(index, "item", i._id);
//                                     updateProduct(index, "search", i.name);
//                                     setOpenDropdown(null);
//                                   }}
//                                 >
//                                   {i.name}{" "}
//                                   <span className="text-muted">
//                                     ({i.type})
//                                   </span>
//                                 </div>
//                               ))}
//                           </div>
//                         )}
//                       </CTableDataCell>

//                       {/* QTY */}
//                       <CTableDataCell>
//                         <input
//                           type="number"
//                           className="form-control"
//                           min={1}
//                           value={p.quantity}
//                           onChange={(e) =>
//                             updateProduct(
//                               index,
//                               "quantity",
//                               Number(e.target.value)
//                             )
//                           }
//                         />
//                       </CTableDataCell>


//                       <CTableDataCell>
//                         <input
//                           type="number"
//                           required="true"
//                           min={0}
//                           className="form-control"
//                           value={p.unitPrice}
//                           onChange={(e) =>
//                             updateProduct(
//                               index,
//                               "unitPrice",
//                               Number(e.target.value)
//                             )
//                           }
//                         />
//                       </CTableDataCell>

//                       <CTableDataCell className="align-content-center">
//                         ₹ {Number(p.totalPrice || 0).toFixed(2)}
//                       </CTableDataCell>
//                       {/* ACTION */}
//                       <CTableDataCell>
//                         <CButton
//                           color="danger"
//                           size="sm"
//                           onClick={() => removeProduct(index)}
//                         >
//                           Remove
//                         </CButton>
//                       </CTableDataCell>
//                     </CTableRow>

//                     {/* DETAILS ROW */}
//                     {itemData && (
//                       <CTableRow>
//                         <CTableDataCell colSpan={5}>
//                           <div className="d-flex align-items-center gap-3">

//                             {/* IMAGE */}
//                             <img
//                               src={`${API_URL}${itemData.image}`}
//                               alt="product"
//                               style={{
//                                 width: 50,
//                                 height: 50,
//                                 objectFit: "contain",
//                               }}
//                             />

//                             {/* INFO */}
//                             <div>
//                               <div className="fw-semibold">
//                                 {itemData.name}
//                               </div>

//                               <div className="text-muted small">
//                                 Inv: {itemData.invNumber} | Type:{" "}
//                                 {itemData.type}
//                               </div>
//                             </div>

//                           </div>
//                         </CTableDataCell>
//                       </CTableRow>
//                     )}

//                   </React.Fragment>
//                 );
//               })
//             )}
//           </CTableBody>
//         </CTable>
//       </CCardBody>
//     </CCard>
//   );
// };

// export default BoqProductSelection;





// import React, { useEffect, useMemo, useState } from "react";
// import {
//   CButton,
//   CCard,
//   CCardBody,
//   CTable,
//   CTableBody,
//   CTableDataCell,
//   CTableHead,
//   CTableHeaderCell,
//   CTableRow,
//   CSpinner,
// } from "@coreui/react";

// import { api } from "../../services/api";
// import { getConfig } from "../../config";

// const BoqProductSelection = ({
//   products,
//   setProducts,
//   items,
// }) => {

//   const [loading, setLoading] = useState(false);
//   const [openDropdown, setOpenDropdown] = useState(null);

//   const { API_URL } = useMemo(() => getConfig(), []);

//   // =========================
//   // CLOSE DROPDOWN ON OUTSIDE CLICK
//   // =========================
//   useEffect(() => {
//     const handleClick = (e) => {
//       if (!e.target.closest(".boq-dropdown-wrapper")) {
//         setOpenDropdown(null);
//       }
//     };

//     document.addEventListener("mousedown", handleClick);

//     return () => {
//       document.removeEventListener("mousedown", handleClick);
//     };
//   }, []);

//   // =========================
//   // ADD PRODUCT
//   // =========================
//   const addProduct = () => {
//     setProducts((prev) => [
//       ...prev,
//       {
//         item: "",
//         quantity: 1,

//         // =========================
//         // INTERNAL PRICING
//         // =========================
//         price: 0,
//         margin: 20,

//         // =========================
//         // CUSTOMER BOQ PRICING
//         // =========================
//         unitPrice: 0,
//         totalPrice: 0,

//         search: "",
//       },
//     ]);
//   };

//   // =========================
//   // UPDATE PRODUCT
//   // =========================
//   const updateProduct = (index, key, value) => {
//     setProducts((prev) => {
//       const updated = [...prev];

//       updated[index] = {
//         ...updated[index],
//         [key]: value,
//       };

//       const product = updated[index];

//       // =========================
//       // INTERNAL PRICE / MARGIN
//       // =========================
//       if (key === "price" || key === "margin") {
//         const price = Number(product.price || 0);
//         const margin = Number(product.margin ?? 20);

//         const calculatedUnitPrice =
//           price + (price * margin) / 100;

//         product.unitPrice = Number(
//           calculatedUnitPrice.toFixed(2)
//         );
//       }

//       // =========================
//       // TOTAL PRICE
//       // =========================
//       const qty = Number(product.quantity || 0);
//       const unitPrice = Number(product.unitPrice || 0);

//       product.totalPrice = Number(
//         (qty * unitPrice).toFixed(2)
//       );

//       return updated;
//     });
//   };

//   // =========================
//   // REMOVE PRODUCT
//   // =========================
//   const removeProduct = (index) => {
//     setProducts((prev) =>
//       prev.filter((_, i) => i !== index)
//     );
//   };

//   // =========================
//   // GET ITEM
//   // =========================
//   const getItem = (id) =>
//     items.find((i) => String(i._id) === String(id));

//   return (
//     <CCard className="shadow-0 border-0">
//       <CCardBody className="p-3">

//         {/* =========================
//             HEADER
//         ========================= */}
//         <div className="d-flex justify-content-between align-items-center mb-3">

//           <h5 className="mb-0">
//             BOQ Product List
//           </h5>

//           <CButton
//             color="primary"
//             onClick={addProduct}
//           >
//             + Add Product
//           </CButton>

//         </div>

//         {/* =========================
//             INTERNAL PRICING NOTICE
//         ========================= */}
//         <div className="border rounded p-3 mb-3 bg-light">

//           <div className="d-flex align-items-center gap-2">

//             <div>
//               <div className="fw-semibold">
//                 Internal Pricing
//               </div>

//               <div className="text-muted small">
//                 Price and margin are used internally to
//                 calculate the customer Unit Price.
//                 Internal pricing details will not appear
//                 in the customer BOQ/document.
//               </div>
//             </div>

//           </div>

//         </div>

//         {/* =========================
//             LOADING
//         ========================= */}
//         {loading && (
//           <div className="d-flex align-items-center gap-2 mb-3">

//             <CSpinner size="sm" />

//             Saving...

//           </div>
//         )}

//         {/* =========================
//             TABLE
//         ========================= */}
//         <CTable hover>

//           {/* =========================
//               TABLE HEADER
//           ========================= */}
//           <CTableHead>

//             <CTableRow>

//               <CTableHeaderCell>
//                 Product
//               </CTableHeaderCell>

//               <CTableHeaderCell width="150">
//                 Qty
//               </CTableHeaderCell>

//               <CTableHeaderCell width="150">
//                 Unit Price
//               </CTableHeaderCell>

//               <CTableHeaderCell width="100">
//                 Total
//               </CTableHeaderCell>

//               <CTableHeaderCell width="90">
//                 Action
//               </CTableHeaderCell>

//             </CTableRow>

//           </CTableHead>

//           {/* =========================
//               TABLE BODY
//           ========================= */}
//           <CTableBody>

//             {products.length === 0 ? (

//               <CTableRow>

//                 <CTableDataCell
//                   colSpan={5}
//                   className="text-center text-muted"
//                 >
//                   No products added
//                 </CTableDataCell>

//               </CTableRow>

//             ) : (

//               products.map((p, index) => {

//                 const itemData = getItem(p.item);

//                 return (
//                   <React.Fragment key={index}>

//                     {/* =========================
//                         MAIN ROW
//                     ========================= */}
//                     <CTableRow>

//                       {/* =========================
//                           PRODUCT SELECT
//                       ========================= */}
//                       <CTableDataCell
//                         className="boq-dropdown-wrapper"
//                         style={{
//                           position: "relative",
//                         }}
//                       >

//                         <input
//                           className="form-control"
//                           placeholder="Search product..."
//                           value={p.search || ""}
//                           onChange={(e) =>
//                             updateProduct(
//                               index,
//                               "search",
//                               e.target.value
//                             )
//                           }
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             setOpenDropdown(index);
//                           }}
//                         />

//                         {/* =========================
//                             DROPDOWN
//                         ========================= */}
//                         {openDropdown === index && (

//                           <div
//                             className="border bg-white shadow-sm position-absolute w-100"
//                             style={{
//                               zIndex: 9999,
//                               maxHeight: 220,
//                               overflowY: "auto",
//                             }}
//                           >

//                             {items
//                               .filter((i) =>
//                                 i.name
//                                   .toLowerCase()
//                                   .includes(
//                                     (p.search || "").toLowerCase()
//                                   )
//                               )
//                               .slice(0, 50)
//                               .map((i) => (

//                                 <div
//                                   key={i._id}
//                                   className="p-2"
//                                   style={{
//                                     cursor: "pointer",
//                                   }}
//                                   onClick={() => {

//                                     updateProduct(
//                                       index,
//                                       "item",
//                                       i._id
//                                     );

//                                     updateProduct(
//                                       index,
//                                       "search",
//                                       i.name
//                                     );

//                                     setOpenDropdown(null);
//                                   }}
//                                 >

//                                   {i.name}{" "}

//                                   <span className="text-muted">
//                                     ({i.type})
//                                   </span>

//                                 </div>

//                               ))}

//                           </div>

//                         )}

//                       </CTableDataCell>

//                       {/* =========================
//                           QTY
//                       ========================= */}
//                       <CTableDataCell>

//                         <input
//                           type="number"
//                           className="form-control"
//                           min={1}
//                           value={p.quantity}
//                           onChange={(e) =>
//                             updateProduct(
//                               index,
//                               "quantity",
//                               Number(e.target.value)
//                             )
//                           }
//                         />

//                       </CTableDataCell>

//                       {/* =========================
//                           UNIT PRICE
//                       ========================= */}
//                       <CTableDataCell>

//                         <input
//                           type="number"
//                           required
//                           min={0}
//                           className="form-control"
//                           value={p.unitPrice ?? 0}
//                           readOnly
//                         />

//                       </CTableDataCell>

//                       {/* =========================
//                           TOTAL
//                       ========================= */}
//                       <CTableDataCell
//                         className="align-content-center"
//                       >

//                         ₹{" "}
//                         {Number(
//                           p.totalPrice || 0
//                         ).toFixed(2)}

//                       </CTableDataCell>

//                       {/* =========================
//                           ACTION
//                       ========================= */}
//                       <CTableDataCell>

//                         <CButton
//                           color="danger"
//                           size="sm"
//                           onClick={() =>
//                             removeProduct(index)
//                           }
//                         >
//                           Remove
//                         </CButton>

//                       </CTableDataCell>

//                     </CTableRow>

//                     {/* =========================
//                         DETAILS + INTERNAL PRICING
//                     ========================= */}
//                     {itemData && (

//                       <CTableRow>

//                         <CTableDataCell colSpan={5}>

//                           <div className="d-flex align-items-center gap-3">

//                             {/* =========================
//                                 IMAGE
//                             ========================= */}
//                             <img
//                               src={`${API_URL}${itemData.image}`}
//                               alt="product"
//                               style={{
//                                 width: 50,
//                                 height: 50,
//                                 objectFit: "contain",
//                               }}
//                             />

//                             {/* =========================
//                                 PRODUCT INFO
//                             ========================= */}
//                             <div>

//                               <div className="fw-semibold">
//                                 {itemData.name}
//                               </div>

//                               <div className="text-muted small">
//                                 Inv: {itemData.invNumber} | Type:{" "}
//                                 {itemData.type}
//                               </div>

//                             </div>

//                             {/* =========================
//                                 INTERNAL PRICING
//                             ========================= */}
//                             <div
//                               className="ms-auto border rounded p-2"
//                               style={{
//                                 minWidth: "420px",
//                                 backgroundColor: "#f8f9fa",
//                               }}
//                             >

//                               <div className="fw-semibold small mb-2">
//                                 Internal Pricing
//                               </div>

//                               <div className="d-flex align-items-end gap-2">

//                                 {/* =========================
//                                     INTERNAL PRICE
//                                 ========================= */}
//                                 <div style={{ width: "140px" }}>

//                                   <label className="form-label small mb-1">
//                                     Price
//                                   </label>

//                                   <div className="input-group input-group-sm">

//                                     <span className="input-group-text">
//                                       ₹
//                                     </span>

//                                     <input
//                                       type="number"
//                                       min={0}
//                                       className="form-control"
//                                       placeholder="Price"
//                                       value={p.price ?? 0}
//                                       onChange={(e) =>
//                                         updateProduct(
//                                           index,
//                                           "price",
//                                           Number(
//                                             e.target.value
//                                           ) || 0
//                                         )
//                                       }
//                                     />

//                                   </div>

//                                 </div>

//                                 {/* =========================
//                                     MARGIN
//                                 ========================= */}
//                                 <div style={{ width: "110px" }}>

//                                   <label className="form-label small mb-1">
//                                     Margin
//                                   </label>

//                                   <div className="input-group input-group-sm">

//                                     <input
//                                       type="number"
//                                       min={0}
//                                       className="form-control"
//                                       value={
//                                         p.margin ?? 20
//                                       }
//                                       onChange={(e) =>
//                                         updateProduct(
//                                           index,
//                                           "margin",
//                                           Number(
//                                             e.target.value
//                                           ) || 0
//                                         )
//                                       }
//                                     />

//                                     <span className="input-group-text">
//                                       %
//                                     </span>

//                                   </div>

//                                 </div>

//                                 {/* =========================
//                                     CALCULATED UNIT PRICE
//                                 ========================= */}
//                                 <div style={{ width: "150px" }}>

//                                   <label className="form-label small mb-1">
//                                     Unit Price
//                                   </label>

//                                   <div className="form-control form-control-sm bg-white fw-semibold">
//                                     ₹{" "}
//                                     {Number(
//                                       p.unitPrice || 0
//                                     ).toFixed(2)}
//                                   </div>

//                                 </div>

//                               </div>

//                               {/* =========================
//                                   CALCULATION INFO
//                               ========================= */}
//                               <div className="text-muted small mt-2">

//                                 ₹{" "}
//                                 {Number(
//                                   p.price || 0
//                                 ).toFixed(2)}{" "}

//                                 +{" "}

//                                 {Number(
//                                   p.margin ?? 20
//                                 )}% margin ={" "}

//                                 <strong>
//                                   ₹{" "}
//                                   {Number(
//                                     p.unitPrice || 0
//                                   ).toFixed(2)}
//                                 </strong>

//                               </div>

//                             </div>

//                           </div>

//                         </CTableDataCell>

//                       </CTableRow>

//                     )}

//                   </React.Fragment>
//                 );
//               })

//             )}

//           </CTableBody>

//         </CTable>

//       </CCardBody>
//     </CCard>
//   );
// };

// export default BoqProductSelection;



import React, { useEffect, useMemo, useState } from "react";
import {
  CButton,
  CCard,
  CCardBody,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
} from "@coreui/react";

import { getConfig } from "../../config";

const BoqProductSelection = ({
  products,
  setProducts,
  items,
}) => {
  const { API_URL } = useMemo(() => getConfig(), []);

  const [openDropdown, setOpenDropdown] = useState(null);
  const [openPricing, setOpenPricing] = useState(null);

  // Default internal margin
  const DEFAULT_MARGIN = 20;

  // =========================================================
  // CLOSE PRODUCT DROPDOWN WHEN CLICKING OUTSIDE
  // =========================================================
  useEffect(() => {
    const handleClick = (e) => {
      if (!e.target.closest(".boq-dropdown-wrapper")) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleClick);

    return () => {
      document.removeEventListener("mousedown", handleClick);
    };
  }, []);

  // =========================================================
  // ADD PRODUCT
  // =========================================================
  const addProduct = () => {
    setProducts((prev) => [
      ...prev,
      {
        item: "",
        quantity: 1,
        search: "",

        // ===================================================
        // INTERNAL PRICING
        // These values are NOT intended for customer PDF
        // ===================================================
        price: 0,
        margin: DEFAULT_MARGIN,

        // ===================================================
        // CUSTOMER QUOTATION VALUES
        // ===================================================
        unitPrice: 0,
        totalPrice: 0,
      },
    ]);
  };

  // =========================================================
  // UPDATE PRODUCT
  // =========================================================
  const updateProduct = (index, key, value) => {
    setProducts((prev) => {
      const updated = [...prev];

      const product = {
        ...updated[index],
        [key]: value,
      };

      // =====================================================
      // INTERNAL PRICE / MARGIN CHANGED
      // Calculate customer Unit Price
      // =====================================================
      if (key === "price" || key === "margin") {
        const price = Number(product.price || 0);
        const margin = Number(
          product.margin ?? DEFAULT_MARGIN
        );

        const marginAmount =
          (price * margin) / 100;

        const unitPrice =
          price + marginAmount;

        product.unitPrice = Number(
          unitPrice.toFixed(2)
        );
      }

      // =====================================================
      // QUANTITY / PRICE CHANGED
      // Calculate Amount
      // =====================================================
      const quantity = Number(
        product.quantity || 0
      );

      const unitPrice = Number(
        product.unitPrice || 0
      );

      product.totalPrice = Number(
        (quantity * unitPrice).toFixed(2)
      );

      updated[index] = product;

      return updated;
    });
  };

  // =========================================================
  // REMOVE PRODUCT
  // =========================================================
  const removeProduct = (index) => {
    setProducts((prev) =>
      prev.filter((_, i) => i !== index)
    );

    // Close pricing panel if it was open
    setOpenPricing(null);
  };

  // =========================================================
  // GET ITEM
  // =========================================================
  const getItem = (id) => {
    return items.find(
      (i) => String(i._id) === String(id)
    );
  };

  // =========================================================
  // FORMAT CURRENCY
  // =========================================================
  const formatCurrency = (value) => {
    return Number(value || 0).toLocaleString(
      "en-IN",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    );
  };

  // console.log("BoqProductSelection - products:", products);
  // console.log("BoqProductSelection - items:", items);

  return (
    <CCard className="shadow-0 border-0">

      <CCardBody className="p-3">

        {/* =====================================================
            HEADER
        ===================================================== */}
        <div className="d-flex justify-content-between align-items-center mb-3">

          <div>
            <h5 className="mb-1">
              BOQ Product List
            </h5>

            <div className="text-muted small">
              Add products and prepare quotation pricing.
            </div>
          </div>

          <CButton
            color="primary"
            onClick={addProduct}
          >
            + Add Product
          </CButton>

        </div>


        {/* =====================================================
            INTERNAL PRICING INFORMATION
        ===================================================== */}
        <div
          className="border rounded mb-3 p-3"
          style={{
            backgroundColor: "#f8f9fa",
          }}
        >

          <div className="d-flex align-items-start gap-2">

            <div
              className="rounded-circle d-flex align-items-center justify-content-center"
              style={{
                width: 32,
                height: 32,
                backgroundColor: "#e9ecef",
                flexShrink: 0,
              }}
            >
              ₹
            </div>

            <div>

              <div className="fw-semibold">
                Internal Pricing
              </div>

              <div className="text-muted small">
                Cost price and margin are used only for
                calculating the quotation Unit Rate.
                These internal values will not be shown
                in the customer quotation.
              </div>

            </div>

          </div>

        </div>


        {/* =====================================================
            TABLE
        ===================================================== */}
        <CTable
          hover
          className="align-middle overflow-x-hidden"
          style={{
            overflowX: "unset",
          }}
        >

          {/* ===================================================
              TABLE HEADER
          =================================================== */}
          <CTableHead>

            <CTableRow>

              <CTableHeaderCell>
                Product
              </CTableHeaderCell>

              <CTableHeaderCell width="130">
                Qty
              </CTableHeaderCell>

              <CTableHeaderCell width="160">
                Unit Rate
              </CTableHeaderCell>

              <CTableHeaderCell width="150">
                Amount
              </CTableHeaderCell>

              <CTableHeaderCell width="100">
                Action
              </CTableHeaderCell>

            </CTableRow>

          </CTableHead>


          {/* ===================================================
              TABLE BODY
          =================================================== */}
          <CTableBody>

            {products.length === 0 ? (

              <CTableRow>

                <CTableDataCell
                  colSpan={5}
                  className="text-center text-muted py-4"
                >
                  No products added
                </CTableDataCell>

              </CTableRow>

            ) : (

              products.map((p, index) => {

                const itemData = getItem(p.item);
                // console.log("BoqProductSelection - product:", p, "itemData:", itemData);

                const price = Number(
                  p.price || 0
                );

                const margin = Number(
                  p.margin ?? DEFAULT_MARGIN
                );

                const marginAmount =
                  (price * margin) / 100;

                return (
                  <React.Fragment key={index}>

                    {/* =========================================
                        MAIN PRODUCT ROW
                    ========================================= */}
                    <CTableRow>

                      {/* =======================================
                          PRODUCT
                      ======================================= */}
                      <CTableDataCell
                        className="boq-dropdown-wrapper"
                        style={{
                          position: "relative",
                        }}
                      >

                        <input
                          className="form-control"
                          placeholder="Search product..."
                          value={p.search || ""}
                          onChange={(e) =>
                            updateProduct(
                              index,
                              "search",
                              e.target.value
                            )
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenDropdown(index);
                          }}
                        />


                        {/* =====================================
                            PRODUCT DROPDOWN
                        ===================================== */}
                        {openDropdown === index && (

                          <div
                            className="border bg-white shadow-sm position-absolute w-100"
                            style={{
                              zIndex: 9999,
                              maxHeight: 220,
                              overflowY: "auto",
                            }}
                          >

                            {items
                              .filter((i) =>
                                i.name
                                  .toLowerCase()
                                  .includes(
                                    (
                                      p.search || ""
                                    ).toLowerCase()
                                  )
                              )
                              .slice(0, 50)
                              .map((i) => (

                                <div
                                  key={i._id}
                                  className="p-2"
                                  style={{
                                    cursor: "pointer",
                                  }}
                                  onClick={() => {

                                    updateProduct(
                                      index,
                                      "item",
                                      i._id
                                    );

                                    updateProduct(
                                      index,
                                      "search",
                                      i.name
                                    );

                                    setOpenDropdown(null);

                                  }}
                                >

                                  {i.name}{" "}

                                  <span className="text-muted">
                                    ({i.type})
                                  </span>

                                </div>

                              ))}

                          </div>

                        )}

                      </CTableDataCell>


                      {/* =======================================
                          QUANTITY
                      ======================================= */}
                      <CTableDataCell>

                        <input
                          type="number"
                          className="form-control"
                          min={1}
                          value={p.quantity ?? 1}
                          onChange={(e) =>
                            updateProduct(
                              index,
                              "quantity",
                              Math.max(
                                1,
                                Number(
                                  e.target.value
                                ) || 1
                              )
                            )
                          }
                        />

                      </CTableDataCell>


                      {/* =======================================
                          UNIT RATE
                      ======================================= */}
                      <CTableDataCell>

                        <div className="d-flex align-items-center gap-2">

                          <span>
                            ₹
                          </span>

                          <input
                            type="text"
                            className="form-control bg-light"
                            value={formatCurrency(
                              p.unitPrice
                            )}
                            readOnly
                          />

                        </div>

                      </CTableDataCell>


                      {/* =======================================
                          AMOUNT
                      ======================================= */}
                      <CTableDataCell>

                        <span className="fw-semibold">
                          ₹{" "}
                          {formatCurrency(
                            p.totalPrice
                          )}
                        </span>

                      </CTableDataCell>


                      {/* =======================================
                          ACTION
                      ======================================= */}
                      <CTableDataCell>

                        <CButton
                          color="danger"
                          size="sm"
                          onClick={() =>
                            removeProduct(index)
                          }
                        >
                          Remove
                        </CButton>

                      </CTableDataCell>

                    </CTableRow>


                    {/* =========================================
                        PRODUCT DETAILS + INTERNAL PRICING
                    ========================================= */}
                    {itemData && (

                      <CTableRow>

                        <CTableDataCell
                          colSpan={5}
                          className="p-0"
                        >

                          <div
                            className="p-3 border-top"
                            style={{
                              backgroundColor:
                                "#fafafa",
                            }}
                          >

                            <div className="d-flex align-items-center row g-3">

                              {/* =================================
                                  PRODUCT INFORMATION
                              ================================= */}
                              <div className="d-flex align-items-center gap-3 w-75">

                                <img
                                  src={`${API_URL}${itemData.image}`}
                                  alt="product"
                                  style={{
                                    width: 55,
                                    height: 55,
                                    objectFit: "contain",
                                  }}
                                />

                                <div>

                                  <div className="fw-semibold">
                                    {itemData.name}
                                  </div>

                                  <div className="text-muted small">
                                    Inv:{" "}
                                    {itemData.invNumber}
                                    {" | "}
                                    Type:{" "}
                                    {itemData.type}
                                    {" | "}
                                    Description:{" "}
                                    {itemData.description}
                                  </div>

                                </div>

                              </div>


                              {/* =================================
                                  INTERNAL PRICING BUTTON
                              ================================= */}
                              <div className="ms-auto w-25 justify-content-end d-flex">

                                <CButton
                                  color="secondary"
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    setOpenPricing(
                                      openPricing ===
                                        index
                                        ? null
                                        : index
                                    )
                                  }
                                >

                                  {openPricing === index
                                    ? "▲ Hide Internal Pricing"
                                    : "▼ Internal Pricing"}

                                </CButton>

                              </div>

                            </div>


                            {/* =================================
                                INTERNAL PRICING PANEL
                            ================================= */}
                            {openPricing === index && (

                              <div
                                className="mt-3 p-3 border rounded"
                                style={{
                                  backgroundColor:
                                    "#ffffff",
                                }}
                              >

                                {/* HEADER */}
                                <div className="d-flex justify-content-between align-items-center mb-3">

                                  <div>

                                    <div className="fw-semibold">
                                      Internal Pricing
                                    </div>

                                    <div className="text-muted small">
                                      This information is for
                                      internal use only.
                                    </div>

                                  </div>

                                </div>


                                {/* =================================
                                    PRICING INPUTS
                                ================================= */}
                                <div className="row g-3">

                                  {/* ===============================
                                      COST PRICE
                                  =============================== */}
                                  <div className="col-md-4">

                                    <label className="form-label small fw-semibold">
                                      Cost Price
                                    </label>

                                    <div className="input-group">

                                      <span className="input-group-text">
                                        ₹
                                      </span>

                                      <input
                                        type="number"
                                        min={0}
                                        step="0.01"
                                        className="form-control"
                                        value={
                                          p.price ?? 0
                                        }
                                        onChange={(e) =>
                                          updateProduct(
                                            index,
                                            "price",
                                            Number(
                                              e.target.value
                                            ) || 0
                                          )
                                        }
                                      />

                                    </div>

                                  </div>


                                  {/* ===============================
                                      MARGIN
                                  =============================== */}
                                  <div className="col-md-4">

                                    <label className="form-label small fw-semibold">
                                      Margin
                                    </label>

                                    <div className="input-group">

                                      <input
                                        type="number"
                                        min={0}
                                        step="0.01"
                                        className="form-control"
                                        value={
                                          p.margin ??
                                          DEFAULT_MARGIN
                                        }
                                        onChange={(e) =>
                                          updateProduct(
                                            index,
                                            "margin",
                                            Number(
                                              e.target.value
                                            ) || 0
                                          )
                                        }
                                      />

                                      <span className="input-group-text">
                                        %
                                      </span>

                                    </div>

                                  </div>


                                  {/* ===============================
                                      MARGIN AMOUNT
                                  =============================== */}
                                  <div className="col-md-4">

                                    <label className="form-label small fw-semibold">
                                      Margin Amount
                                    </label>

                                    <div className="form-control bg-light">
                                      ₹{" "}
                                      {formatCurrency(
                                        marginAmount
                                      )}
                                    </div>

                                  </div>


                                  {/* ===============================
                                      FINAL UNIT RATE
                                  =============================== */}
                                  <div className="col-md-4">

                                    <label className="form-label small fw-semibold">
                                      Final Unit Rate
                                    </label>

                                    <div
                                      className="form-control bg-light fw-bold"
                                    >
                                      ₹{" "}
                                      {formatCurrency(
                                        p.unitPrice
                                      )}
                                    </div>

                                  </div>


                                  {/* ===============================
                                      QUANTITY
                                  =============================== */}
                                  <div className="col-md-4">

                                    <label className="form-label small fw-semibold">
                                      Quantity
                                    </label>

                                    <div className="form-control bg-light">
                                      {p.quantity || 0}
                                    </div>

                                  </div>


                                  {/* ===============================
                                      FINAL AMOUNT
                                  =============================== */}
                                  <div className="col-md-4">

                                    <label className="form-label small fw-semibold">
                                      Final Amount
                                    </label>

                                    <div
                                      className="form-control bg-light fw-bold"
                                    >
                                      ₹{" "}
                                      {formatCurrency(
                                        p.totalPrice
                                      )}
                                    </div>

                                  </div>

                                </div>


                                {/* =================================
                                    CALCULATION
                                ================================= */}
                                <div
                                  className="mt-3 p-2 rounded small"
                                  style={{
                                    backgroundColor:
                                      "#f8f9fa",
                                  }}
                                >

                                  <strong>
                                    Calculation:
                                  </strong>

                                  {" ₹"}
                                  {formatCurrency(
                                    price
                                  )}

                                  {" + "}

                                  {margin}%

                                  {" margin = ₹"}

                                  {formatCurrency(
                                    p.unitPrice
                                  )}

                                </div>

                              </div>

                            )}

                          </div>

                        </CTableDataCell>

                      </CTableRow>

                    )}

                  </React.Fragment>
                );
              })

            )}

          </CTableBody>

        </CTable>

      </CCardBody>

    </CCard>
  );
};

export default BoqProductSelection;