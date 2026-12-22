import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import Logo from "../../assets/images/wattn.png";

import {
  formatMoney,
  formatDate,
} from "./boqUtils";

export const exportQuotationPDF = ({
  formData,
  products,
  items,
  subtotal,
  gstPercent,
  gstAmount,
  grandTotal,
}) => {
  if (products.length === 0) {
    alert("No products to export.");
    return;
  }

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "letter",
    compress: true,
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const left = 14;
  const right = pageWidth - 14;
  const contentWidth = right - left;

  const BLACK = [0, 0, 0];
  const BORDER = [110, 110, 110];
  const HEADER_GREY = [160, 160, 160];
  const RED = [255, 0, 0];

  const writeWrapped = (
    text,
    x,
    y,
    width,
    lineHeight = 3.8
  ) => {
    const lines = doc.splitTextToSize(
      String(text || ""),
      width
    );

    doc.text(lines, x, y, {
      lineHeightFactor: lineHeight / 4,
    });

    return y + lines.length * lineHeight;
  };

  // ============================================
  // HEADER
  // ============================================

  try {
    doc.addImage(
      Logo,
      "PNG",
      left + 2,
      21,
      51,
      15
    );
  } catch (error) {
    console.warn(
      "Logo could not be added:",
      error
    );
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

  // ============================================
  // CUSTOMER INFORMATION
  // ============================================

  let hy = 42.5;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);

  doc.text(
    formData.offerNumber || "WO-",
    left + 0.5,
    hy
  );

  hy += 3.6;

  doc.text(
    `WEN-${formData.enquiryNumber || ""}`,
    left + 0.5,
    hy
  );

  hy += 6.4;

  doc.setFontSize(8.2);

  doc.text(
    formData.brandName || "",
    left + 0.5,
    hy
  );

  doc.text(
    `Date: ${formatDate()}`,
    right - 0.5,
    hy,
    { align: "right" }
  );

  hy += 3.4;

  doc.setFont("helvetica", "normal");

  const address = formData.address || "";

  const addressLines =
    doc.splitTextToSize(address, 82);

  doc.text(
    addressLines,
    left + 0.5,
    hy,
    {
      lineHeightFactor:
        3.4 / (doc.getFontSize() / 2.83),
    }
  );

  hy += addressLines.length * 3.4;

  hy += 3.2;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.2);

  doc.text(
    `Kind Attn: ${formData.fullName || ""}`,
    116,
    hy
  );

  hy += 3.3;

  doc.text(
    "Dear Sir,",
    left + 0.5,
    hy
  );

  hy += 5.3;

  doc.text(
    "Subject:",
    left + 0.5,
    hy
  );

  const subject =
    formData.subject;

  const subjectLines =
    doc.splitTextToSize(subject, 160);

  doc.text(
    subjectLines,
    left + 18,
    hy,
    { lineHeightFactor: 1.2 }
  );

  hy += (subjectLines.length - 1) * 4.2;

  hy += 7.9;

  doc.setFontSize(8);

  doc.text(
    "In continuation to the discussion on the subject, we are pleased to offer competitive prices as under",
    left + 0.5,
    hy
  );

  const tableStartY = hy + 5.1;

  // ============================================
  // TABLE
  // ============================================

  const rows = [];

  products.forEach((product, index) => {
    const item = items.find(
      (i) =>
        String(i._id) === String(product.item)
    );

    const quantity =
      Number(product.quantity || 0);

    const unitPrice =
      Number(product.unitPrice || 0);

    const amount =
      Number(
        product.totalPrice ||
        quantity * unitPrice
      );

    const gstValue =
      amount * (gstPercent / 100);

    const make =
      item?.make ||
      item?.brand ||
      "";

    const unit =
      item?.unit ||
      (
        item?.type === "PART"
          ? "No"
          : item?.type === "ASSEMBLY"
            ? "Set"
            : "Lot"
      );

    const description =
      item?.name && item?.description
        ? `${item.name} - ${item.description}`
        : item?.description ||
          product.search ||
          "";

    rows.push([
      `${index + 1}`,
      {
        content: description,
        styles: {
          valign: "top",
        },
      },
      make,
      unit,
      quantity,
      formatMoney(unitPrice),
      formatMoney(amount),
      `${gstPercent}%`,
      formatMoney(gstValue),
    ]);
  });

  // SUBTOTAL

  rows.push([
    "",
    {
      content: "SUB TOTAL",
      styles: {
        fontStyle: "bold",
        halign: "center",
      },
    },
    "",
    "",
    "",
    "",
    {
      content: formatMoney(subtotal),
      styles: {
        fontStyle: "bold",
        halign: "right",
      },
    },
    "",
    {
      content: formatMoney(gstAmount),
      styles: {
        fontStyle: "bold",
        halign: "right",
      },
    },
  ]);

  // TOTAL

  rows.push([
    "",
    {
      content: "Total",
      styles: {
        fontStyle: "bold",
        halign: "center",
      },
    },
    "",
    "",
    "",
    "",
    "",
    "",
    {
      content: formatMoney(grandTotal),
      styles: {
        fontStyle: "bold",
        halign: "right",
      },
    },
  ]);

  autoTable(doc, {
    startY: tableStartY,

    margin: {
      left,
      right: 14,
    },

    theme: "grid",

    head: [
      [
        {
          content: "Sl.No",
          rowSpan: 2,
        },
        {
          content: "Item Description",
          rowSpan: 2,
        },
        {
          content: "Make",
          rowSpan: 2,
        },
        {
          content: "Unit",
          rowSpan: 2,
        },
        {
          content: "Total Qty",
          rowSpan: 2,
        },
        {
          content: "Supply",
          colSpan: 2,
        },
        {
          content: "GST",
          colSpan: 2,
        },
        {
          content: "Remarks",
          rowSpan: 2,
        },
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
      fontSize: 7,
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

    columnStyles: {
      0: {
        cellWidth: 10,
        halign: "center",
      },

      1: {
        cellWidth: "auto",
        halign: "left",
      },

      2: {
        cellWidth: 9,
        halign: "center",
      },

      3: {
        cellWidth: 9,
        halign: "center",
      },

      4: {
        cellWidth: 9,
        halign: "center",
      },

      5: {
        cellWidth: 14,
        halign: "right",
      },

      6: {
        cellWidth: 16,
        halign: "right",
      },

      7: {
        cellWidth: 8,
        halign: "center",
      },

      8: {
        cellWidth: 15,
        halign: "right",
      },

      9: {
        cellWidth: 13,
        halign: "center",
      },
    },

    didParseCell: (data) => {
      if (data.section !== "body") {
        return;
      }

      if (data.row.index === 0) {
        data.cell.styles.fillColor = [
          255,
          255,
          255,
        ];

        data.cell.styles.minCellHeight = 6;
      }

      if (
        data.row.index === rows.length - 2 ||
        data.row.index === rows.length - 1
      ) {
        data.cell.styles.fillColor =
          HEADER_GREY;

        data.cell.styles.fontStyle = "bold";
      }

      if ([5, 6, 8].includes(data.column.index)) {
        data.cell.styles.halign = "right";
      }
    },
  });

  // ============================================
  // BELOW TABLE
  // ============================================

  let y =
    doc.lastAutoTable.finalY + 4;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.6);
  doc.setTextColor(...BLACK);

  doc.text(
    "Note: Civil and trunch opening closing client scope.",
    left + 0.5,
    y
  );

  y += 5;

  doc.setTextColor(...RED);

  doc.text(
    "Note : Any change in quantities shall be charged at Extra",
    left + 0.5,
    y
  );

  doc.setTextColor(...BLACK);

  y += 8;

  // ============================================
  // TERMS
  // ============================================

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);

  doc.text(
    "Terms & Conditions:-",
    left + 0.5,
    y
  );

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
    doc.text(
      term,
      left + 0.5,
      y
    );

    y += 4;
  });

  // ============================================
  // CLOSING
  // ============================================

  y += 3;

  const closing =
    "We are confident that our offer is in line with your requirement. Should you require any clarification please feel free to call us.";

  y = writeWrapped(
    closing,
    left + 0.5,
    y,
    160,
    4
  );

  y += 1;

  doc.text(
    "Thanking you and assuring you the best of services at all times.",
    left + 0.5,
    y
  );

  // ============================================
  // SIGNATURE
  // ============================================

  y += 8;

  doc.text(
    "Yours Faithfully",
    left + 0.5,
    y
  );

  y += 4;

  doc.text(
    "for WATTN Engineering Pvt Ltd.,",
    left + 0.5,
    y
  );

  y += 10;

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

  // ============================================
  // FOOTER
  // ============================================

  const footerTop = y + 4;

  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.25);

  doc.line(
    left,
    footerTop,
    right,
    footerTop
  );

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
    footerTop + 8,
    { align: "center" }
  );

  doc.text(
    "Fire Suppression - Gas, Hydrant, sprinklers, Rack Panels, Weather proof Enclosures and Electrical Systems",
    pageWidth / 2,
    footerTop + 12.5,
    { align: "center" }
  );

  // ============================================
  // BORDER
  // ============================================

  const borderBottom =
    footerTop + 15.5;

  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.25);

  doc.rect(
    left,
    19,
    contentWidth,
    borderBottom - 19
  );

  if (borderBottom > pageHeight - 5) {
    console.warn(
      "Quotation content is long enough that it may run close to or past the bottom of the page."
    );
  }

  const fileName =
    `Quotation_for_WEN-${formData.enquiryNumber || "NA"}.pdf`;

  doc.save(fileName);
};