// import React, { useState, useEffect } from "react";
// import Logo from "../../assets/images/wattn.png"
// import {
//   CContainer,
//   CRow,
//   CCol,
//   CCard,
//   CCardBody,
//   CCardHeader,
//   CForm,
//   CFormLabel,
//   CFormInput,
//   CFormSelect,
//   CFormTextarea,
//   CButton,
//   CInputGroup,
//   CInputGroupText,
//   CImage,
// } from "@coreui/react";
// import BoqProductSelection from "./BoqProductSelection";
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";
// import { api } from "../../services/api";

// const BoqForm = () => {
//   const [products, setProducts] = useState([]);
//   const [items, setItems] = useState([]);
//   const [formData, setFormData] = useState({
//     woNumber: "",
//     wenNumber: "",
//     brandName: "",
//     fullName: "",
//     email: "",
//     phone: "",
//     // role: "",
//     address: "",
//     subject: "",
//     projectName: ""
//   });

//   const handleChange = (e) => {
//     setFormData((prev) => ({
//       ...prev,
//       [e.target.name]: e.target.value,
//     }));
//   };

//     const handleSubmit = (e) => {
//         e.preventDefault();
//         // const payload = {
//         //     ...formData,
//         //     products,
//         // };

//         const payload = {
//             ...formData,

//             products: products.map((p) => ({
//                 item: p.item,
//                 quantity: p.quantity,
//                 unitPrice: p.unitPrice,
//                 totalPrice: p.totalPrice,
//             })),

//             subtotal,
//             gstPercent,
//             gstAmount,
//             grandTotal,
//         };

//         console.log(payload);
//         // console.log(formData);
//     };

//     const handleExportPDF = () => {
//         if (products.length === 0) {
//             alert("No products to export");
//             return;
//         }

//         const doc = new jsPDF();

//         // ==========================================
//         // COMPANY HEADER
//         // ==========================================
//         doc.setFontSize(18);
//         doc.setFont(undefined, "bold");
//         doc.text("WATTN ENGINEERING", 14, 15);

//         doc.setFontSize(12);
//         // doc.text("BOQ / QUOTATION", 14, 24);

//         doc.setFont(undefined, "normal");
//         doc.setDrawColor(150);
//         doc.line(14, 28, 196, 28);

//         // ==========================================
//         // COMPANY DETAILS
//         // ==========================================
//         doc.setFontSize(9);

//         doc.text(
//             "Regd. Office : #21 FTI Colony, 12th Main, 4th Block, Nandini Layout, Bangalore - 560096",
//             14,
//             35
//         );

//         doc.text(
//             "Landline : +91 80 23197265 | Email : Janardhana@wattnengineering.com",
//             14,
//             40
//         );

//         doc.text(
//             "GST NO : 29AAFCH0034F1ZY | CIN : U31904KA2019PTC126844",
//             14,
//             45
//         );

//         // ==========================================
//         // CUSTOMER DETAILS
//         // ==========================================
//         doc.setFontSize(11);
//         doc.setFont(undefined, "bold");
//         doc.text("Customer Information", 14, 58);

//         doc.setFont(undefined, "normal");
//         doc.setFontSize(10);

//         doc.text(`WO Number : ${formData.woNumber || "-"}`, 14, 66);
//         doc.text(`WEN Number : ${formData.wenNumber || "-"}`, 110, 66);

//         doc.text(`Full Name : ${formData.fullName || "-"}`, 14, 72);
//         doc.text(`Brand Name : ${formData.brandName || "-"}`, 110, 72);

//         doc.text(`Email : ${formData.email || "-"}`, 14, 78);
//         doc.text(`Phone : ${formData.phone || "-"}`, 110, 78);

//         doc.text(`Project : ${formData.projectName || "-"}`, 14, 84);
//         doc.text(`Subject : ${formData.subject || "-"}`, 110, 84);

//         doc.text(`Address : ${formData.address || "-"}`, 14, 90);

//         // ==========================================
//         // PRODUCT TABLE
//         // ==========================================
//         const tableData = products.map((p, index) => {
//             const item = items.find(
//                 (i) => String(i._id) === String(p.item)
//             );

//             return [
//                 index + 1,
//                 item?.name || "",
//                 item?.invNumber || "",
//                 item?.type || "",
//                 Number(p.quantity || 0),
//                 // `₹ ${Number(p.unitPrice || 0).toFixed(2)}`,
//                 `Rs ${Number(p.unitPrice || 0).toFixed(2)}`,
//                 // `₹ ${Number(p.totalPrice || 0).toFixed(2)}`,
//                 `Rs ${Number(p.totalPrice || 0).toFixed(2)}`,
//             ];
//         });

//         autoTable(doc, {
//             startY: 100,
//             head: [
//                 [
//                     "#",
//                     "Product",
//                     "Inv No",
//                     "Type",
//                     "Qty",
//                     "Unit Price",
//                     "Total",
//                 ],
//             ],
//             body: tableData,

//             theme: "grid",

//             styles: {
//                 fontSize: 9,
//                 cellPadding: 2,
//             },

//             headStyles: {
//                 fillColor: [40, 40, 40],
//                 textColor: [255, 255, 255],
//                 fontStyle: "bold",
//             },

//             columnStyles: {
//                 0: { cellWidth: 10 },
//                 4: { cellWidth: 15 },
//                 5: { cellWidth: 25 },
//                 6: { cellWidth: 25 },
//             },
//         });

//         // ==========================================
//         // TOTALS
//         // ==========================================
//         const finalY = doc.lastAutoTable.finalY + 10;

//         doc.roundedRect(120, finalY - 5, 75, 28, 2, 2);

//         doc.setFontSize(10);

//         doc.text(
//             // `Subtotal : ₹ ${subtotal.toFixed(2)}`,
//             `Subtotal : Rs. ${subtotal.toFixed(2)}`,
//             125,
//             finalY + 2
//         );

//         doc.text(
//             // `GST (${gstPercent}%) : ₹ ${gstAmount.toFixed(2)}`,
//             `GST (${gstPercent}%) : Rs. ${gstAmount.toFixed(2)}`,
//             125,
//             finalY + 10
//         );

//         doc.setFont(undefined, "bold");

//         doc.text(
//             // `Grand Total : ₹ ${grandTotal.toFixed(2)}`,
//             `Grand Total : Rs. ${grandTotal.toFixed(2)}`,
//             125,
//             finalY + 18
//         );

//         doc.setFont(undefined, "normal");

//         // ==========================================
//         // TERMS
//         // ==========================================
//         let termsY = finalY + 40;

//         if (termsY > 220) {
//             doc.addPage();
//             termsY = 20;
//         }

//         doc.setFontSize(11);
//         doc.setFont(undefined, "bold");
//         doc.text("Terms & Conditions", 14, termsY);

//         doc.setFont(undefined, "normal");
//         doc.setFontSize(9);

//         const terms = [
//             "Prices are exclusive of freight unless specified.",
//             "GST applicable as per government regulations.",
//             "Delivery subject to stock availability.",
//             "Payment terms as agreed with customer.",
//             "Quotation validity is 30 days from issue date.",
//             "Material once sold will not be taken back.",
//         ];

//         terms.forEach((term, index) => {
//             doc.text(
//                 `${index + 1}. ${term}`,
//                 18,
//                 termsY + 8 + index * 6
//             );
//         });

//         // ==========================================
//         // SIGNATURE SECTION
//         // ==========================================
//         let signY = termsY + 55;

//         if (signY > 240) {
//             doc.addPage();
//             signY = 40;
//         }

//         doc.setFontSize(10);
//         doc.setFont(undefined, "bold");

//         doc.text(
//             "For Wattn Engineering Pvt Ltd",
//             130,
//             signY - 8
//         );

//         doc.rect(130, signY, 55, 25);

//         doc.setFont(undefined, "normal");

//         doc.text(
//             "Authorized Signatory",
//             135,
//             signY + 35
//         );

//         // ==========================================
//         // FOOTER + PAGE NUMBERS
//         // ==========================================
//         const pages = doc.getNumberOfPages();

//         for (let i = 1; i <= pages; i++) {
//             doc.setPage(i);

//             const pageHeight = doc.internal.pageSize.height;

//             doc.setFontSize(9);

//             doc.text(
//                 "Generated by Wattn BOQ System",
//                 14,
//                 pageHeight - 10
//             );

//             doc.text(
//                 `Page ${i} of ${pages}`,
//                 170,
//                 pageHeight - 10
//             );
//         }

//         // ==========================================
//         // SAVE
//         // ==========================================
//         const fileName = `BOQ_${formData.woNumber || "NA"
//             }_${Date.now()}.pdf`;

//         doc.save(fileName);
//     };

//   const handleReset = () => {
//     setFormData({
//       fullName: "",
//       email: "",
//       phone: "",
//       role: "",
//       address: "",
//     });
//   };

//   useEffect(() => {
//   const loadItems = async () => {
//     try {
//       const data = await api.getItems();
//       setItems(data || []);
//     } catch (err) {
//       console.log(err);
//     }
//   };

//   loadItems();
// }, []);

//     const gstPercent = 18;

//     const subtotal = products.reduce(
//         (sum, p) => sum + Number(p.totalPrice || 0),
//         0
//     );

//     const gstAmount = subtotal * (gstPercent / 100);

//     const grandTotal = subtotal + gstAmount;

// // console.log(items)

//   return (
//       <CRow className="justify-content-center mb-3">
//           <CCol xs={12} sm={10} md={12} lg={12} xl={12}>

//               <CCard className="rounded-0">

//                   <CCardHeader className="bg-white border-0 py-3">
//                       {/* <h4 className="mb-0 fw-semibold">Create User</h4> */}
//                       <small className="text-medium-emphasis">
//                           Fill all required fields carefully
//                       </small>
//                   </CCardHeader>

//                   <CCardBody className="p-3 p-md-4">
//                       <CRow className="mb-4 justify-content-between">
//                           <CCol xs={12} md={2}>
//                               <CImage className="w-100" src={Logo} />
//                           </CCol>
//                           <CCol className="text-end">
//                               <p className="mb-0">Regd. Office : #21 FTI Colony, 12th Main, 4th Block, Nandini Layout , Bangalore 560096</p>
//                               <p className="mb-0">Landline : +91 80 23197265, Email : Janardhana@wattnengineering.com</p>
//                               <p className="mb-0">GST NO :29AAFCH0034F1ZY</p>
//                               <p className="mb-0">CIN : U31904KA2019PTC126844</p>
//                           </CCol>
//                       </CRow>
//                       <CForm onSubmit={handleSubmit}>


//                           <CRow className="mb-3">
//                               <CCol xs={12} md={6}>
//                                   {/* <CFormLabel>WO Number</CFormLabel> */}
//                                 <CInputGroup>
//                                       <CInputGroupText>WO Number</CInputGroupText>
//                                   <CFormInput
//                                       type="text"
//                                       name="woNumber"
//                                       placeholder="Enter WO Number"
//                                       value={formData.woNumber}
//                                       onChange={handleChange}
//                                   />
//                                   </CInputGroup>
//                               </CCol>
//                               <CCol xs={12} md={6} className="mt-3 mt-md-0">
//                                   {/* <CFormLabel>WEN Number</CFormLabel> */}
//                                   <CInputGroup>
//                                       <CInputGroupText>WEN Number</CInputGroupText>
//                                   <CFormInput
//                                       type="text"
//                                       name="wenNumber"
//                                       placeholder="Enter WEN Number"
//                                       value={formData.wenNumber}
//                                       onChange={handleChange}
//                                   />
//                                   </CInputGroup>
//                               </CCol>
//                           </CRow>

//                           {/* Full Name */}
//                           <CRow className="mb-3">
//                               <CCol xs={12} md={6}>
//                                   {/* <CFormLabel>Brand Name</CFormLabel> */}
//                                   <CInputGroup>
//                                       <CInputGroupText>Brand Name</CInputGroupText>
//                                   <CFormInput
//                                       type="text"
//                                       name="brandName"
//                                       placeholder="Enter Brand name"
//                                       value={formData.brandName}
//                                       onChange={handleChange}
//                                   />
//                                   </CInputGroup>
//                               </CCol>
//                               <CCol xs={12} md={6} className="mt-3 mt-md-0">
//                                   {/* <CFormLabel>Full Name</CFormLabel> */}
//                                   <CInputGroup>
//                                       <CInputGroupText>Full Name</CInputGroupText>
//                                   <CFormInput
//                                       type="text"
//                                       name="fullName"
//                                       placeholder="Enter full name"
//                                       value={formData.fullName}
//                                       onChange={handleChange}
//                                   />
//                                   </CInputGroup>
//                               </CCol>
//                           </CRow>
//                           {/* Email + Phone (Side by side on desktop) */}
//                           <CRow className="mb-3">
//                               <CCol xs={12} md={6} className="mb-3 mb-md-0">
//                                   {/* <CFormLabel>Email</CFormLabel> */}
//                                   <CInputGroup>
//                                       <CInputGroupText>Email</CInputGroupText>
//                                       <CFormInput
//                                           type="email"
//                                           name="email"
//                                           placeholder="Enter email"
//                                           value={formData.email}
//                                           onChange={handleChange}
//                                       />
//                                   </CInputGroup>
//                               </CCol>

//                               <CCol xs={12} md={6}>
//                                   {/* <CFormLabel>Phone</CFormLabel> */}
//                                     <CInputGroup>
//                                       <CInputGroupText>Phone</CInputGroupText>
//                                       <CFormInput
//                                         type="tel"
//                                         name="phone"
//                                         placeholder="Enter phone"
//                                         value={formData.phone}
//                                         onChange={handleChange}
//                                       />
//                                   </CInputGroup>
//                               </CCol>
//                           </CRow>
//                           {/* Address */}
//                           <CRow className="mb-3">
//                               <CCol xs={12}>
//                                   {/* <CFormLabel>Address</CFormLabel> */}
//                                   <CInputGroup>
//                                       <CInputGroupText>Address</CInputGroupText>
//                                   <CFormInput
//                                       name="address"
//                                       placeholder="Enter full address"
//                                       value={formData.address}
//                                       onChange={handleChange}
//                                   />
//                                   </CInputGroup>
//                               </CCol>
//                           </CRow>

//                           <CRow className="mb-3">
//                               <CCol xs={12} md={6} className="mb-3 mb-md-0">
//                                   {/* <CFormLabel>Subject</CFormLabel> */}
//                                   <CInputGroup>
//                                       <CInputGroupText>Subject</CInputGroupText>
//                                       <CFormInput
//                                           type="text"
//                                           name="subject"
//                                           placeholder="Enter Subject"
//                                           value={formData.subject}
//                                           onChange={handleChange}
//                                       />
//                                   </CInputGroup>
//                               </CCol>

//                               <CCol xs={12} md={6}>
//                                   {/* <CFormLabel>Project</CFormLabel> */}
//                                     <CInputGroup>
//                                       <CInputGroupText>Project</CInputGroupText>
//                                       <CFormInput
//                                           type="text"
//                                           name="projectName"
//                                           placeholder="Enter Project Name"
//                                           value={formData.projectName}
//                                           onChange={handleChange}
//                                       />
//                                   </CInputGroup>
//                               </CCol>
//                           </CRow>
                          
//                           {/* <BoqProductSelection /> */}
//                           <BoqProductSelection
//                               products={products}
//                               setProducts={setProducts}
//                               items={items}
//                           />

//                           <CCard className="my-4">
//                               <CCardBody>

//                                   <div className="d-flex justify-content-between mb-2">
//                                       <strong>Subtotal</strong>
//                                       <span>₹ {subtotal.toFixed(2)}</span>
//                                   </div>

//                                   <div className="d-flex justify-content-between mb-2">
//                                       <strong>GST ({gstPercent}%)</strong>
//                                       <span>₹ {gstAmount.toFixed(2)}</span>
//                                   </div>

//                                   <hr />

//                                   <div className="d-flex justify-content-between">
//                                       <strong>Grand Total</strong>
//                                       <strong>₹ {grandTotal.toFixed(2)}</strong>
//                                   </div>

//                               </CCardBody>
//                           </CCard>

//                           {/* Buttons (Responsive) */}
//                           <CRow>
//                               <CCol xs={12} className="d-grid gap-2 d-md-flex justify-content-md-end">
//                                   <CButton
//                                       color="secondary"
//                                       variant="outline"
//                                       onClick={handleReset}
//                                   >
//                                       Reset
//                                   </CButton>
//                                   <CButton color="warning" onClick={handleExportPDF}>
//                                       Export PDF
//                                   </CButton>
//                                   <CButton type="submit" color="primary">
//                                       Submit
//                                   </CButton>
//                               </CCol>
//                           </CRow>

//                       </CForm>
//                   </CCardBody>
//               </CCard>

//           </CCol>
//       </CRow>
//   );
// };

// export default BoqForm;



// import React, { useEffect, useState } from "react";
// import Logo from "../../assets/images/wattn.png";

// import {
//   CContainer,
//   CRow,
//   CCol,
//   CCard,
//   CCardBody,
//   CCardHeader,
//   CForm,
//   CFormInput,
//   CButton,
//   CInputGroup,
//   CInputGroupText,
//   CImage,
// } from "@coreui/react";

// import BoqProductSelection from "./BoqProductSelection";

// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";

// import { api } from "../../services/api";


// const BoqForm = () => {

//   // =========================================================
//   // STATE
//   // =========================================================

//   const [products, setProducts] = useState([]);
//   const [items, setItems] = useState([]);

//   const [formData, setFormData] = useState({
//     woNumber: "",
//     wenNumber: "",
//     brandName: "",
//     fullName: "",
//     email: "",
//     phone: "",
//     address: "",
//     subject: "",
//     projectName: "",
//   });


//   // =========================================================
//   // GST
//   // =========================================================

//   const gstPercent = 18;


//   // =========================================================
//   // FORM CHANGE
//   // =========================================================

//   const handleChange = (e) => {

//     setFormData((prev) => ({
//       ...prev,
//       [e.target.name]: e.target.value,
//     }));

//   };


//   // =========================================================
//   // CALCULATE SUBTOTAL
//   // =========================================================

//   const subtotal = products.reduce(
//     (sum, p) =>
//       sum + Number(p.totalPrice || 0),
//     0
//   );


//   // =========================================================
//   // GST AMOUNT
//   // =========================================================

//   const gstAmount =
//     subtotal * (gstPercent / 100);


//   // =========================================================
//   // GRAND TOTAL
//   // =========================================================

//   const grandTotal =
//     subtotal + gstAmount;


//   // =========================================================
//   // SUBMIT
//   // =========================================================

//   const handleSubmit = (e) => {

//     e.preventDefault();

//     const payload = {
//       ...formData,

//       products: products.map((p) => ({
//         item: p.item,
//         quantity: p.quantity,

//         // Customer quotation values
//         unitPrice: p.unitPrice,
//         totalPrice: p.totalPrice,

//         // IMPORTANT:
//         // price and margin are intentionally NOT
//         // included in customer payload.
//       })),

//       subtotal,
//       gstPercent,
//       gstAmount,
//       grandTotal,
//     };

//     console.log("Quotation Payload:", payload);

//   };


//   // =========================================================
//   // EXPORT PDF
//   // =========================================================

//   const handleExportPDF = () => {

//     if (products.length === 0) {
//       alert("No products to export.");
//       return;
//     }


//     // =======================================================
//     // CREATE PDF
//     // =======================================================

//     const doc = new jsPDF({
//       orientation: "portrait",
//       unit: "mm",
//       format: "a4",
//     });


//     const pageWidth =
//       doc.internal.pageSize.getWidth();

//     const pageHeight =
//       doc.internal.pageSize.getHeight();


//     const left = 14;
//     const right = pageWidth - 14;


//     // =======================================================
//     // HELPER FUNCTIONS
//     // =======================================================

//     const formatMoney = (value) => {

//       return Number(value || 0).toLocaleString(
//         "en-IN",
//         {
//           minimumFractionDigits: 2,
//           maximumFractionDigits: 2,
//         }
//       );

//     };


//     const formatDate = () => {

//       const date = new Date();

//       const day = String(
//         date.getDate()
//       ).padStart(2, "0");

//       const month = String(
//         date.getMonth() + 1
//       ).padStart(2, "0");

//       const year =
//         date.getFullYear();

//       return `${day}-${month}-${year}`;

//     };


//     const addWrappedText = (
//       text,
//       x,
//       y,
//       maxWidth,
//       lineHeight = 4
//     ) => {

//       const lines = doc.splitTextToSize(
//         text || "",
//         maxWidth
//       );

//       doc.text(
//         lines,
//         x,
//         y,
//         {
//           lineHeightFactor:
//             lineHeight / 4,
//         }
//       );

//       return y +
//         lines.length *
//         lineHeight;

//     };


//     // =======================================================
//     // HEADER
//     // =======================================================

//     let y = 12;


//     // Logo
//     try {

//       doc.addImage(
//         Logo,
//         "PNG",
//         left,
//         y,
//         32,
//         16
//       );

//     } catch (error) {

//       console.log(
//         "Logo could not be added:",
//         error
//       );

//     }


//     // Company name
//     doc.setFont(
//       "helvetica",
//       "bold"
//     );

//     doc.setFontSize(15);

//     doc.text(
//       "WATTN Engineering Pvt Ltd.",
//       50,
//       y + 7
//     );


//     // Company details
//     doc.setFont(
//       "helvetica",
//       "normal"
//     );

//     doc.setFontSize(7.5);


//     doc.text(
//       "Design, Manufacturing, Supply, Installation, Commissioning & AMC",
//       50,
//       y + 12
//     );

//     doc.text(
//       "of LAN/WAN, NCS, ETBS, PAS, FAS, CCTV, ACS, BMS, Extinguishers, Walkie-Talkie, EPABX",
//       50,
//       y + 16
//     );


//     // =======================================================
//     // TOP RIGHT QUOTATION DETAILS
//     // =======================================================

//     doc.setFontSize(8);

//     doc.setFont(
//       "helvetica",
//       "bold"
//     );

//     doc.text(
//       `WEN-${formData.wenNumber || "________"}`,
//       right,
//       y + 2,
//       { align: "right" }
//     );


//     doc.setFont(
//       "helvetica",
//       "normal"
//     );

//     doc.text(
//       `Date: ${formatDate()}`,
//       right,
//       y + 7,
//       { align: "right" }
//     );


//     // Horizontal line
//     doc.setDrawColor(
//       80,
//       80,
//       80
//     );

//     doc.setLineWidth(0.3);

//     doc.line(
//       left,
//       31,
//       right,
//       31
//     );


//     y = 37;


//     // =======================================================
//     // CUSTOMER / QUOTATION DETAILS
//     // =======================================================

//     doc.setFontSize(8.5);

//     doc.setFont(
//       "helvetica",
//       "normal"
//     );


//     // Left side
//     doc.text(
//       `WO Number : ${formData.woNumber || "-"}`,
//       left,
//       y
//     );

//     doc.text(
//       `Kind Attn: ${formData.fullName || "-"}`,
//       left,
//       y + 5
//     );


//     // Right side
//     doc.text(
//       `Project : ${formData.projectName || "-"}`,
//       110,
//       y
//     );

//     doc.text(
//       `Brand : ${formData.brandName || "-"}`,
//       110,
//       y + 5
//     );


//     // Customer address
//     let addressY = y + 11;

//     doc.setFont(
//       "helvetica",
//       "bold"
//     );

//     doc.text(
//       "Address:",
//       left,
//       addressY
//     );

//     doc.setFont(
//       "helvetica",
//       "normal"
//     );

//     addressY = addWrappedText(
//       formData.address || "-",
//       left + 17,
//       addressY,
//       165,
//       4
//     );


//     // =======================================================
//     // SUBJECT
//     // =======================================================

//     y = addressY + 5;


//     doc.setFont(
//       "helvetica",
//       "bold"
//     );

//     doc.text(
//       "Subject:",
//       left,
//       y
//     );


//     doc.setFont(
//       "helvetica",
//       "normal"
//     );

//     const subjectText =
//       formData.subject ||
//       "Offer for Supply";


//     const subjectLines =
//       doc.splitTextToSize(
//         subjectText,
//         165
//       );


//     doc.text(
//       subjectLines,
//       left + 18,
//       y
//     );


//     y +=
//       subjectLines.length *
//       4 +
//       6;


//     // =======================================================
//     // INTRODUCTION
//     // =======================================================

//     doc.setFontSize(8.5);

//     doc.setFont(
//       "helvetica",
//       "normal"
//     );


//     const introduction =
//       "In continuation to the discussion on the subject, we are pleased to offer competitive prices as under.";


//     y = addWrappedText(
//       introduction,
//       left,
//       y,
//       182,
//       4
//     );


//     y += 3;


//     // =======================================================
//     // ITEM TABLE
//     // =======================================================

//     const tableData =
//       products.map((p, index) => {

//         const item =
//           items.find(
//             (i) =>
//               String(i._id) ===
//               String(p.item)
//           );


//         const quantity =
//           Number(
//             p.quantity || 0
//           );


//         const unitPrice =
//           Number(
//             p.unitPrice || 0
//           );


//         const amount =
//           Number(
//             p.totalPrice ||
//             quantity * unitPrice
//           );


//         const gstValue =
//           amount *
//           (gstPercent / 100);


//         return [

//           // Sl.No
//           `5.${index + 1}`,

//           // Item Description
//           item?.name || "",

//           // Make
//           item?.make ||
//             item?.brand ||
//             formData.brandName ||
//             "",

//           // Unit
//           item?.unit ||
//             (
//               item?.type === "PART"
//                 ? "Nos"
//                 : item?.type === "ASSEMBLY"
//                   ? "Set"
//                   : "Lot"
//             ),

//           // Total Qty
//           quantity,

//           // Unit Rate
//           formatMoney(
//             unitPrice
//           ),

//           // Amount
//           formatMoney(
//             amount
//           ),

//           // GST %
//           `${gstPercent}%`,

//           // GST Value
//           formatMoney(
//             gstValue
//           ),

//         ];

//       });


//     // =======================================================
//     // TABLE
//     // =======================================================

//     autoTable(
//       doc,
//       {

//         startY: y,

//         margin: {
//           left,
//           right: 14,
//         },

//         theme: "grid",

//         head: [[

//           "Sl.No",

//           "Item Description",

//           "Make",

//           "Unit",

//           "Total\nQty",

//           "Unit Rate",

//           "Amount",

//           "GST\n%",

//           "GST Value",

//         ]],

//         body: tableData,


//         // ---------------------------------------------------
//         // TABLE STYLES
//         // ---------------------------------------------------

//         styles: {

//           font:
//             "helvetica",

//           fontSize:
//             7.2,

//           cellPadding:
//             1.8,

//           lineColor:
//             [80, 80, 80],

//           lineWidth:
//             0.2,

//           textColor:
//             [0, 0, 0],

//           valign:
//             "middle",

//         },


//         headStyles: {

//           fontStyle:
//             "bold",

//           fontSize:
//             7,

//           fillColor:
//             [255, 255, 255],

//           textColor:
//             [0, 0, 0],

//           lineColor:
//             [50, 50, 50],

//           lineWidth:
//             0.3,

//           halign:
//             "center",

//           valign:
//             "middle",

//         },


//         bodyStyles: {

//           valign:
//             "middle",

//         },


//         columnStyles: {

//           0: {
//             cellWidth: 12,
//             halign: "center",
//           },

//           1: {
//             cellWidth: 58,
//             halign: "left",
//           },

//           2: {
//             cellWidth: 19,
//             halign: "center",
//           },

//           3: {
//             cellWidth: 14,
//             halign: "center",
//           },

//           4: {
//             cellWidth: 14,
//             halign: "center",
//           },

//           5: {
//             cellWidth: 20,
//             halign: "right",
//           },

//           6: {
//             cellWidth: 22,
//             halign: "right",
//           },

//           7: {
//             cellWidth: 12,
//             halign: "center",
//           },

//           8: {
//             cellWidth: 22,
//             halign: "right",
//           },

//         },


//         // ---------------------------------------------------
//         // ROW HANDLING
//         // ---------------------------------------------------

//         didParseCell: (
//           data
//         ) => {

//           if (
//             data.section ===
//             "body"
//           ) {

//             // Description
//             if (
//               data.column.index === 1
//             ) {

//               data.cell.styles.halign =
//                 "left";

//             }

//             // Numbers
//             if (
//               [
//                 5,
//                 6,
//                 8,
//               ].includes(
//                 data.column.index
//               )
//             ) {

//               data.cell.styles.halign =
//                 "right";

//             }

//           }

//         },

//       }
//     );


//     // =======================================================
//     // TABLE END POSITION
//     // =======================================================

//     let finalY =
//       doc.lastAutoTable.finalY +
//       3;


//     // =======================================================
//     // SUBTOTAL / GST / TOTAL
//     // =======================================================

//     const summaryX =
//       118;

//     const summaryWidth =
//       right - summaryX;


//     doc.setFontSize(8);


//     // Subtotal
//     doc.setFont(
//       "helvetica",
//       "normal"
//     );

//     doc.text(
//       "SUB TOTAL",
//       summaryX,
//       finalY + 4
//     );

//     doc.text(
//       `Rs. ${formatMoney(subtotal)}`,
//       right,
//       finalY + 4,
//       { align: "right" }
//     );


//     // GST
//     doc.text(
//       `GST (${gstPercent}%)`,
//       summaryX,
//       finalY + 9
//     );

//     doc.text(
//       `Rs. ${formatMoney(gstAmount)}`,
//       right,
//       finalY + 9,
//       { align: "right" }
//     );


//     // Total line
//     doc.setLineWidth(0.3);

//     doc.line(
//       summaryX,
//       finalY + 12,
//       right,
//       finalY + 12
//     );


//     // Grand total
//     doc.setFont(
//       "helvetica",
//       "bold"
//     );

//     doc.text(
//       "TOTAL",
//       summaryX,
//       finalY + 18
//     );

//     doc.text(
//       `Rs. ${formatMoney(grandTotal)}`,
//       right,
//       finalY + 18,
//       { align: "right" }
//     );


//     // =======================================================
//     // TAX NOTE
//     // =======================================================

//     let contentY =
//       finalY + 27;


//     doc.setFont(
//       "helvetica",
//       "normal"
//     );

//     doc.setFontSize(7.8);


//     contentY = addWrappedText(
//       "Taxes: GST rates as indicated above or as applicable at the time of billing.",
//       left,
//       contentY,
//       182,
//       4
//     );


//     // =======================================================
//     // PAYMENT
//     // =======================================================

//     contentY += 2;


//     doc.setFont(
//       "helvetica",
//       "bold"
//     );

//     doc.text(
//       "Payment :",
//       left,
//       contentY
//     );


//     doc.setFont(
//       "helvetica",
//       "normal"
//     );

//     doc.text(
//       "50% advance with Purchase order and balance 50% against PI.",
//       left + 20,
//       contentY
//     );


//     // =======================================================
//     // CLOSING
//     // =======================================================

//     contentY += 6;


//     const closing =
//       "We are confident that our offer is in line with your requirement. Should you require any clarification please feel free to call us.";


//     contentY = addWrappedText(
//       closing,
//       left,
//       contentY,
//       182,
//       4
//     );


//     // =======================================================
//     // TERMS & CONDITIONS
//     // =======================================================

//     contentY += 5;


//     doc.setFont(
//       "helvetica",
//       "bold"
//     );

//     doc.setFontSize(8.5);

//     doc.text(
//       "Terms & Conditions:",
//       left,
//       contentY
//     );


//     contentY += 5;


//     doc.setFont(
//       "helvetica",
//       "normal"
//     );

//     doc.setFontSize(7.5);


//     const terms = [

//       "Price Basis: Ex-works Bangalore.",

//       "Delivery: 6 to 8 Weeks from the date of confirmed order.",

//       "Freight: Extra as applicable.",

//       "Validity: 30 days.",

//       "Payment: 50% advance with Purchase order and balance 50% against PI.",

//     ];


//     terms.forEach(
//       (term, index) => {

//         contentY =
//           addWrappedText(
//             `${index + 1}. ${term}`,
//             left + 3,
//             contentY,
//             180,
//             4
//           );

//         contentY += 1;

//       }
//     );


//     // =======================================================
//     // REMARKS
//     // =======================================================

//     contentY += 2;


//     doc.setFont(
//       "helvetica",
//       "bold"
//     );

//     doc.text(
//       "Remarks:",
//       left,
//       contentY
//     );


//     doc.setFont(
//       "helvetica",
//       "normal"
//     );


//     contentY += 4;


//     contentY =
//       addWrappedText(
//         "Note: Civil and trunch opening closing client scope.",
//         left + 3,
//         contentY,
//         180,
//         4
//       );


//     contentY += 1;


//     contentY =
//       addWrappedText(
//         "Note: Any change in quantities shall be charged at Extra.",
//         left + 3,
//         contentY,
//         180,
//         4
//       );


//     // =======================================================
//     // SIGNATURE
//     // =======================================================

//     const signatureY =
//       Math.min(
//         contentY + 10,
//         pageHeight - 47
//       );


//     doc.setFont(
//       "helvetica",
//       "normal"
//     );

//     doc.setFontSize(8);


//     doc.text(
//       "Thanking you and assuring you the best of services at all times.",
//       left,
//       signatureY
//     );


//     doc.text(
//       "Yours Faithfully",
//       130,
//       signatureY + 8
//     );


//     doc.setFont(
//       "helvetica",
//       "bold"
//     );


//     doc.text(
//       "for WATTN Engineering Pvt Ltd.,",
//       130,
//       signatureY + 13
//     );


//     doc.setFont(
//       "helvetica",
//       "normal"
//     );


//     doc.text(
//       "Authorized Signatory",
//       130,
//       signatureY + 29
//     );


//     // =======================================================
//     // COMPANY FOOTER
//     // =======================================================

//     const footerY =
//       pageHeight - 27;


//     doc.setLineWidth(
//       0.25
//     );

//     doc.setDrawColor(
//       100,
//       100,
//       100
//     );


//     doc.line(
//       left,
//       footerY - 4,
//       right,
//       footerY - 4
//     );


//     doc.setFontSize(6.8);


//     doc.setFont(
//       "helvetica",
//       "normal"
//     );


//     doc.text(
//       "Regd. Office : #21 FTI Colony, 12th Main, 4th Block, Nandini Layout, Bangalore 560096",
//       left,
//       footerY
//     );


//     doc.text(
//       "Landline : +91 80 23197265, Email : Janardhana@wattnengineering.com",
//       left,
//       footerY + 4
//     );


//     doc.text(
//       "GST NO : 29AAFCH0034F1ZY",
//       left,
//       footerY + 8
//     );


//     doc.text(
//       "CIN : U31904KA2019PTC126844",
//       110,
//       footerY + 8
//     );


//     // =======================================================
//     // SAVE
//     // =======================================================

//     const fileName =
//       `Quotation_${formData.wenNumber || "NA"}_${Date.now()}.pdf`;


//     doc.save(fileName);

//   };


//   // =========================================================
//   // RESET
//   // =========================================================

//   const handleReset = () => {

//     setFormData({
//       woNumber: "",
//       wenNumber: "",
//       brandName: "",
//       fullName: "",
//       email: "",
//       phone: "",
//       address: "",
//       subject: "",
//       projectName: "",
//     });

//     setProducts([]);

//   };


//   // =========================================================
//   // LOAD ITEMS
//   // =========================================================

//   useEffect(() => {

//     const loadItems = async () => {

//       try {

//         const data =
//           await api.getItems();

//         setItems(
//           data || []
//         );

//       } catch (err) {

//         console.log(
//           "Failed to load items:",
//           err
//         );

//       }

//     };


//     loadItems();

//   }, []);


//   // =========================================================
//   // UI
//   // =========================================================

//   return (

//     <CRow className="justify-content-center mb-3">

//       <CCol
//         xs={12}
//         sm={10}
//         md={12}
//         lg={12}
//         xl={12}
//       >

//         <CCard className="rounded-0">

//           {/* =================================================
//               CARD HEADER
//           ================================================= */}

//           <CCardHeader
//             className="bg-white border-0 py-3"
//           >

//             <small className="text-medium-emphasis">
//               Fill all required fields carefully
//             </small>

//           </CCardHeader>


//           <CCardBody className="p-3 p-md-4">

//             {/* =================================================
//                 COMPANY HEADER
//             ================================================= */}

//             <CRow className="mb-4 justify-content-between">

//               <CCol
//                 xs={12}
//                 md={2}
//               >

//                 <CImage
//                   className="w-100"
//                   src={Logo}
//                 />

//               </CCol>


//               <CCol className="text-end">

//                 <p className="mb-0">
//                   Regd. Office : #21 FTI Colony,
//                   12th Main, 4th Block,
//                   Nandini Layout, Bangalore 560096
//                 </p>

//                 <p className="mb-0">
//                   Landline : +91 80 23197265,
//                   Email : Janardhana@wattnengineering.com
//                 </p>

//                 <p className="mb-0">
//                   GST NO : 29AAFCH0034F1ZY
//                 </p>

//                 <p className="mb-0">
//                   CIN : U31904KA2019PTC126844
//                 </p>

//               </CCol>

//             </CRow>


//             {/* =================================================
//                 FORM
//             ================================================= */}

//             <CForm
//               onSubmit={handleSubmit}
//             >

//               {/* =================================================
//                   WO + WEN
//               ================================================= */}

//               <CRow className="mb-3">

//                 <CCol
//                   xs={12}
//                   md={6}
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       WO Number
//                     </CInputGroupText>

//                     <CFormInput
//                       type="text"
//                       name="woNumber"
//                       placeholder="Enter WO Number"
//                       value={
//                         formData.woNumber
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>


//                 <CCol
//                   xs={12}
//                   md={6}
//                   className="mt-3 mt-md-0"
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       WEN Number
//                     </CInputGroupText>

//                     <CFormInput
//                       type="text"
//                       name="wenNumber"
//                       placeholder="Enter WEN Number"
//                       value={
//                         formData.wenNumber
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>

//               </CRow>


//               {/* =================================================
//                   BRAND + FULL NAME
//               ================================================= */}

//               <CRow className="mb-3">

//                 <CCol
//                   xs={12}
//                   md={6}
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       Brand Name
//                     </CInputGroupText>

//                     <CFormInput
//                       type="text"
//                       name="brandName"
//                       placeholder="Enter Brand name"
//                       value={
//                         formData.brandName
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>


//                 <CCol
//                   xs={12}
//                   md={6}
//                   className="mt-3 mt-md-0"
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       Full Name
//                     </CInputGroupText>

//                     <CFormInput
//                       type="text"
//                       name="fullName"
//                       placeholder="Enter full name"
//                       value={
//                         formData.fullName
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>

//               </CRow>


//               {/* =================================================
//                   EMAIL + PHONE
//               ================================================= */}

//               <CRow className="mb-3">

//                 <CCol
//                   xs={12}
//                   md={6}
//                   className="mb-3 mb-md-0"
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       Email
//                     </CInputGroupText>

//                     <CFormInput
//                       type="email"
//                       name="email"
//                       placeholder="Enter email"
//                       value={
//                         formData.email
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>


//                 <CCol
//                   xs={12}
//                   md={6}
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       Phone
//                     </CInputGroupText>

//                     <CFormInput
//                       type="tel"
//                       name="phone"
//                       placeholder="Enter phone"
//                       value={
//                         formData.phone
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>

//               </CRow>


//               {/* =================================================
//                   ADDRESS
//               ================================================= */}

//               <CRow className="mb-3">

//                 <CCol xs={12}>

//                   <CInputGroup>

//                     <CInputGroupText>
//                       Address
//                     </CInputGroupText>

//                     <CFormInput
//                       name="address"
//                       placeholder="Enter full address"
//                       value={
//                         formData.address
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>

//               </CRow>


//               {/* =================================================
//                   SUBJECT + PROJECT
//               ================================================= */}

//               <CRow className="mb-3">

//                 <CCol
//                   xs={12}
//                   md={6}
//                   className="mb-3 mb-md-0"
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       Subject
//                     </CInputGroupText>

//                     <CFormInput
//                       type="text"
//                       name="subject"
//                       placeholder="Enter Subject"
//                       value={
//                         formData.subject
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>


//                 <CCol
//                   xs={12}
//                   md={6}
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       Project
//                     </CInputGroupText>

//                     <CFormInput
//                       type="text"
//                       name="projectName"
//                       placeholder="Enter Project Name"
//                       value={
//                         formData.projectName
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>

//               </CRow>


//               {/* =================================================
//                   PRODUCTS
//               ================================================= */}

//               <BoqProductSelection
//                 products={products}
//                 setProducts={setProducts}
//                 items={items}
//               />


//               {/* =================================================
//                   TOTALS PREVIEW
//               ================================================= */}

//               <CCard className="my-4">

//                 <CCardBody>

//                   <div className="d-flex justify-content-between mb-2">

//                     <strong>
//                       Subtotal
//                     </strong>

//                     <span>
//                       ₹{" "}
//                       {subtotal.toFixed(2)}
//                     </span>

//                   </div>


//                   <div className="d-flex justify-content-between mb-2">

//                     <strong>
//                       GST ({gstPercent}%)
//                     </strong>

//                     <span>
//                       ₹{" "}
//                       {gstAmount.toFixed(2)}
//                     </span>

//                   </div>


//                   <hr />


//                   <div className="d-flex justify-content-between">

//                     <strong>
//                       Grand Total
//                     </strong>

//                     <strong>
//                       ₹{" "}
//                       {grandTotal.toFixed(2)}
//                     </strong>

//                   </div>

//                 </CCardBody>

//               </CCard>


//               {/* =================================================
//                   BUTTONS
//               ================================================= */}

//               <CRow>

//                 <CCol
//                   xs={12}
//                   className="d-grid gap-2 d-md-flex justify-content-md-end"
//                 >

//                   <CButton
//                     color="secondary"
//                     variant="outline"
//                     type="button"
//                     onClick={
//                       handleReset
//                     }
//                   >
//                     Reset
//                   </CButton>


//                   <CButton
//                     color="warning"
//                     type="button"
//                     onClick={
//                       handleExportPDF
//                     }
//                   >
//                     Export PDF
//                   </CButton>


//                   <CButton
//                     type="submit"
//                     color="primary"
//                   >
//                     Submit
//                   </CButton>

//                 </CCol>

//               </CRow>

//             </CForm>

//           </CCardBody>

//         </CCard>

//       </CCol>

//     </CRow>

//   );
// };


// export default BoqForm;


// import React, { useEffect, useState } from "react";
// import Logo from "../../assets/images/wattn.png";

// import {
//   CRow,
//   CCol,
//   CCard,
//   CCardBody,
//   CCardHeader,
//   CForm,
//   CFormInput,
//   CButton,
//   CInputGroup,
//   CInputGroupText,
//   CImage,
// } from "@coreui/react";

// import BoqProductSelection from "./BoqProductSelection";

// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";

// import { api } from "../../services/api";


// const BoqForm = () => {

//   // =========================================================
//   // STATE
//   // =========================================================

//   const [products, setProducts] = useState([]);
//   const [items, setItems] = useState([]);

//   const [formData, setFormData] = useState({
//     woNumber: "",
//     wenNumber: "",
//     brandName: "",
//     fullName: "",
//     email: "",
//     phone: "",
//     address: "",
//     subject: "",
//     projectName: "",
//   });


//   // =========================================================
//   // GST
//   // =========================================================

//   const gstPercent = 18;


//   // =========================================================
//   // FORM CHANGE
//   // =========================================================

//   const handleChange = (e) => {

//     setFormData((prev) => ({
//       ...prev,
//       [e.target.name]: e.target.value,
//     }));

//   };


//   // =========================================================
//   // TOTAL CALCULATIONS
//   // =========================================================

//   const subtotal = products.reduce(
//     (sum, p) =>
//       sum + Number(p.totalPrice || 0),
//     0
//   );

//   const gstAmount =
//     subtotal * (gstPercent / 100);

//   const grandTotal =
//     subtotal + gstAmount;


//   // =========================================================
//   // SUBMIT
//   // =========================================================

//   const handleSubmit = (e) => {

//     e.preventDefault();

//     const payload = {
//       ...formData,

//       products: products.map((p) => ({
//         item: p.item,
//         quantity: p.quantity,

//         // Customer-facing calculated values
//         unitPrice: Number(p.unitPrice || 0),
//         totalPrice: Number(p.totalPrice || 0),

//         // IMPORTANT:
//         // p.price and p.margin are intentionally
//         // NOT included in the customer quotation.
//       })),

//       subtotal,
//       gstPercent,
//       gstAmount,
//       grandTotal,
//     };

//     console.log("Quotation Payload:", payload);

//   };


//   // =========================================================
//   // PDF HELPER
//   // =========================================================

//   const formatMoney = (value) => {

//     return Number(value || 0).toLocaleString(
//       "en-IN",
//       {
//         minimumFractionDigits: 2,
//         maximumFractionDigits: 2,
//       }
//     );

//   };


//   // =========================================================
//   // DATE
//   // =========================================================

//   const getCurrentDate = () => {

//     const date = new Date();

//     const day = String(
//       date.getDate()
//     ).padStart(2, "0");

//     const month = String(
//       date.getMonth() + 1
//     ).padStart(2, "0");

//     const year =
//       date.getFullYear();

//     return `${day}-${month}-${year}`;

//   };


//   // =========================================================
//   // EXPORT PDF
//   // =========================================================

//   const handleExportPDF = () => {

//     if (products.length === 0) {

//       alert(
//         "Please add at least one product before exporting."
//       );

//       return;

//     }


//     // =======================================================
//     // A4 DOCUMENT
//     // =======================================================

//     const doc = new jsPDF({
//       orientation: "portrait",
//       unit: "mm",
//       format: "a4",
//       compress: true,
//     });


//     const pageWidth =
//       doc.internal.pageSize.getWidth();

//     const pageHeight =
//       doc.internal.pageSize.getHeight();


//     // =======================================================
//     // DOCUMENT DIMENSIONS
//     // =======================================================

//     const marginLeft = 14;
//     const marginRight = 14;

//     const contentWidth =
//       pageWidth -
//       marginLeft -
//       marginRight;


//     // =======================================================
//     // BASIC PDF STYLE
//     // =======================================================

//     doc.setTextColor(
//       0,
//       0,
//       0
//     );

//     doc.setDrawColor(
//       100,
//       100,
//       100
//     );


//     // =======================================================
//     // OUTER DOCUMENT BORDER
//     // =======================================================

//     doc.setLineWidth(0.25);

//     doc.rect(
//       10,
//       8,
//       pageWidth - 20,
//       pageHeight - 16
//     );


//     // =======================================================
//     // HEADER
//     // =======================================================

//     const headerTop = 12;


//     // -------------------------------------------------------
//     // LOGO
//     // -------------------------------------------------------

//     try {

//       doc.addImage(
//         Logo,
//         "PNG",
//         15,
//         headerTop,
//         31,
//         18
//       );

//     } catch (error) {

//       console.warn(
//         "Unable to load Wattn logo:",
//         error
//       );

//     }


//     // -------------------------------------------------------
//     // COMPANY NAME
//     // -------------------------------------------------------

//     doc.setFont(
//       "helvetica",
//       "bold"
//     );

//     doc.setFontSize(15);

//     doc.text(
//       "WATTN Engineering Pvt Ltd.",
//       49,
//       18
//     );


//     // -------------------------------------------------------
//     // COMPANY SERVICES
//     // -------------------------------------------------------

//     doc.setFont(
//       "helvetica",
//       "normal"
//     );

//     doc.setFontSize(6.8);

//     doc.text(
//       "Design, Manufacturing, Supply, Installation, Commissioning & AMC",
//       49,
//       23
//     );

//     doc.text(
//       "of LAN/WAN, NCS, ETBS, PAS, FAS, CCTV, ACS, BMS, Extinguishers, Walkie-Talkie, EPABX",
//       49,
//       27
//     );


//     // -------------------------------------------------------
//     // WEN NUMBER
//     // -------------------------------------------------------

//     doc.setFont(
//       "helvetica",
//       "normal"
//     );

//     doc.setFontSize(7.5);

//     doc.text(
//       `WEN-${formData.wenNumber || "________"}`,
//       pageWidth - 16,
//       14,
//       {
//         align: "right",
//       }
//     );


//     // -------------------------------------------------------
//     // DATE
//     // -------------------------------------------------------

//     doc.text(
//       `Date: ${getCurrentDate()}`,
//       pageWidth - 16,
//       20,
//       {
//         align: "right",
//       }
//     );


//     // =======================================================
//     // HEADER LINE
//     // =======================================================

//     doc.setLineWidth(
//       0.3
//     );

//     doc.line(
//       14,
//       31,
//       pageWidth - 14,
//       31
//     );


//     // =======================================================
//     // CUSTOMER INFORMATION
//     // =======================================================

//     let y = 38;


//     doc.setFontSize(8);

//     doc.setFont(
//       "helvetica",
//       "normal"
//     );


//     // -------------------------------------------------------
//     // LEFT
//     // -------------------------------------------------------

//     doc.text(
//       `WO Number : ${formData.woNumber || "-"}`,
//       15,
//       y
//     );

//     doc.text(
//       `Kind Attn: ${formData.fullName || "-"}`,
//       15,
//       y + 6
//     );


//     // -------------------------------------------------------
//     // RIGHT
//     // -------------------------------------------------------

//     doc.text(
//       `Project : ${formData.projectName || "-"}`,
//       105,
//       y
//     );

//     doc.text(
//       `Brand : ${formData.brandName || "-"}`,
//       105,
//       y + 6
//     );


//     // =======================================================
//     // ADDRESS
//     // =======================================================

//     y += 13;


//     doc.setFont(
//       "helvetica",
//       "bold"
//     );

//     doc.text(
//       "Address:",
//       15,
//       y
//     );


//     doc.setFont(
//       "helvetica",
//       "normal"
//     );


//     const address =
//       formData.address || "-";


//     const addressLines =
//       doc.splitTextToSize(
//         address,
//         160
//       );


//     doc.text(
//       addressLines,
//       35,
//       y
//     );


//     y +=
//       Math.max(
//         5,
//         addressLines.length * 4
//       );


//     // =======================================================
//     // ADDITIONAL CUSTOMER INFORMATION
//     // =======================================================

//     /*
//       These are included because you requested all
//       information to be retained.

//       They are kept compact so they don't disturb
//       the original quotation design.
//     */

//     if (
//       formData.email ||
//       formData.phone
//     ) {

//       doc.setFontSize(7.2);

//       if (formData.email) {

//         doc.text(
//           `Email : ${formData.email}`,
//           15,
//           y + 1
//         );

//       }

//       if (formData.phone) {

//         doc.text(
//           `Phone : ${formData.phone}`,
//           105,
//           y + 1
//         );

//       }

//       y += 6;

//     }


//     // =======================================================
//     // SUBJECT
//     // =======================================================

//     y += 2;


//     doc.setFontSize(8);

//     doc.setFont(
//       "helvetica",
//       "bold"
//     );

//     doc.text(
//       "Subject:",
//       15,
//       y
//     );


//     doc.setFont(
//       "helvetica",
//       "normal"
//     );


//     const subject =
//       formData.subject ||
//       "Offer for Supply";


//     const subjectLines =
//       doc.splitTextToSize(
//         subject,
//         165
//       );


//     doc.text(
//       subjectLines,
//       35,
//       y
//     );


//     y +=
//       Math.max(
//         5,
//         subjectLines.length * 4
//       );


//     // =======================================================
//     // INTRODUCTION
//     // =======================================================

//     y += 5;


//     doc.setFont(
//       "helvetica",
//       "normal"
//     );

//     doc.setFontSize(8);


//     const introduction =
//       "In continuation to the discussion on the subject, we are pleased to offer competitive prices as under.";


//     const introductionLines =
//       doc.splitTextToSize(
//         introduction,
//         contentWidth
//       );


//     doc.text(
//       introductionLines,
//       15,
//       y
//     );


//     y +=
//       introductionLines.length * 4 +
//       5;


//     // =======================================================
//     // PRODUCT TABLE DATA
//     // =======================================================

//     const tableData =
//       products.map(
//         (p, index) => {

//           const item =
//             items.find(
//               (i) =>
//                 String(i._id) ===
//                 String(p.item)
//             );


//           const quantity =
//             Number(
//               p.quantity || 0
//             );


//           const unitPrice =
//             Number(
//               p.unitPrice || 0
//             );


//           const amount =
//             Number(
//               p.totalPrice ||
//               quantity * unitPrice
//             );


//           const gstValue =
//             amount *
//             (gstPercent / 100);


//           // -----------------------------------------------
//           // MAKE
//           // -----------------------------------------------

//           const make =
//             item?.make ||
//             item?.brand ||
//             formData.brandName ||
//             "";


//           // -----------------------------------------------
//           // UNIT
//           // -----------------------------------------------

//           let unit =
//             item?.unit ||
//             "";

//           if (!unit) {

//             if (
//               item?.type ===
//               "PART"
//             ) {

//               unit = "Nos";

//             } else if (
//               item?.type ===
//               "ASSEMBLY"
//             ) {

//               unit = "Set";

//             } else {

//               unit = "Set";

//             }

//           }


//           return [

//             `5.${index + 1}`,

//             item?.name ||
//             p.search ||
//             "",

//             make,

//             unit,

//             quantity,

//             formatMoney(
//               unitPrice
//             ),

//             formatMoney(
//               amount
//             ),

//             `${gstPercent}%`,

//             formatMoney(
//               gstValue
//             ),

//           ];

//         }
//       );


//     // =======================================================
//     // PRODUCT TABLE
//     // =======================================================

//     autoTable(
//       doc,
//       {

//         startY: y,

//         margin: {
//           left: 14,
//           right: 14,
//         },


//         // ---------------------------------------------------
//         // HEAD
//         // ---------------------------------------------------

//         head: [

//           [

//             "Sl.No",

//             "Item Description",

//             "Make",

//             "Unit",

//             "Total\nQty",

//             "Unit Rate",

//             "Amount",

//             "GST\n%",

//             "GST Value",

//           ],

//         ],


//         body:
//           tableData,


//         theme:
//           "grid",


//         // ---------------------------------------------------
//         // GENERAL STYLE
//         // ---------------------------------------------------

//         styles: {

//           font:
//             "helvetica",

//           fontSize:
//             7,

//           textColor:
//             [0, 0, 0],

//           lineColor:
//             [90, 90, 90],

//           lineWidth:
//             0.2,

//           cellPadding:
//             1.7,

//           valign:
//             "middle",

//           overflow:
//             "linebreak",

//         },


//         // ---------------------------------------------------
//         // HEADER STYLE
//         // ---------------------------------------------------

//         headStyles: {

//           fillColor:
//             [245, 245, 245],

//           textColor:
//             [0, 0, 0],

//           fontStyle:
//             "bold",

//           fontSize:
//             6.8,

//           halign:
//             "center",

//           valign:
//             "middle",

//           lineColor:
//             [70, 70, 70],

//           lineWidth:
//             0.25,

//         },


//         // ---------------------------------------------------
//         // COLUMN WIDTHS
//         // ---------------------------------------------------

//         columnStyles: {

//           // Sl.No
//           0: {
//             cellWidth: 13,
//             halign: "center",
//           },

//           // Description
//           1: {
//             cellWidth: 60,
//             halign: "left",
//           },

//           // Make
//           2: {
//             cellWidth: 20,
//             halign: "center",
//           },

//           // Unit
//           3: {
//             cellWidth: 14,
//             halign: "center",
//           },

//           // Qty
//           4: {
//             cellWidth: 14,
//             halign: "center",
//           },

//           // Unit Rate
//           5: {
//             cellWidth: 20,
//             halign: "right",
//           },

//           // Amount
//           6: {
//             cellWidth: 22,
//             halign: "right",
//           },

//           // GST %
//           7: {
//             cellWidth: 13,
//             halign: "center",
//           },

//           // GST Value
//           8: {
//             cellWidth: 22,
//             halign: "right",
//           },

//         },


//         // ---------------------------------------------------
//         // ROW STYLE
//         // ---------------------------------------------------

//         bodyStyles: {

//           minCellHeight:
//             7,

//         },


//         // ---------------------------------------------------
//         // TABLE HOOK
//         // ---------------------------------------------------

//         didParseCell: (
//           data
//         ) => {

//           if (
//             data.section ===
//             "body"
//           ) {

//             if (
//               data.column.index === 0
//             ) {

//               data.cell.styles.fontSize =
//                 6.8;

//             }

//             if (
//               data.column.index === 1
//             ) {

//               data.cell.styles.halign =
//                 "left";

//             }

//           }

//         },

//       }
//     );


//     // =======================================================
//     // SUMMARY
//     // =======================================================

//     let finalY =
//       doc.lastAutoTable.finalY +
//       7;


//     /*
//       IMPORTANT:
//       The reference PDF does NOT use a rounded
//       summary card.

//       It uses simple text aligned toward the
//       right side.
//     */


//     const summaryLabelX =
//       104;

//     const summaryValueX =
//       195;


//     doc.setFontSize(8);


//     // -------------------------------------------------------
//     // SUB TOTAL
//     // -------------------------------------------------------

//     doc.setFont(
//       "helvetica",
//       "normal"
//     );

//     doc.text(
//       "SUB TOTAL",
//       summaryLabelX,
//       finalY
//     );

//     doc.text(
//       `Rs. ${formatMoney(subtotal)}`,
//       summaryValueX,
//       finalY,
//       {
//         align: "right",
//       }
//     );


//     // -------------------------------------------------------
//     // GST
//     // -------------------------------------------------------

//     finalY += 5;


//     doc.text(
//       `GST (${gstPercent}%)`,
//       summaryLabelX,
//       finalY
//     );

//     doc.text(
//       `Rs. ${formatMoney(gstAmount)}`,
//       summaryValueX,
//       finalY,
//       {
//         align: "right",
//       }
//     );


//     // -------------------------------------------------------
//     // LINE BEFORE TOTAL
//     // -------------------------------------------------------

//     finalY += 4;


//     doc.setLineWidth(
//       0.3
//     );

//     doc.line(
//       summaryLabelX,
//       finalY,
//       summaryValueX,
//       finalY
//     );


//     // -------------------------------------------------------
//     // TOTAL
//     // -------------------------------------------------------

//     finalY += 6;


//     doc.setFont(
//       "helvetica",
//       "bold"
//     );

//     doc.text(
//       "TOTAL",
//       summaryLabelX,
//       finalY
//     );

//     doc.text(
//       `Rs. ${formatMoney(grandTotal)}`,
//       summaryValueX,
//       finalY,
//       {
//         align: "right",
//       }
//     );


//     // =======================================================
//     // TAX INFORMATION
//     // =======================================================

//     let contentY =
//       finalY + 11;


//     doc.setFont(
//       "helvetica",
//       "normal"
//     );

//     doc.setFontSize(7.8);


//     doc.text(
//       "Taxes: GST rates as indicated above or as applicable at the time of billing.",
//       15,
//       contentY
//     );


//     // =======================================================
//     // PAYMENT
//     // =======================================================

//     contentY += 6;


//     doc.setFont(
//       "helvetica",
//       "bold"
//     );

//     doc.text(
//       "Payment :",
//       15,
//       contentY
//     );


//     doc.setFont(
//       "helvetica",
//       "normal"
//     );

//     doc.text(
//       "50% advance with Purchase order and balance 50% against PI.",
//       38,
//       contentY
//     );


//     // =======================================================
//     // CLOSING PARAGRAPH
//     // =======================================================

//     contentY += 7;


//     const closingText =
//       "We are confident that our offer is in line with your requirement. Should you require any clarification please feel free to call us.";


//     const closingLines =
//       doc.splitTextToSize(
//         closingText,
//         contentWidth
//       );


//     doc.text(
//       closingLines,
//       15,
//       contentY
//     );


//     contentY +=
//       closingLines.length * 4 +
//       7;


//     // =======================================================
//     // TERMS & CONDITIONS
//     // =======================================================

//     doc.setFont(
//       "helvetica",
//       "bold"
//     );

//     doc.setFontSize(8);


//     doc.text(
//       "Terms & Conditions:",
//       15,
//       contentY
//     );


//     contentY += 6;


//     doc.setFont(
//       "helvetica",
//       "normal"
//     );

//     doc.setFontSize(7.5);


//     const terms = [

//       "Price Basis: Ex-works Bangalore.",

//       "Delivery: 6 to 8 Weeks from the date of confirmed order.",

//       "Freight: Extra as applicable.",

//       "Validity: 30 days.",

//       "Payment: 50% advance with Purchase order and balance 50% against PI.",

//     ];


//     terms.forEach(
//       (term, index) => {

//         doc.text(
//           `${index + 1}. ${term}`,
//           19,
//           contentY
//         );

//         contentY += 5;

//       }
//     );


//     // =======================================================
//     // REMARKS
//     // =======================================================

//     contentY += 2;


//     doc.setFont(
//       "helvetica",
//       "bold"
//     );

//     doc.text(
//       "Remarks:",
//       15,
//       contentY
//     );


//     contentY += 5;


//     doc.setFont(
//       "helvetica",
//       "normal"
//     );


//     doc.text(
//       "Note: Civil and trunch opening closing client scope.",
//       19,
//       contentY
//     );


//     contentY += 5;


//     // Second remark — red as in reference
//     doc.setTextColor(
//       180,
//       0,
//       0
//     );

//     doc.text(
//       "Note: Any change in quantities shall be charged at Extra.",
//       19,
//       contentY
//     );


//     // Return to black
//     doc.setTextColor(
//       0,
//       0,
//       0
//     );


//     // =======================================================
//     // THANKING TEXT
//     // =======================================================

//     contentY += 13;


//     doc.setFont(
//       "helvetica",
//       "normal"
//     );

//     doc.setFontSize(7.8);


//     doc.text(
//       "Thanking you and assuring you the best of services at all times.",
//       15,
//       contentY
//     );


//     // =======================================================
//     // SIGNATURE
//     // =======================================================

//     const signatureX =
//       130;


//     let signatureY =
//       contentY + 10;


//     doc.setFontSize(8);


//     doc.setFont(
//       "helvetica",
//       "normal"
//     );


//     doc.text(
//       "Yours Faithfully",
//       signatureX,
//       signatureY
//     );


//     signatureY += 6;


//     doc.setFont(
//       "helvetica",
//       "bold"
//     );


//     doc.text(
//       "for WATTN Engineering Pvt Ltd.,",
//       signatureX,
//       signatureY
//     );


//     // -------------------------------------------------------
//     // SIGNATURE SPACE
//     // -------------------------------------------------------

//     signatureY += 19;


//     doc.setFont(
//       "helvetica",
//       "normal"
//     );


//     doc.text(
//       "Authorized Signatory",
//       signatureX,
//       signatureY
//     );


//     // =======================================================
//     // FOOTER
//     // =======================================================

//     const footerLineY =
//       pageHeight - 24;


//     doc.setLineWidth(
//       0.25
//     );

//     doc.line(
//       14,
//       footerLineY,
//       pageWidth - 14,
//       footerLineY
//     );


//     doc.setFontSize(
//       6.5
//     );


//     doc.setFont(
//       "helvetica",
//       "normal"
//     );


//     doc.text(
//       "Regd. Office : #21 FTI Colony, 12th Main, 4th Block, Nandini Layout, Bangalore 560096",
//       15,
//       footerLineY + 5
//     );


//     doc.text(
//       "Landline : +91 80 23197265, Email : Janardhana@wattnengineering.com",
//       15,
//       footerLineY + 9
//     );


//     doc.text(
//       "GST NO : 29AAFCH0034F1ZY",
//       15,
//       footerLineY + 13
//     );


//     doc.text(
//       "CIN : U31904KA2019PTC126844",
//       110,
//       footerLineY + 13
//     );


//     // =======================================================
//     // SAVE
//     // =======================================================

//     const fileName =
//       `Quotation_${formData.wenNumber || "NA"}_${Date.now()}.pdf`;


//     doc.save(fileName);

//   };


//   // =========================================================
//   // RESET
//   // =========================================================

//   const handleReset = () => {

//     setFormData({
//       woNumber: "",
//       wenNumber: "",
//       brandName: "",
//       fullName: "",
//       email: "",
//       phone: "",
//       address: "",
//       subject: "",
//       projectName: "",
//     });

//     setProducts([]);

//   };


//   // =========================================================
//   // LOAD ITEMS
//   // =========================================================

//   useEffect(() => {

//     const loadItems = async () => {

//       try {

//         const data =
//           await api.getItems();

//         setItems(
//           data || []
//         );

//       } catch (err) {

//         console.error(
//           "Failed to load items:",
//           err
//         );

//       }

//     };


//     loadItems();

//   }, []);


//   // =========================================================
//   // UI TOTALS
//   // =========================================================

//   return (

//     <CRow className="justify-content-center mb-3">

//       <CCol
//         xs={12}
//         sm={10}
//         md={12}
//         lg={12}
//         xl={12}
//       >

//         <CCard className="rounded-0">

//           <CCardHeader
//             className="bg-white border-0 py-3"
//           >

//             <small className="text-medium-emphasis">
//               Fill all required fields carefully
//             </small>

//           </CCardHeader>


//           <CCardBody className="p-3 p-md-4">

//             {/* =================================================
//                 COMPANY INFORMATION
//             ================================================= */}

//             <CRow
//               className="mb-4 justify-content-between"
//             >

//               <CCol
//                 xs={12}
//                 md={2}
//               >

//                 <CImage
//                   className="w-100"
//                   src={Logo}
//                 />

//               </CCol>


//               <CCol
//                 className="text-end"
//               >

//                 <p className="mb-0">
//                   Regd. Office : #21 FTI Colony,
//                   12th Main, 4th Block,
//                   Nandini Layout, Bangalore 560096
//                 </p>

//                 <p className="mb-0">
//                   Landline : +91 80 23197265,
//                   Email : Janardhana@wattnengineering.com
//                 </p>

//                 <p className="mb-0">
//                   GST NO : 29AAFCH0034F1ZY
//                 </p>

//                 <p className="mb-0">
//                   CIN : U31904KA2019PTC126844
//                 </p>

//               </CCol>

//             </CRow>


//             <CForm
//               onSubmit={handleSubmit}
//             >

//               {/* =================================================
//                   WO / WEN
//               ================================================= */}

//               <CRow className="mb-3">

//                 <CCol
//                   xs={12}
//                   md={6}
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       WO Number
//                     </CInputGroupText>

//                     <CFormInput
//                       type="text"
//                       name="woNumber"
//                       placeholder="Enter WO Number"
//                       value={
//                         formData.woNumber
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>


//                 <CCol
//                   xs={12}
//                   md={6}
//                   className="mt-3 mt-md-0"
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       WEN Number
//                     </CInputGroupText>

//                     <CFormInput
//                       type="text"
//                       name="wenNumber"
//                       placeholder="Enter WEN Number"
//                       value={
//                         formData.wenNumber
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>

//               </CRow>


//               {/* =================================================
//                   BRAND / CUSTOMER
//               ================================================= */}

//               <CRow className="mb-3">

//                 <CCol
//                   xs={12}
//                   md={6}
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       Brand Name
//                     </CInputGroupText>

//                     <CFormInput
//                       type="text"
//                       name="brandName"
//                       placeholder="Enter Brand name"
//                       value={
//                         formData.brandName
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>


//                 <CCol
//                   xs={12}
//                   md={6}
//                   className="mt-3 mt-md-0"
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       Full Name
//                     </CInputGroupText>

//                     <CFormInput
//                       type="text"
//                       name="fullName"
//                       placeholder="Enter full name"
//                       value={
//                         formData.fullName
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>

//               </CRow>


//               {/* =================================================
//                   EMAIL / PHONE
//               ================================================= */}

//               <CRow className="mb-3">

//                 <CCol
//                   xs={12}
//                   md={6}
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       Email
//                     </CInputGroupText>

//                     <CFormInput
//                       type="email"
//                       name="email"
//                       placeholder="Enter email"
//                       value={
//                         formData.email
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>


//                 <CCol
//                   xs={12}
//                   md={6}
//                   className="mt-3 mt-md-0"
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       Phone
//                     </CInputGroupText>

//                     <CFormInput
//                       type="tel"
//                       name="phone"
//                       placeholder="Enter phone"
//                       value={
//                         formData.phone
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>

//               </CRow>


//               {/* =================================================
//                   ADDRESS
//               ================================================= */}

//               <CRow className="mb-3">

//                 <CCol xs={12}>

//                   <CInputGroup>

//                     <CInputGroupText>
//                       Address
//                     </CInputGroupText>

//                     <CFormInput
//                       name="address"
//                       placeholder="Enter full address"
//                       value={
//                         formData.address
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>

//               </CRow>


//               {/* =================================================
//                   SUBJECT / PROJECT
//               ================================================= */}

//               <CRow className="mb-3">

//                 <CCol
//                   xs={12}
//                   md={6}
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       Subject
//                     </CInputGroupText>

//                     <CFormInput
//                       type="text"
//                       name="subject"
//                       placeholder="Enter Subject"
//                       value={
//                         formData.subject
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>


//                 <CCol
//                   xs={12}
//                   md={6}
//                   className="mt-3 mt-md-0"
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       Project
//                     </CInputGroupText>

//                     <CFormInput
//                       type="text"
//                       name="projectName"
//                       placeholder="Enter Project Name"
//                       value={
//                         formData.projectName
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>

//               </CRow>


//               {/* =================================================
//                   PRODUCTS
//               ================================================= */}

//               <BoqProductSelection
//                 products={products}
//                 setProducts={setProducts}
//                 items={items}
//               />


//               {/* =================================================
//                   TOTAL PREVIEW
//               ================================================= */}

//               <CCard className="my-4">

//                 <CCardBody>

//                   <div className="d-flex justify-content-between mb-2">

//                     <strong>
//                       Subtotal
//                     </strong>

//                     <span>
//                       ₹{" "}
//                       {subtotal.toFixed(2)}
//                     </span>

//                   </div>


//                   <div className="d-flex justify-content-between mb-2">

//                     <strong>
//                       GST ({gstPercent}%)
//                     </strong>

//                     <span>
//                       ₹{" "}
//                       {gstAmount.toFixed(2)}
//                     </span>

//                   </div>


//                   <hr />


//                   <div className="d-flex justify-content-between">

//                     <strong>
//                       Grand Total
//                     </strong>

//                     <strong>
//                       ₹{" "}
//                       {grandTotal.toFixed(2)}
//                     </strong>

//                   </div>

//                 </CCardBody>

//               </CCard>


//               {/* =================================================
//                   BUTTONS
//               ================================================= */}

//               <CRow>

//                 <CCol
//                   xs={12}
//                   className="d-grid gap-2 d-md-flex justify-content-md-end"
//                 >

//                   <CButton
//                     color="secondary"
//                     variant="outline"
//                     type="button"
//                     onClick={
//                       handleReset
//                     }
//                   >
//                     Reset
//                   </CButton>


//                   <CButton
//                     color="warning"
//                     type="button"
//                     onClick={
//                       handleExportPDF
//                     }
//                   >
//                     Export PDF
//                   </CButton>


//                   <CButton
//                     type="submit"
//                     color="primary"
//                   >
//                     Submit
//                   </CButton>

//                 </CCol>

//               </CRow>

//             </CForm>

//           </CCardBody>

//         </CCard>

//       </CCol>

//     </CRow>

//   );

// };


// export default BoqForm;

// import React, { useEffect, useState } from "react";
// import Logo from "../../assets/images/wattn.png";

// import {
//   CContainer,
//   CRow,
//   CCol,
//   CCard,
//   CCardBody,
//   CCardHeader,
//   CForm,
//   CFormInput,
//   CButton,
//   CInputGroup,
//   CInputGroupText,
//   CImage,
// } from "@coreui/react";

// import BoqProductSelection from "./BoqProductSelection";

// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";

// import { api } from "../../services/api";


// const BoqForm = () => {

//   // =========================================================
//   // STATE
//   // =========================================================

//   const [products, setProducts] = useState([]);
//   const [items, setItems] = useState([]);

//   const [formData, setFormData] = useState({
//     woNumber: "",
//     wenNumber: "",
//     brandName: "",
//     fullName: "",
//     email: "",
//     phone: "",
//     address: "",
//     subject: "",
//     projectName: "",
//   });


//   // =========================================================
//   // GST
//   // =========================================================

//   const gstPercent = 18;


//   // =========================================================
//   // FORM CHANGE
//   // =========================================================

//   const handleChange = (e) => {

//     setFormData((prev) => ({
//       ...prev,
//       [e.target.name]: e.target.value,
//     }));

//   };


//   // =========================================================
//   // CALCULATE SUBTOTAL
//   // =========================================================

//   const subtotal = products.reduce(
//     (sum, p) =>
//       sum + Number(p.totalPrice || 0),
//     0
//   );


//   // =========================================================
//   // GST AMOUNT
//   // =========================================================

//   const gstAmount =
//     subtotal * (gstPercent / 100);


//   // =========================================================
//   // GRAND TOTAL
//   // =========================================================

//   const grandTotal =
//     subtotal + gstAmount;


//   // =========================================================
//   // SUBMIT
//   // =========================================================

//   const handleSubmit = (e) => {

//     e.preventDefault();

//     const payload = {
//       ...formData,

//       products: products.map((p) => ({
//         item: p.item,
//         quantity: p.quantity,

//         // Customer quotation values
//         unitPrice: p.unitPrice,
//         totalPrice: p.totalPrice,

//         // IMPORTANT:
//         // price and margin are intentionally NOT
//         // included in customer payload.
//       })),

//       subtotal,
//       gstPercent,
//       gstAmount,
//       grandTotal,
//     };

//     console.log("Quotation Payload:", payload);

//   };


//   // =========================================================
//   // EXPORT PDF
//   // =========================================================

//   const handleExportPDF = () => {

//     if (products.length === 0) {
//       alert("No products to export.");
//       return;
//     }

//     // The supplied quotation is a LETTER-size document.
//     // Do not change this to A4 if the goal is to reproduce the reference.
//     const doc = new jsPDF({
//       orientation: "portrait",
//       unit: "mm",
//       format: "letter",
//       compress: true,
//     });

//     const pageWidth = doc.internal.pageSize.getWidth();   // 215.9 mm
//     const pageHeight = doc.internal.pageSize.getHeight(); // 279.4 mm

//     const left = 14;
//     const right = pageWidth - 14;
//     const contentWidth = right - left;

//     const BLACK = [0, 0, 0];
//     const BORDER = [110, 110, 110];
//     const HEADER_GREY = [160, 160, 160];
//     const RED = [255, 0, 0];

//     const formatMoney = (value) =>
//       Number(value || 0).toLocaleString("en-IN", {
//         minimumFractionDigits: 0,
//         maximumFractionDigits: 2,
//       });

//     const formatDate = () => {
//       const date = new Date();
//       const day = String(date.getDate()).padStart(2, "0");
//       const month = String(date.getMonth() + 1).padStart(2, "0");
//       const year = date.getFullYear();
//       return `${day}-${month}-${year}`;
//     };

//     const writeWrapped = (text, x, y, width, lineHeight = 3.8) => {
//       const lines = doc.splitTextToSize(String(text || ""), width);
//       doc.text(lines, x, y, { lineHeightFactor: lineHeight / 4 });
//       return y + lines.length * lineHeight;
//     };

//     // ---------------------------------------------------------
//     // DOCUMENT BORDER
//     // Reference quotation is not a full-page A4 frame. It is a
//     // compact LETTER-size quotation with a rectangular border.
//     // ---------------------------------------------------------
//     doc.setDrawColor(...BORDER);
//     doc.setLineWidth(0.25);
//     doc.rect(left, 19, contentWidth, 205);

//     // ---------------------------------------------------------
//     // HEADER - logo only on left; company registration details
//     // are on the right, exactly as in the supplied quotation.
//     // ---------------------------------------------------------
//     try {
//       doc.addImage(Logo, "PNG", left + 2, 21, 51, 24);
//     } catch (error) {
//       console.warn("Logo could not be added:", error);
//     }

//     doc.setTextColor(...BLACK);
//     doc.setFont("helvetica", "bold");
//     doc.setFontSize(7.5);

//     doc.text(
//       "Regd. Office : #21 FTI Colony, 12th Main, 4th Block, Nandini Layout , Bangalore 560096",
//       right,
//       23.5,
//       { align: "right" }
//     );

//     doc.text(
//       "Landline : +91 80 23197265, Email : Janardhana@wattnengineering.com",
//       right,
//       28.5,
//       { align: "right" }
//     );

//     doc.text(
//       "GST NO :29AAFCH0034F1ZY",
//       right,
//       33.5,
//       { align: "right" }
//     );

//     doc.text(
//       "CIN : U31904KA2019PTC126844",
//       right,
//       38.5,
//       { align: "right" }
//     );

//     // Header separator
//     doc.setDrawColor(...BORDER);
//     doc.setLineWidth(0.25);
//     doc.line(left, 40.5, right, 40.5);

//     // ---------------------------------------------------------
//     // QUOTATION META
//     // ---------------------------------------------------------
//     doc.setFont("helvetica", "bold");
//     doc.setFontSize(8);

//     doc.text(
//       formData.woNumber || "WO-",
//       left + 0.5,
//       38.0
//     );

//     doc.text(
//       `WEN-${formData.wenNumber || ""}`,
//       left + 0.5,
//       42.0
//     );

//     doc.text(
//       `Date: ${formatDate()}`,
//       right - 0.5,
//       46.0,
//       { align: "right" }
//     );

//     // ---------------------------------------------------------
//     // CUSTOMER BLOCK
//     // ---------------------------------------------------------
//     doc.setFontSize(8.2);
//     doc.setFont("helvetica", "bold");

//     doc.text(
//       formData.brandName || "",
//       left + 0.5,
//       50.0
//     );

//     doc.setFont("helvetica", "normal");

//     const address = formData.address || "";
//     const addressLines = doc.splitTextToSize(address, 82);

//     doc.text(
//       addressLines,
//       left + 0.5,
//       54.0,
//       { lineHeightFactor: 1.15 }
//     );

//     // Keep these customer-only fields available without changing
//     // the visual structure of the original quotation.
//     if (formData.email) {
//       doc.setFontSize(7.1);
//       // Email is retained in form data but intentionally omitted from the
//       // customer-facing quotation to preserve the reference layout.
//     }

//     if (formData.phone) {
//       doc.setFontSize(7.1);
//       // Phone is retained in form data but intentionally omitted from the
//       // customer-facing quotation to preserve the reference layout.
//     }

//     doc.setFont("helvetica", "bold");
//     doc.setFontSize(8.2);

//     // Date / attention placement on the right side.
//     doc.text(
//       `Kind Attn: ${formData.fullName || ""}`,
//       116,
//       62.0,
//       { align: "center" }
//     );

//     doc.text(
//       "Dear Sir,",
//       left + 0.5,
//       65.0
//     );

//     // ---------------------------------------------------------
//     // SUBJECT
//     // ---------------------------------------------------------
//     doc.text(
//       "Subject:",
//       left + 0.5,
//       71.0
//     );

//     doc.setFont("helvetica", "bold");

//     const subject =
//       formData.subject ||
//       "Offer for Supply of Two-Way TalkBack System";

//     const subjectLines = doc.splitTextToSize(subject, 160);

//     doc.text(
//       subjectLines,
//       left + 18,
//       71.0,
//       { lineHeightFactor: 1.2 }
//     );

//     // ---------------------------------------------------------
//     // INTRODUCTION
//     // ---------------------------------------------------------
//     doc.setFont("helvetica", "bold");
//     doc.setFontSize(8.0);

//     doc.text(
//       "In continuation to the discussion on the subject, we are pleased to offer competitive prices as under",
//       left + 0.5,
//       78.0
//     );

//     // ---------------------------------------------------------
//     // TABLE DATA
//     // ---------------------------------------------------------
//     const rows = [];

//     // Section heading from the reference quotation.
//     rows.push([
//       {
//         content: "5",
//         styles: {
//           fontStyle: "bold",
//           halign: "center",
//         },
//       },
//       {
//         content: formData.subject?.replace(/^Offer for Supply of /i, "") || "Two-Way TalkBack System",
//         styles: {
//           fontStyle: "bold",
//           halign: "left",
//         },
//       },
//       "",
//       "",
//       "",
//       "",
//       "",
//       "",
//       "",
//     ]);

//     products.forEach((p, index) => {
//       const item = items.find(
//         (i) => String(i._id) === String(p.item)
//       );

//       const quantity = Number(p.quantity || 0);
//       const unitPrice = Number(p.unitPrice || 0);
//       const amount = Number(
//         p.totalPrice || quantity * unitPrice
//       );
//       const gstValue = amount * (gstPercent / 100);

//       const make =
//         item?.make ||
//         item?.brand ||
//         "";

//       const unit =
//         item?.unit ||
//         (item?.type === "PART"
//           ? "No"
//           : item?.type === "ASSEMBLY"
//             ? "Set"
//             : "Lot");

//       rows.push([
//         `5.${index + 1}`,
//         item?.name || p.search || "",
//         make,
//         unit,
//         quantity,
//         formatMoney(unitPrice),
//         formatMoney(amount),
//         `${gstPercent}%`,
//         formatMoney(gstValue),
//       ]);
//     });

//     // Totals are part of the table in the reference quotation,
//     // including the grey fill.
//     rows.push([
//       "",
//       {
//         content: "SUB TOTAL",
//         styles: { fontStyle: "bold", halign: "center" },
//       },
//       "",
//       "",
//       "",
//       "",
//       {
//         content: formatMoney(subtotal),
//         styles: { fontStyle: "bold", halign: "right" },
//       },
//       "",
//       {
//         content: formatMoney(gstAmount),
//         styles: { fontStyle: "bold", halign: "right" },
//       },
//     ]);

//     rows.push([
//       "",
//       {
//         content: "Total",
//         styles: { fontStyle: "bold", halign: "center" },
//       },
//       "",
//       "",
//       "",
//       "",
//       "",
//       "",
//       {
//         content: formatMoney(grandTotal),
//         styles: { fontStyle: "bold", halign: "right" },
//       },
//     ]);

//     // ---------------------------------------------------------
//     // TABLE - TWO LEVEL HEADER
//     // ---------------------------------------------------------
//     autoTable(doc, {
//       startY: 80.5,
//       margin: {
//         left,
//         right: 17,
//       },
//       tableWidth: contentWidth,
//       theme: "grid",

//       head: [
//         [
//           { content: "Sl.No", rowSpan: 2 },
//           { content: "Item Description", rowSpan: 2 },
//           { content: "Make", rowSpan: 2 },
//           { content: "Unit", rowSpan: 2 },
//           { content: "Total", rowSpan: 2 },
//           { content: "Supply", colSpan: 2 },
//           { content: "GST", colSpan: 2 },
//           { content: "Remarks", rowSpan: 2 },
//         ],
//         [
//           "Qty",
//           "Unit rate",
//           "Amount",
//           "%",
//           "Value",
//         ],
//       ],

//       body: rows,

//       styles: {
//         font: "helvetica",
//         fontSize: 7.0,
//         textColor: BLACK,
//         lineColor: [90, 90, 90],
//         lineWidth: 0.18,
//         cellPadding: 1.2,
//         valign: "middle",
//         overflow: "linebreak",
//       },

//       headStyles: {
//         fillColor: HEADER_GREY,
//         textColor: BLACK,
//         fontStyle: "bold",
//         fontSize: 6.7,
//         halign: "center",
//         valign: "middle",
//         lineColor: [80, 80, 80],
//         lineWidth: 0.2,
//       },

//       columnStyles: {
//         0: { cellWidth: 9, halign: "center" },
//         1: { cellWidth: 88, halign: "left" },
//         2: { cellWidth: 10, halign: "center" },
//         3: { cellWidth: 10, halign: "center" },
//         4: { cellWidth: 10, halign: "center" },
//         5: { cellWidth: 15, halign: "right" },
//         6: { cellWidth: 17, halign: "right" },
//         7: { cellWidth: 12, halign: "center" },
//         8: { cellWidth: 17, halign: "right" },
//       },

//       didParseCell: (data) => {
//         if (data.section !== "body") return;

//         // Section row: first body row.
//         if (data.row.index === 0) {
//           data.cell.styles.fontStyle = "bold";
//           data.cell.styles.fillColor = [255, 255, 255];
//           data.cell.styles.minCellHeight = 6;
//         }

//         // Grey subtotal and total rows.
//         if (data.row.index === rows.length - 2 || data.row.index === rows.length - 1) {
//           data.cell.styles.fillColor = HEADER_GREY;
//           data.cell.styles.fontStyle = "bold";
//         }

//         if ([5, 6, 8].includes(data.column.index)) {
//           data.cell.styles.halign = "right";
//         }
//       },
//     });

//     // ---------------------------------------------------------
//     // BELOW TABLE - EXACT ORDER OF REFERENCE
//     // ---------------------------------------------------------
//     let y = doc.lastAutoTable.finalY + 4.0;

//     doc.setFont("helvetica", "bold");
//     doc.setFontSize(7.6);
//     doc.setTextColor(...BLACK);

//     doc.text(
//       "Note: Civil and trunch opening closing client scope.",
//       left + 0.5,
//       y
//     );

//     y += 5.0;

//     doc.setTextColor(...RED);
//     doc.text(
//       "Note : Any change in quantities shall be charged at Extra",
//       left + 0.5,
//       y
//     );

//     doc.setTextColor(...BLACK);
//     y += 8.0;

//     // ---------------------------------------------------------
//     // TERMS & CONDITIONS
//     // ---------------------------------------------------------
//     doc.setFont("helvetica", "bold");
//     doc.setFontSize(8.0);
//     doc.text("Terms & Conditions:-", left + 0.5, y);

//     y += 4.2;
//     doc.setFontSize(7.5);

//     const terms = [
//       "Price Basis: Ex-works Bangalore.",
//       "Taxes: GST rates as indicated above or as applicable at the time of billing.",
//       "Delivery : 6 to 8 Weeks from the date of confirmed order.",
//       "Payment : 50% advance with Purchase order and balance 50% against PI.",
//       "Freight: Extra as applicable.",
//       "Validity: 30 days",
//     ];

//     terms.forEach((term) => {
//       doc.text(term, left + 0.5, y);
//       y += 4.0;
//     });

//     // ---------------------------------------------------------
//     // CLOSING
//     // ---------------------------------------------------------
//     y += 3.0;

//     const closing =
//       "We are confident that our offer is in line with your requirement. Should you require any clarification please feel free to call us.";

//     y = writeWrapped(
//       closing,
//       left + 0.5,
//       y,
//       160,
//       4.0
//     );

//     y += 1.0;

//     doc.text(
//       "Thanking you and assuring you the best of services at all times.",
//       left + 0.5,
//       y
//     );

//     // ---------------------------------------------------------
//     // SIGNATURE - LEFT, AS IN REFERENCE
//     // ---------------------------------------------------------
//     y += 8.0;

//     doc.text(
//       "Yours Faithfully",
//       left + 0.5,
//       y
//     );

//     y += 4.0;

//     doc.text(
//       "for WATTN Engineering Pvt Ltd.,",
//       left + 0.5,
//       y
//     );

//     y += 10.0;

//     doc.setFont("helvetica", "normal");
//     doc.setFontSize(7.6);

//     doc.text(
//       "Janardhana T",
//       left + 0.5,
//       y
//     );

//     y += 4.5;

//     doc.text(
//       "Vice President",
//       left + 0.5,
//       y
//     );

//     y += 4.5;

//     doc.text(
//       "Mob : 9845779840",
//       left + 0.5,
//       y
//     );

//     // ---------------------------------------------------------
//     // BOTTOM FOOTER - SERVICE DESCRIPTION ONLY
//     // The reference does NOT repeat the registered office here.
//     // ---------------------------------------------------------
//     const footerTop = 213.0;

//     doc.setDrawColor(...BORDER);
//     doc.setLineWidth(0.25);
//     doc.line(left, footerTop, right, footerTop);

//     doc.setFont("helvetica", "bold");
//     doc.setFontSize(7.2);
//     doc.setTextColor(...BLACK);

//     doc.text(
//       "Design, Manufacturing, Supply, Installation, Commissioning & AMC of",
//       pageWidth / 2,
//       footerTop + 3.5,
//       { align: "center" }
//     );

//     doc.text(
//       "LAN/WAN, NCS, ETBS, PAS, FAS, CCTV, ACS, BMS,Extinguishers, Walkie-Talkie, EPABX,",
//       pageWidth / 2,
//       footerTop + 8.0,
//       { align: "center" }
//     );

//     doc.text(
//       "Fire Suppression - Gas, Hydrant, sprinklers, Rack Panels, Weather proof Enclosures and Electrical Systems",
//       pageWidth / 2,
//       footerTop + 12.5,
//       { align: "center" }
//     );

//     const fileName =
//       `Quotation_for_WEN-${formData.wenNumber || "NA"}.pdf`;

//     doc.save(fileName);
//   };

//   // =========================================================
//   // RESET
//   // =========================================================

//   const handleReset = () => {

//     setFormData({
//       woNumber: "",
//       wenNumber: "",
//       brandName: "",
//       fullName: "",
//       email: "",
//       phone: "",
//       address: "",
//       subject: "",
//       projectName: "",
//     });

//     setProducts([]);

//   };


//   // =========================================================
//   // LOAD ITEMS
//   // =========================================================

//   useEffect(() => {

//     const loadItems = async () => {

//       try {

//         const data =
//           await api.getItems();

//         setItems(
//           data || []
//         );

//       } catch (err) {

//         console.log(
//           "Failed to load items:",
//           err
//         );

//       }

//     };


//     loadItems();

//   }, []);


//   // =========================================================
//   // UI
//   // =========================================================

//   return (

//     <CRow className="justify-content-center mb-3">

//       <CCol
//         xs={12}
//         sm={10}
//         md={12}
//         lg={12}
//         xl={12}
//       >

//         <CCard className="rounded-0">

//           {/* =================================================
//               CARD HEADER
//           ================================================= */}

//           <CCardHeader
//             className="bg-white border-0 py-3"
//           >

//             <small className="text-medium-emphasis">
//               Fill all required fields carefully
//             </small>

//           </CCardHeader>


//           <CCardBody className="p-3 p-md-4">

//             {/* =================================================
//                 COMPANY HEADER
//             ================================================= */}

//             <CRow className="mb-4 justify-content-between">

//               <CCol
//                 xs={12}
//                 md={2}
//               >

//                 <CImage
//                   className="w-100"
//                   src={Logo}
//                 />

//               </CCol>


//               <CCol className="text-end">

//                 <p className="mb-0">
//                   Regd. Office : #21 FTI Colony,
//                   12th Main, 4th Block,
//                   Nandini Layout, Bangalore 560096
//                 </p>

//                 <p className="mb-0">
//                   Landline : +91 80 23197265,
//                   Email : Janardhana@wattnengineering.com
//                 </p>

//                 <p className="mb-0">
//                   GST NO : 29AAFCH0034F1ZY
//                 </p>

//                 <p className="mb-0">
//                   CIN : U31904KA2019PTC126844
//                 </p>

//               </CCol>

//             </CRow>


//             {/* =================================================
//                 FORM
//             ================================================= */}

//             <CForm
//               onSubmit={handleSubmit}
//             >

//               {/* =================================================
//                   WO + WEN
//               ================================================= */}

//               <CRow className="mb-3">

//                 <CCol
//                   xs={12}
//                   md={6}
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       WO Number
//                     </CInputGroupText>

//                     <CFormInput
//                       type="text"
//                       name="woNumber"
//                       placeholder="Enter WO Number"
//                       value={
//                         formData.woNumber
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>


//                 <CCol
//                   xs={12}
//                   md={6}
//                   className="mt-3 mt-md-0"
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       WEN Number
//                     </CInputGroupText>

//                     <CFormInput
//                       type="text"
//                       name="wenNumber"
//                       placeholder="Enter WEN Number"
//                       value={
//                         formData.wenNumber
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>

//               </CRow>


//               {/* =================================================
//                   BRAND + FULL NAME
//               ================================================= */}

//               <CRow className="mb-3">

//                 <CCol
//                   xs={12}
//                   md={6}
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       Brand Name
//                     </CInputGroupText>

//                     <CFormInput
//                       type="text"
//                       name="brandName"
//                       placeholder="Enter Brand name"
//                       value={
//                         formData.brandName
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>


//                 <CCol
//                   xs={12}
//                   md={6}
//                   className="mt-3 mt-md-0"
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       Full Name
//                     </CInputGroupText>

//                     <CFormInput
//                       type="text"
//                       name="fullName"
//                       placeholder="Enter full name"
//                       value={
//                         formData.fullName
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>

//               </CRow>


//               {/* =================================================
//                   EMAIL + PHONE
//               ================================================= */}

//               <CRow className="mb-3">

//                 <CCol
//                   xs={12}
//                   md={6}
//                   className="mb-3 mb-md-0"
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       Email
//                     </CInputGroupText>

//                     <CFormInput
//                       type="email"
//                       name="email"
//                       placeholder="Enter email"
//                       value={
//                         formData.email
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>


//                 <CCol
//                   xs={12}
//                   md={6}
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       Phone
//                     </CInputGroupText>

//                     <CFormInput
//                       type="tel"
//                       name="phone"
//                       placeholder="Enter phone"
//                       value={
//                         formData.phone
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>

//               </CRow>


//               {/* =================================================
//                   ADDRESS
//               ================================================= */}

//               <CRow className="mb-3">

//                 <CCol xs={12}>

//                   <CInputGroup>

//                     <CInputGroupText>
//                       Address
//                     </CInputGroupText>

//                     <CFormInput
//                       name="address"
//                       placeholder="Enter full address"
//                       value={
//                         formData.address
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>

//               </CRow>


//               {/* =================================================
//                   SUBJECT + PROJECT
//               ================================================= */}

//               <CRow className="mb-3">

//                 <CCol
//                   xs={12}
//                   md={6}
//                   className="mb-3 mb-md-0"
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       Subject
//                     </CInputGroupText>

//                     <CFormInput
//                       type="text"
//                       name="subject"
//                       placeholder="Enter Subject"
//                       value={
//                         formData.subject
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>


//                 <CCol
//                   xs={12}
//                   md={6}
//                 >

//                   <CInputGroup>

//                     <CInputGroupText>
//                       Project
//                     </CInputGroupText>

//                     <CFormInput
//                       type="text"
//                       name="projectName"
//                       placeholder="Enter Project Name"
//                       value={
//                         formData.projectName
//                       }
//                       onChange={
//                         handleChange
//                       }
//                     />

//                   </CInputGroup>

//                 </CCol>

//               </CRow>


//               {/* =================================================
//                   PRODUCTS
//               ================================================= */}

//               <BoqProductSelection
//                 products={products}
//                 setProducts={setProducts}
//                 items={items}
//               />


//               {/* =================================================
//                   TOTALS PREVIEW
//               ================================================= */}

//               <CCard className="my-4">

//                 <CCardBody>

//                   <div className="d-flex justify-content-between mb-2">

//                     <strong>
//                       Subtotal
//                     </strong>

//                     <span>
//                       ₹{" "}
//                       {subtotal.toFixed(2)}
//                     </span>

//                   </div>


//                   <div className="d-flex justify-content-between mb-2">

//                     <strong>
//                       GST ({gstPercent}%)
//                     </strong>

//                     <span>
//                       ₹{" "}
//                       {gstAmount.toFixed(2)}
//                     </span>

//                   </div>


//                   <hr />


//                   <div className="d-flex justify-content-between">

//                     <strong>
//                       Grand Total
//                     </strong>

//                     <strong>
//                       ₹{" "}
//                       {grandTotal.toFixed(2)}
//                     </strong>

//                   </div>

//                 </CCardBody>

//               </CCard>


//               {/* =================================================
//                   BUTTONS
//               ================================================= */}

//               <CRow>

//                 <CCol
//                   xs={12}
//                   className="d-grid gap-2 d-md-flex justify-content-md-end"
//                 >

//                   <CButton
//                     color="secondary"
//                     variant="outline"
//                     type="button"
//                     onClick={
//                       handleReset
//                     }
//                   >
//                     Reset
//                   </CButton>


//                   <CButton
//                     color="warning"
//                     type="button"
//                     onClick={
//                       handleExportPDF
//                     }
//                   >
//                     Export PDF
//                   </CButton>


//                   <CButton
//                     type="submit"
//                     color="primary"
//                   >
//                     Submit
//                   </CButton>

//                 </CCol>

//               </CRow>

//             </CForm>

//           </CCardBody>

//         </CCard>

//       </CCol>

//     </CRow>

//   );
// };


// export default BoqForm;


import React, { useEffect, useState } from "react";
import Logo from "../../assets/images/wattn.png";

import {
  CContainer,
  CRow,
  CCol,
  CCard,
  CCardBody,
  CCardHeader,
  CForm,
  CFormInput,
  CButton,
  CInputGroup,
  CInputGroupText,
  CImage,
} from "@coreui/react";

import BoqProductSelection from "./BoqProductSelection";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import { api } from "../../services/api";


const BoqForm = () => {

  // =========================================================
  // STATE
  // =========================================================

  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([]);

  const [formData, setFormData] = useState({
    woNumber: "",
    wenNumber: "",
    brandName: "",
    fullName: "",
    email: "",
    phone: "",
    address: "",
    subject: "",
    projectName: "",
  });


  // =========================================================
  // GST
  // =========================================================

  const gstPercent = 18;


  // =========================================================
  // FORM CHANGE
  // =========================================================

  const handleChange = (e) => {

    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

  };


  // =========================================================
  // CALCULATE SUBTOTAL
  // =========================================================

  const subtotal = products.reduce(
    (sum, p) =>
      sum + Number(p.totalPrice || 0),
    0
  );


  // =========================================================
  // GST AMOUNT
  // =========================================================

  const gstAmount =
    subtotal * (gstPercent / 100);


  // =========================================================
  // GRAND TOTAL
  // =========================================================

  const grandTotal =
    subtotal + gstAmount;


  // =========================================================
  // SUBMIT
  // =========================================================

  const handleSubmit = (e) => {

    e.preventDefault();

    const payload = {
      ...formData,

      products: products.map((p) => ({
        item: p.item,
        quantity: p.quantity,

        // Customer quotation values
        unitPrice: p.unitPrice,
        totalPrice: p.totalPrice,

        // IMPORTANT:
        // price and margin are intentionally NOT
        // included in customer payload.
      })),

      subtotal,
      gstPercent,
      gstAmount,
      grandTotal,
    };

    console.log("Quotation Payload:", payload);

  };


  // =========================================================
  // EXPORT PDF
  // =========================================================

  const handleExportPDF = () => {

    if (products.length === 0) {
      alert("No products to export.");
      return;
    }

    // The supplied quotation is a LETTER-size document.
    // Do not change this to A4 if the goal is to reproduce the reference.
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "letter",
      compress: true,
    });

    const pageWidth = doc.internal.pageSize.getWidth();   // 215.9 mm
    const pageHeight = doc.internal.pageSize.getHeight(); // 279.4 mm

    const left = 14;
    const right = pageWidth - 14;
    const contentWidth = right - left;

    const BLACK = [0, 0, 0];
    const BORDER = [110, 110, 110];
    const HEADER_GREY = [160, 160, 160];
    const RED = [255, 0, 0];

    const formatMoney = (value) =>
      Number(value || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });

    const formatDate = () => {
      const date = new Date();
      const day = String(date.getDate()).padStart(2, "0");
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;
    };

    const writeWrapped = (text, x, y, width, lineHeight = 3.8) => {
      const lines = doc.splitTextToSize(String(text || ""), width);
      doc.text(lines, x, y, { lineHeightFactor: lineHeight / 4 });
      return y + lines.length * lineHeight;
    };

    // ---------------------------------------------------------
    // HEADER - logo only on left; company registration details
    // are on the right, exactly as in the supplied quotation.
    // The outer border is drawn LAST (see bottom of function) so
    // it can wrap however tall the content actually turns out to
    // be, instead of a guessed fixed height.
    // ---------------------------------------------------------
    try {
      doc.addImage(Logo, "PNG", left + 2, 21, 51, 15);
    } catch (error) {
      console.warn("Logo could not be added:", error);
    }

    doc.setTextColor(...BLACK);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);

    doc.text(
      "Regd. Office : #21 FTI Colony, 12th Main, 4th Block, Nandini Layout , Bangalore 560096",
      right,
      23.5,
      { align: "right" }
    );

    doc.text(
      "Landline : +91 80 23197265, Email : Janardhana@wattnengineering.com",
      right,
      28.5,
      { align: "right" }
    );

    doc.text(
      "GST NO :29AAFCH0034F1ZY",
      right,
      33.5,
      { align: "right" }
    );

    doc.text(
      "CIN : U31904KA2019PTC126844",
      right,
      38.5,
      { align: "right" }
    );

    // NOTE: the reference quotation has NO rule between the header
    // block and the WO/WEN numbers - it flows straight through - so
    // we deliberately don't draw one here. (The old separator line at
    // y=40.5 combined with WO Number being drawn at y=38 is also why
    // "WEN-2541" used to render with a strikethrough through it.)

    // ---------------------------------------------------------
    // QUOTATION META + CUSTOMER BLOCK
    // Everything below uses a running cursor ("hy") instead of
    // hardcoded y-values, with gaps measured directly off the
    // reference PDF (in mm). This keeps the block correct even
    // when the address or subject wraps to a different number of
    // lines than the sample data.
    // ---------------------------------------------------------
    let hy = 42.5;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text(formData.woNumber || "WO-", left + 0.5, hy);

    hy += 3.6;
    doc.text(`WEN-${formData.wenNumber || ""}`, left + 0.5, hy);

    hy += 6.4; // gap before customer block
    doc.setFontSize(8.2);
    doc.text(formData.brandName || "", left + 0.5, hy);
    doc.text(`Date: ${formatDate()}`, right - 0.5, hy, { align: "right" });

    hy += 3.4;
    doc.setFont("helvetica", "normal");
    const address = formData.address || "";
    const addressLines = doc.splitTextToSize(address, 82);
    const addressLineHeight = 3.4;
    doc.text(addressLines, left + 0.5, hy, {
      lineHeightFactor: addressLineHeight / (doc.getFontSize() / 2.83),
    });
    hy += addressLines.length * addressLineHeight;

    // Email / phone are retained in form data but intentionally
    // omitted from the customer-facing quotation to preserve the
    // reference layout (they were never shown in the source PDF).

    hy += 3.2;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.2);
    // Left-aligned at x=116mm - NOT centered. Measuring the reference
    // PDF shows "Kind Attn:" starting at x=116mm, not centered on the
    // page; centering (the old behavior) shifted it out of place.
    doc.text(`Kind Attn: ${formData.fullName || ""}`, 116, hy);

    hy += 3.3;
    doc.text("Dear Sir,", left + 0.5, hy);

    hy += 5.3;
    doc.text("Subject:", left + 0.5, hy);
    const subject =
      formData.subject ||
      "Offer for Supply of Two-Way TalkBack System";
    const subjectLines = doc.splitTextToSize(subject, 160);
    doc.text(subjectLines, left + 18, hy, { lineHeightFactor: 1.2 });
    hy += (subjectLines.length - 1) * 4.2;

    hy += 7.9;
    doc.setFontSize(8.0);
    doc.text(
      "In continuation to the discussion on the subject, we are pleased to offer competitive prices as under",
      left + 0.5,
      hy
    );

    const tableStartY = hy + 5.1;

    // ---------------------------------------------------------
    // TABLE DATA
    // ---------------------------------------------------------
    const rows = [];

    // Section heading from the reference quotation.
    // rows.push([
    //   {
    //     content: "0",
    //     styles: {
    //       fontStyle: "bold",
    //       halign: "center",
    //     },
    //   },
    //   {
    //     content: formData.subject?.replace(/^Offer for Supply of /i, "") || "Two-Way TalkBack System",
    //     styles: {
    //       fontStyle: "bold",
    //       halign: "left",
    //     },
    //   },
    //   "",
    //   "",
    //   "",
    //   "",
    //   "",
    //   "",
    //   "",
    // ]);

    products.forEach((p, index) => {
      const item = items.find(
        (i) => String(i._id) === String(p.item)
      );

      const quantity = Number(p.quantity || 0);
      const unitPrice = Number(p.unitPrice || 0);
      const amount = Number(
        p.totalPrice || quantity * unitPrice
      );
      const gstValue = amount * (gstPercent / 100);

      const make =
        item?.make ||
        item?.brand ||
        "";

      const unit =
        item?.unit ||
        (item?.type === "PART"
          ? "No"
          : item?.type === "ASSEMBLY"
            ? "Set"
            : "Lot");

      rows.push([
        // `5.${index + 1}`,
        `${index + 1}`,
        // item?.name || item?.description || p.search || "",
        { content: item?.name && item?.description ? `${item.name} - ${item.description}` : item?.description || p.search || "", styles: { valign: "top" } },
        make,
        unit,
        quantity,
        formatMoney(unitPrice),
        formatMoney(amount),
        `${gstPercent}%`,
        formatMoney(gstValue),
      ]);
    });

    // Totals are part of the table in the reference quotation,
    // including the grey fill.
    rows.push([
      "",
      {
        content: "SUB TOTAL",
        styles: { fontStyle: "bold", halign: "center" },
      },
      "",
      "",
      "",
      "",
      {
        content: formatMoney(subtotal),
        styles: { fontStyle: "bold", halign: "right" },
      },
      "",
      {
        content: formatMoney(gstAmount),
        styles: { fontStyle: "bold", halign: "right" },
      },
    ]);

    rows.push([
      "",
      {
        content: "Total",
        styles: { fontStyle: "bold", halign: "center" },
      },
      "",
      "",
      "",
      "",
      "",
      "",
      {
        content: formatMoney(grandTotal),
        styles: { fontStyle: "bold", halign: "right" },
      },
    ]);

    // ---------------------------------------------------------
    // TABLE - TWO LEVEL HEADER
    //
    // IMPORTANT: "Total Qty" is ONE header label on the rowSpan:2
    // cell (it wraps to two lines naturally because the column is
    // narrow) - it is NOT "Total" + a separate "Qty" sub-column.
    // The old code had a stray extra "Qty" entry in the second
    // header row, which silently created a phantom 10th column.
    // Since columnStyles only defined widths for 9 columns, the
    // real Remarks column got pushed to index 9 with no assigned
    // width, so it rendered almost zero-width and its header text
    // wrapped one letter per line. That phantom column also skewed
    // every other column's width, which is why the description text
    // was wrapping more than it should and the table (and everything
    // stacked below it) ran taller than the reference.
    // ---------------------------------------------------------
    autoTable(doc, {
      startY: tableStartY,
      margin: { left, right: 14 },
      theme: "grid",

      head: [
        [
          { content: "Sl.No", rowSpan: 2 },
          { content: "Item Description", rowSpan: 2 },
          { content: "Make", rowSpan: 2 },
          { content: "Unit", rowSpan: 2 },
          { content: "Total Qty", rowSpan: 2 },
          { content: "Supply", colSpan: 2 },
          { content: "GST", colSpan: 2 },
          { content: "Remarks", rowSpan: 2 },
        ],
        [
          "Unit rate",
          "Amount",
          "%",
          "Value",
        ],
      ],

      body: rows,

      styles: {
        font: "helvetica",
        fontSize: 7.0,
        textColor: BLACK,
        lineColor: [90, 90, 90],
        lineWidth: 0.18,
        cellPadding: 1.2,
        valign: "middle",
        overflow: "linebreak",
      },

      headStyles: {
        fillColor: HEADER_GREY,
        textColor: BLACK,
        fontStyle: "bold",
        fontSize: 6.7,
        halign: "center",
        valign: "middle",
        lineColor: [80, 80, 80],
        lineWidth: 0.2,
      },

      // Only the narrow, fixed-content columns get an explicit
      // width. Item Description is left as "auto" so autoTable's
      // own fitting algorithm gives it the remaining space - fighting
      // that algorithm with a manually guessed mm value is what
      // produced the "X units width could not fit page" warning and
      // clipped/overflowed columns before.
      columnStyles: {
        0: { cellWidth: 10, halign: "center" },   // Sl.No
        1: { cellWidth: "auto", halign: "left" }, // Item Description
        2: { cellWidth: 9, halign: "center" },    // Make
        3: { cellWidth: 9, halign: "center" },    // Unit
        4: { cellWidth: 9, halign: "center" },    // Total Qty
        5: { cellWidth: 14, halign: "right" },    // Unit rate
        6: { cellWidth: 16, halign: "right" },    // Amount
        7: { cellWidth: 8, halign: "center" },    // %
        8: { cellWidth: 15, halign: "right" },    // Value
        9: { cellWidth: 13, halign: "center" },   // Remarks
      },

      didParseCell: (data) => {
        if (data.section !== "body") return;

        // Section row: first body row.
        if (data.row.index === 0) {
          // data.cell.styles.fontStyle = "bold";
          data.cell.styles.fillColor = [255, 255, 255];
          data.cell.styles.minCellHeight = 6;
        }

        // Grey subtotal and total rows.
        if (data.row.index === rows.length - 2 || data.row.index === rows.length - 1) {
          data.cell.styles.fillColor = HEADER_GREY;
          data.cell.styles.fontStyle = "bold";
        }

        if ([5, 6, 8].includes(data.column.index)) {
          data.cell.styles.halign = "right";
        }
      },
    });

    // ---------------------------------------------------------
    // BELOW TABLE - EXACT ORDER OF REFERENCE
    // ---------------------------------------------------------
    let y = doc.lastAutoTable.finalY + 4.0;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.6);
    doc.setTextColor(...BLACK);

    doc.text(
      "Note: Civil and trunch opening closing client scope.",
      left + 0.5,
      y
    );

    y += 5.0;

    doc.setTextColor(...RED);
    doc.text(
      "Note : Any change in quantities shall be charged at Extra",
      left + 0.5,
      y
    );

    doc.setTextColor(...BLACK);
    y += 8.0;

    // ---------------------------------------------------------
    // TERMS & CONDITIONS
    // ---------------------------------------------------------
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.0);
    doc.text("Terms & Conditions:-", left + 0.5, y);

    y += 4.2;
    doc.setFontSize(7.5);

    const terms = [
      "Price Basis: Ex-works Bangalore.",
      "Taxes: GST rates as indicated above or as applicable at the time of billing.",
      "Delivery : 6 to 8 Weeks from the date of confirmed order.",
      "Payment : 50% advance with Purchase order and balance 50% against PI.",
      "Freight: Extra as applicable.",
      "Validity: 30 days",
    ];

    terms.forEach((term) => {
      doc.text(term, left + 0.5, y);
      y += 4.0;
    });

    // ---------------------------------------------------------
    // CLOSING
    // ---------------------------------------------------------
    y += 3.0;

    const closing =
      "We are confident that our offer is in line with your requirement. Should you require any clarification please feel free to call us.";

    y = writeWrapped(
      closing,
      left + 0.5,
      y,
      160,
      4.0
    );

    y += 1.0;

    doc.text(
      "Thanking you and assuring you the best of services at all times.",
      left + 0.5,
      y
    );

    // ---------------------------------------------------------
    // SIGNATURE - LEFT, AS IN REFERENCE
    // ---------------------------------------------------------
    y += 8.0;

    doc.text(
      "Yours Faithfully",
      left + 0.5,
      y
    );

    y += 4.0;

    doc.text(
      "for WATTN Engineering Pvt Ltd.,",
      left + 0.5,
      y
    );

    y += 10.0;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.6);

    doc.text(
      "Janardhana T",
      left + 0.5,
      y
    );

    y += 4.5;

    doc.text(
      "Vice President",
      left + 0.5,
      y
    );

    y += 4.5;

    doc.text(
      "Mob : 9845779840",
      left + 0.5,
      y
    );

    // ---------------------------------------------------------
    // BOTTOM FOOTER - SERVICE DESCRIPTION ONLY
    // The footer now sits a fixed gap below wherever the signature
    // block actually ended, instead of a hardcoded y=213. The old
    // fixed value was measured against short sample content and cut
    // into (or overlapped with) the signature block on real content.
    // ---------------------------------------------------------
    const footerTop = y + 4.0;
    const headerBottom = footerTop - 165.0;

    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.25);
    doc.line(left, footerTop, right, footerTop);

    // doc.setDrawColor(...BORDER);
    // doc.setLineWidth(0.25);
    // doc.line(left, headerBottom, right, headerBottom);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.2);
    doc.setTextColor(...BLACK);

    doc.text(
      "Design, Manufacturing, Supply, Installation, Commissioning & AMC of",
      pageWidth / 2,
      footerTop + 3.5,
      { align: "center" }
    );

    doc.text(
      "LAN/WAN, NCS, ETBS, PAS, FAS, CCTV, ACS, BMS,Extinguishers, Walkie-Talkie, EPABX,",
      pageWidth / 2,
      footerTop + 8.0,
      { align: "center" }
    );

    doc.text(
      "Fire Suppression - Gas, Hydrant, sprinklers, Rack Panels, Weather proof Enclosures and Electrical Systems",
      pageWidth / 2,
      footerTop + 12.5,
      { align: "center" }
    );

    // ---------------------------------------------------------
    // OUTER BORDER - drawn LAST, sized to the content we actually
    // produced. An unfilled rect drawn at the end simply outlines
    // everything without covering any earlier text.
    // ---------------------------------------------------------
    const borderBottom = footerTop + 15.5;
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.25);
    doc.rect(left, 19, contentWidth, borderBottom - 19);

    if (borderBottom > pageHeight - 5) {
      console.warn(
        "Quotation content is long enough that it may run close to (or past) the bottom of the page. Consider a smaller font or a page-break strategy for very large item lists."
      );
    }

    const fileName =
      `Quotation_for_WEN-${formData.wenNumber || "NA"}.pdf`;

    doc.save(fileName);
  };

  // =========================================================
  // RESET
  // =========================================================

  const handleReset = () => {

    setFormData({
      woNumber: "",
      wenNumber: "",
      brandName: "",
      fullName: "",
      email: "",
      phone: "",
      address: "",
      subject: "",
      projectName: "",
    });

    setProducts([]);

  };


  // =========================================================
  // LOAD ITEMS
  // =========================================================

  useEffect(() => {

    const loadItems = async () => {

      try {

        const data =
          await api.getItems();

          // console.log(data)

        setItems(
          data || []
        );

      } catch (err) {

        console.log(
          "Failed to load items:",
          err
        );

      }

    };


    loadItems();

  }, []);


  // =========================================================
  // UI
  // =========================================================

  return (

    <CRow className="justify-content-center mb-3">

      <CCol
        xs={12}
        sm={10}
        md={12}
        lg={12}
        xl={12}
      >

        <CCard className="rounded-0">

          {/* =================================================
              CARD HEADER
          ================================================= */}

          <CCardHeader
            className="bg-white border-0 py-3"
          >

            <small className="text-medium-emphasis">
              Fill all required fields carefully
            </small>

          </CCardHeader>


          <CCardBody className="p-3 p-md-4">

            {/* =================================================
                COMPANY HEADER
            ================================================= */}

            <CRow className="mb-4 justify-content-between">

              <CCol
                xs={12}
                md={2}
              >

                <CImage
                  className="w-100"
                  src={Logo}
                />

              </CCol>


              <CCol className="text-end">

                <p className="mb-0">
                  Regd. Office : #21 FTI Colony,
                  12th Main, 4th Block,
                  Nandini Layout, Bangalore 560096
                </p>

                <p className="mb-0">
                  Landline : +91 80 23197265,
                  Email : Janardhana@wattnengineering.com
                </p>

                <p className="mb-0">
                  GST NO : 29AAFCH0034F1ZY
                </p>

                <p className="mb-0">
                  CIN : U31904KA2019PTC126844
                </p>

              </CCol>
              

            </CRow>
            


            {/* =================================================
                FORM
            ================================================= */}

            <CForm
              onSubmit={handleSubmit}
            >

              {/* =================================================
                  WO + WEN
              ================================================= */}

              <CRow className="mb-3">

                <CCol
                  xs={12}
                  md={6}
                >

                  <CInputGroup>

                    <CInputGroupText>
                      WO Number
                    </CInputGroupText>

                    <CFormInput
                      type="text"
                      name="woNumber"
                      placeholder="Enter WO Number"
                      value={
                        formData.woNumber
                      }
                      onChange={
                        handleChange
                      }
                    />

                  </CInputGroup>

                </CCol>


                <CCol
                  xs={12}
                  md={6}
                  className="mt-3 mt-md-0"
                >

                  <CInputGroup>

                    <CInputGroupText>
                      WEN Number
                    </CInputGroupText>

                    <CFormInput
                      type="text"
                      name="wenNumber"
                      placeholder="Enter WEN Number"
                      value={
                        formData.wenNumber
                      }
                      onChange={
                        handleChange
                      }
                    />

                  </CInputGroup>

                </CCol>

              </CRow>


              {/* =================================================
                  BRAND + FULL NAME
              ================================================= */}

              <CRow className="mb-3">

                <CCol
                  xs={12}
                  md={6}
                >

                  <CInputGroup>

                    <CInputGroupText>
                      Brand Name
                    </CInputGroupText>

                    <CFormInput
                      type="text"
                      name="brandName"
                      placeholder="Enter Brand name"
                      value={
                        formData.brandName
                      }
                      onChange={
                        handleChange
                      }
                    />

                  </CInputGroup>

                </CCol>


                <CCol
                  xs={12}
                  md={6}
                  className="mt-3 mt-md-0"
                >

                  <CInputGroup>

                    <CInputGroupText>
                      Full Name
                    </CInputGroupText>

                    <CFormInput
                      type="text"
                      name="fullName"
                      placeholder="Enter full name"
                      value={
                        formData.fullName
                      }
                      onChange={
                        handleChange
                      }
                    />

                  </CInputGroup>

                </CCol>

              </CRow>


              {/* =================================================
                  EMAIL + PHONE
              ================================================= */}

              <CRow className="mb-3">

                <CCol
                  xs={12}
                  md={6}
                  className="mb-3 mb-md-0"
                >

                  <CInputGroup>

                    <CInputGroupText>
                      Email
                    </CInputGroupText>

                    <CFormInput
                      type="email"
                      name="email"
                      placeholder="Enter email"
                      value={
                        formData.email
                      }
                      onChange={
                        handleChange
                      }
                    />

                  </CInputGroup>

                </CCol>


                <CCol
                  xs={12}
                  md={6}
                >

                  <CInputGroup>

                    <CInputGroupText>
                      Phone
                    </CInputGroupText>

                    <CFormInput
                      type="tel"
                      name="phone"
                      placeholder="Enter phone"
                      value={
                        formData.phone
                      }
                      onChange={
                        handleChange
                      }
                    />

                  </CInputGroup>

                </CCol>

              </CRow>


              {/* =================================================
                  ADDRESS
              ================================================= */}

              <CRow className="mb-3">

                <CCol xs={12}>

                  <CInputGroup>

                    <CInputGroupText>
                      Address
                    </CInputGroupText>

                    <CFormInput
                      name="address"
                      placeholder="Enter full address"
                      value={
                        formData.address
                      }
                      onChange={
                        handleChange
                      }
                    />

                  </CInputGroup>

                </CCol>

              </CRow>


              {/* =================================================
                  SUBJECT + PROJECT
              ================================================= */}

              <CRow className="mb-3">

                <CCol
                  xs={12}
                  md={6}
                  className="mb-3 mb-md-0"
                >

                  <CInputGroup>

                    <CInputGroupText>
                      Subject
                    </CInputGroupText>

                    <CFormInput
                      type="text"
                      name="subject"
                      placeholder="Enter Subject"
                      value={
                        formData.subject
                      }
                      onChange={
                        handleChange
                      }
                    />

                  </CInputGroup>

                </CCol>


                <CCol
                  xs={12}
                  md={6}
                >

                  <CInputGroup>

                    <CInputGroupText>
                      Project
                    </CInputGroupText>

                    <CFormInput
                      type="text"
                      name="projectName"
                      placeholder="Enter Project Name"
                      value={
                        formData.projectName
                      }
                      onChange={
                        handleChange
                      }
                    />

                  </CInputGroup>

                </CCol>

              </CRow>


              {/* =================================================
                  PRODUCTS
              ================================================= */}

              <BoqProductSelection
                products={products}
                setProducts={setProducts}
                items={items}
              />


              {/* =================================================
                  TOTALS PREVIEW
              ================================================= */}

              <CCard className="my-4">

                <CCardBody>

                  <div className="d-flex justify-content-between mb-2">

                    <strong>
                      Subtotal
                    </strong>

                    <span>
                      ₹{" "}
                      {subtotal.toFixed(2)}
                    </span>

                  </div>


                  <div className="d-flex justify-content-between mb-2">

                    <strong>
                      GST ({gstPercent}%)
                    </strong>

                    <span>
                      ₹{" "}
                      {gstAmount.toFixed(2)}
                    </span>

                  </div>


                  <hr />


                  <div className="d-flex justify-content-between">

                    <strong>
                      Grand Total
                    </strong>

                    <strong>
                      ₹{" "}
                      {grandTotal.toFixed(2)}
                    </strong>

                  </div>

                </CCardBody>

              </CCard>


              {/* =================================================
                  BUTTONS
              ================================================= */}

              <CRow>

                <CCol
                  xs={12}
                  className="d-grid gap-2 d-md-flex justify-content-md-end"
                >

                  <CButton
                    color="secondary"
                    variant="outline"
                    type="button"
                    onClick={
                      handleReset
                    }
                  >
                    Reset
                  </CButton>


                  <CButton
                    color="warning"
                    type="button"
                    onClick={
                      handleExportPDF
                    }
                  >
                    Export PDF
                  </CButton>


                  <CButton
                    type="submit"
                    color="primary"
                  >
                    Submit
                  </CButton>

                </CCol>

              </CRow>

            </CForm>

          </CCardBody>

        </CCard>

      </CCol>

    </CRow>

  );
};


export default BoqForm;