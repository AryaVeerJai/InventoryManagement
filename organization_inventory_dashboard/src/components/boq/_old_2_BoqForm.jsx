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
  const [showSystemOptions, setShowSystemOptions] = useState(false);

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


  const systemRequiredOptions = [
    "CCTV System",
    "Fire Alarm System",
    "PA System",
    "Access Control System",
    "Crash Alarm System",
    "BMS System",
    "Network System",
    "Server System",
  ];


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
                  WO (OFFER REF NO) + WEN (ENQUIRY SR NO.)
              ================================================= */}

              <CRow className="mb-3">

                <CCol
                  xs={12}
                  md={6}
                >

                  <CInputGroup>

                    <CInputGroupText>
                      ENQUIRY SR NO.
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

                <CCol
                  xs={12}
                  md={6}
                  className="mt-3 mt-md-0"
                >

                  <CInputGroup>

                    <CInputGroupText>
                      OFFER REF NO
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

              </CRow>

              {/* =================================================
                  REV + ENQUIRY INCOMING DATE + ENQUIRY/ TENDER CLOSE DATE
              ================================================= */}

              <CRow className="mb-3">

                <CCol
                  xs={12}
                  md={6}
                  lg={2}
                >

                  <CInputGroup>

                    <CInputGroupText>
                      REV
                    </CInputGroupText>

                    <CFormInput
                      type="text"
                      name="rev"
                      placeholder="REV"
                      value={
                        formData.rev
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
                  lg={4}
                  className="mt-3 mt-md-0"
                >

                  <CInputGroup>

                    <CInputGroupText>
                      ENQUIRY INCOMING DATE
                    </CInputGroupText>

                    <CFormInput
                      type="date"
                      name="enquiryIncomingDate"
                      placeholder="Enter ENQUIRY INCOMING DATE"
                      value={
                        formData.enquiryIncomingDate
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
                  className="mt-3 mt-md-3 mt-lg-0"
                >

                  <CInputGroup>

                    <CInputGroupText>
                      ENQUIRY/ TENDER CLOSE DATE
                    </CInputGroupText>

                    <CFormInput
                      type="date"
                      name="enquiryTenderCloseDate"
                      placeholder="Enter ENQUIRY/ TENDER CLOSE DATE"
                      value={
                        formData.enquiryTenderCloseDate
                      }
                      onChange={
                        handleChange
                      }
                    />

                  </CInputGroup>

                </CCol>

              </CRow>


              {/* =================================================
                  CUSTOMER NAME + SYSTEM REQUIRED
              ================================================= */}

              <CRow className="mb-3">

                <CCol
                  xs={12}
                  md={6}
                  className="mb-3 mb-md-0"
                >

                  <CInputGroup>

                    <CInputGroupText>
                      CUSTOMER NAME
                    </CInputGroupText>

                    <CFormInput
                      type="text"
                      name="brandName"
                      placeholder="Enter Customer name"
                      value={
                        formData.brandName
                      }
                      onChange={
                        handleChange
                      }
                    />

                  </CInputGroup>

                </CCol>

                <CCol xs={12} md={6}>
                  <CInputGroup style={{ position: "relative" }}>
                    <CInputGroupText>
                      SYSTEM REQUIRED
                    </CInputGroupText>

                    <CFormInput
                      type="text"
                      name="systemRequired"
                      placeholder="Enter System Required"
                      value={formData.systemRequired}
                      autoComplete="off"
                      onFocus={() => {
                        setShowSystemOptions(true);
                      }}
                      onChange={(e) => {
                        handleChange(e);
                        setShowSystemOptions(true);
                      }}
                      onBlur={() => {
                        // Small delay so click on dropdown option works
                        setTimeout(() => {
                          setShowSystemOptions(false);
                        }, 200);
                      }}
                    />

                    {showSystemOptions && (
                      <div
                        style={{
                          position: "absolute",
                          top: "100%",
                          left: "0",
                          right: "0",
                          zIndex: 1000,
                          backgroundColor: "#fff",
                          border: "1px solid #ced4da",
                          borderRadius: "0 0 4px 4px",
                          maxHeight: "200px",
                          overflowY: "auto",
                        }}
                      >
                        {systemRequiredOptions
                          .filter((option) =>
                            option
                              .toLowerCase()
                              .includes(
                                (formData.systemRequired || "").toLowerCase()
                              )
                          )
                          .map((option, index) => (
                            <div
                              key={index}
                              onMouseDown={() => {
                                handleChange({
                                  target: {
                                    name: "systemRequired",
                                    value: option,
                                  },
                                });
                                setShowSystemOptions(false);
                              }}
                              style={{
                                padding: "10px 12px",
                                cursor: "pointer",
                                borderBottom: "1px solid #eee",
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = "#f5f5f5";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = "#fff";
                              }}
                            >
                              {option}
                            </div>
                          ))}

                        {systemRequiredOptions.filter((option) =>
                          option
                            .toLowerCase()
                            .includes(
                              (formData.systemRequired || "").toLowerCase()
                            )
                        ).length === 0 && (
                            <div
                              style={{
                                padding: "10px 12px",
                                color: "#6c757d",
                                fontSize: "14px",
                              }}
                            >
                              No matching option — manual entry allowed
                            </div>
                          )}
                      </div>
                    )}
                  </CInputGroup>
                </CCol>

              </CRow>






              {/* =================================================
                  SUBJECT + PROJECT & MAKE
              ================================================= */}



              {/* =================================================
                  OFFER SENT DATE + Project Name
              ================================================= */}

              <CRow className="mb-3">

                <CCol
                  xs={12}
                  md={6}
                  className="mb-3 mb-md-0"
                >

                  <CInputGroup>

                    <CInputGroupText>
                      OFFER SENT DATE
                    </CInputGroupText>

                    <CFormInput
                      type="text"
                      name="offerSentDate"
                      placeholder="Enter Offer Sent Date"
                      value={
                        formData.offerSentDate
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
                  className="mb-3 mb-md-0"
                >

                  <CInputGroup>

                    <CInputGroupText>
                      PROJECT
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
                              MAKE + CONSULTANT
              ================================================= */}

              <CRow className="mb-3">

                <CCol
                  xs={12}
                  md={6}
                  className="mb-3 mb-md-0"
                >

                  <CInputGroup>

                    <CInputGroupText>
                      MAKE
                    </CInputGroupText>

                    <CFormInput
                      type="text"
                      name="make"
                      placeholder="Enter Make"
                      value={
                        formData.make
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
                      CONSULTANT
                    </CInputGroupText>

                    <CFormInput
                      type="text"
                      name="consultant"
                      placeholder="Enter Consultant"
                      value={
                        formData.consultant
                      }
                      onChange={
                        handleChange
                      }
                    />

                  </CInputGroup>

                </CCol>

              </CRow>

              {/* =================================================
                  ENQUIRY GENERATED + RESPONSIBLE
              ================================================= */}

              

              <CRow className="mb-3">

                <CCol
                  xs={12}
                  md={6}
                  className="mb-3 mb-md-0"
                >

                  <CInputGroup>

                    <CInputGroupText>
                      ENQUIRY GENERATED / BROUGHT BY
                    </CInputGroupText>

                    <CFormInput
                      type="text"
                      name="enquiryGeneratedBy"
                      placeholder="Enter Enquiry Generated / Brought By"
                      value={
                        formData.enquiryGeneratedBy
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
                      RESPONSIBLE
                    </CInputGroupText>

                    <CFormInput
                      type="text"
                      name="responsible"
                      placeholder="Enter Responsible"
                      value={
                        formData.responsible
                      }
                      onChange={
                        handleChange
                      }
                    />

                  </CInputGroup>

                </CCol>

              </CRow>

              {/* =================================================
                  NO. OF TIMES CONTACTED CUSTOMER + PROBABILITY OF CONVERSION
              ================================================= */}

              <CRow className="mb-3">

                <CCol
                  xs={12}
                  md={6}
                  className="mb-3 mb-md-0"
                >

                  <CInputGroup>

                    <CInputGroupText>
                      NO. OF TIMES CONTACTED CUSTOMER
                    </CInputGroupText>

                    <CFormInput
                      type="text"
                      name="nooftimesContactedCustomer"
                      placeholder="Enter No. of Times Contacted Customer"
                      value={
                        formData.nooftimesContactedCustomer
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
                      PROBABILITY OF CONVERSION
                    </CInputGroupText>

                    <CFormInput
                      type="text"
                      name="probabilityOfConversion"
                      placeholder="Enter Probability of Conversion"
                      value={
                        formData.probabilityOfConversion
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