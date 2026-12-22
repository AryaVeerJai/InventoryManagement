import React, { useEffect, useState } from "react";
import {
  CContainer,
  CRow,
  CCol,
  CCard,
  CCardBody,
  CCardHeader,
  CFormInput,
  CFormSelect,
  CButton,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CSpinner,
  CBadge,
  CInputGroup,
  CInputGroupText,
} from "@coreui/react";
import Papa from "papaparse";
import { useNavigate } from "react-router-dom";

import { api } from "../../services/api";

const StockManager = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bulkFile, setBulkFile] = useState(null);
  const [bulkPreview, setBulkPreview] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [uploading, setUploading] = useState(false);


  const [form, setForm] = useState({
  item: "",
  type: "IN",
  quantity: 0,
  reason: "MANUAL",

  vendor: "",

  unitPrice: 0,

  transactionDate: new Date()
    .toISOString()
    .split("T")[0],

  note: "",
});

  // Production form
  const [production, setProduction] = useState({
    itemId: "",
    quantity: 1,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);


      const [itemsData, txData, vendorData] =
        await Promise.all([
          api.getItems(),
          api.getStockTransactions(),
          api.getVendors(),
        ]);

      setItems(itemsData);
      setTransactions(txData);
      setVendors(vendorData.data);
      // console.log("Vendors:", vendorData.data);
    } catch (err) {
      console.error(err);
      alert("Error loading data");
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // Manual Stock Entry
  // =========================
  const handleStockSubmit = async (e) => {
  e.preventDefault();

  if (!form.item || form.quantity <= 0) {
    alert("Please enter valid data");
    return;
  }

  try {
    await api.createStockTransaction({
      item: form.item,
      type: form.type,
      quantity: Number(form.quantity),
      reason: form.reason,

      vendor: form.vendor,

      unitPrice:
        form.type === "IN"
          ? Number(form.unitPrice)
          : 0,

      transactionDate:
        form.transactionDate,

      note: form.note,
    });

    setForm({
      item: "",
      type: "IN",
      quantity: 0,
      reason: "MANUAL",

      vendor: "",
      vendorName: "",

      unitPrice: 0,

      transactionDate: new Date()
        .toISOString()
        .split("T")[0],

      note: "",
    });

    loadData();

  } catch (err) {
    console.error(err);
    alert("Error creating stock transaction");
  }
};



  // =========================
  // Production (BOM)
  // =========================
  const handleProduction = async () => {
    if (!production.itemId || production.quantity <= 0) {
      alert("Select assembly and quantity");
      return;
    }

    try {
      await api.produceItem({
        itemId: production.itemId,
        quantity: production.quantity,
      });

      alert("Production completed ✅");

      setProduction({
        itemId: "",
        quantity: 1,
      });

      loadData();
    } catch (err) {
      console.error(err);
      alert(err.message || "Production failed");
    }
  };


const parseCSV = (file) => {
  Papa.parse(file, {
    header: true,
    skipEmptyLines: true,
    complete: (results) => {

      const formatted = results.data.map((row) => {

        const itemObj = items.find(
          (i) =>
            i.invNumber?.trim() ===
            row.invNumber?.trim()
        );

        const vendorObj = vendors.find(
          (v) =>
            v.vendorCompanyName?.trim() ===
            itemObj?.vendorName
            // v.vendorCode?.trim() ===
            // row.vendor?.trim()
        );

        const quantity = Number(
          row.quantity
        );

        return {
          invNumber: row.invNumber?.trim(),

          vendor: itemObj?.vendorName ||
            "Unknown Item",
          // vendor: row.vendor?.trim(),

          itemName:
            itemObj?.name ||
            "Unknown Item",

          type:
            row.type?.trim() || "IN",

          quantity,

          reason:
            row.reason?.trim() ||
            "MANUAL",

          note:
            row.note?.trim() || "",

          unitPrice: Number(
            row.unitPrice || 0
          ),

          date:
            row.date ||
            new Date()
              .toISOString()
              .split("T")[0],

          // Validation flags
          itemValid: !!itemObj,

          vendorValid:
            !!vendorObj,

          quantityValid:
            !isNaN(quantity) &&
            quantity > 0,

          rowValid:
            !!itemObj &&
            !!vendorObj &&
            !isNaN(quantity) &&
            quantity > 0,
        };
      });

      setBulkPreview(formatted);
    },
  });
};

// console.log("Bulk Preview:", bulkPreview);

const handleBulkUpload = async () => {
  try {
    setUploading(true);
    if (!bulkPreview.length) {
      return alert("No data");
    }

    const invalidRows =
      bulkPreview.filter(
        (row) => !row.rowValid
      );

    if (invalidRows.length) {
      return alert(
        `${invalidRows.length} invalid rows found. Please fix them before upload.`
      );
    }

    await api.bulkStockUpload(
      bulkPreview
    );

    alert(
      "Bulk stock updated successfully ✅"
    );

    setBulkFile(null);
    setBulkPreview([]);

    loadData();

  } catch (err) {
    console.error(err);

    alert(
      err.response?.data?.message ||
      "Bulk upload failed"
    );
  } finally {
    setUploading(false);
  }
};

  const createCSVTemplate = (fieldsData, sampleRow = null) => {
    if (!Array.isArray(fieldsData) || fieldsData.length === 0) {
      throw new Error("No CSV fields provided.");
    }

    // Escape CSV values
    const escapeCSVValue = (value) => {
      if (value === null || value === undefined) {
        return "";
      }

      const stringValue = String(value);

      // Wrap values containing comma, quote, or newline in quotes
      if (/[",\n\r]/.test(stringValue)) {
        return `"${stringValue.replace(/"/g, '""')}"`;
      }

      return stringValue;
    };

    // Create header row
    const headerRow = fieldsData
      .map(escapeCSVValue)
      .join(",");

    // If sample data is provided, add it as a second row
    if (sampleRow) {
      const sampleValues = fieldsData.map((field) =>
        escapeCSVValue(sampleRow[field])
      );

      return `${headerRow}\n${sampleValues.join(",")}`;
    }

    return headerRow;
  };


  // Helper function to download CSV
  const downloadCSV = (content, filename) => {
    if (!content) {
      throw new Error("CSV content is empty.");
    }

    const BOM = "\uFEFF";

    const blob = new Blob(
      [BOM + content],
      {
        type: "text/csv;charset=utf-8;"
      }
    );

    const url = URL.createObjectURL(blob);

    try {
      const link = document.createElement("a");

      link.href = url;
      link.download = filename;
      link.style.display = "none";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      URL.revokeObjectURL(url);
    }
  };


  // Download Stock CSV Template
  const handleDownloadTemplate = () => {
    try {
      const fieldsData = [
        "invNumber",
        "type",
        "quantity",
        "unitPrice",
        "date",
        "reason",
        "note"
      ];

      const csvContent = createCSVTemplate(fieldsData);

      downloadCSV(
        csvContent,
        "stock_template.csv"
      );
    } catch (err) {
      console.error("Error downloading CSV template:", err);

      alert(
        `Error downloading CSV template: ${err?.message || "Unknown error"
        }`
      );
    }
  };

// console.log(items);

  // console.log("Transactions:", transactions);

  if (loading) {
    return (
      <div className="d-flex justify-content-center mt-5">
        <CSpinner />
      </div>
    );
  }

  return (
    <CContainer fluid className="px-2 px-md-3">

      {/* 🔥 Top Actions */}
      <div className="mb-3 d-flex flex-column flex-md-row justify-content-between gap-2">
        <div className="d-flex gap-2">
          <CButton color="success" onClick={() => navigate("/inventory-batches")}>
            Inventory Batches
          </CButton>
          <CButton color="success" onClick={() => navigate("/stock-summary")}>
            Stock Summary
          </CButton>
        </div>
      </div>

      <CCard className="mb-3 shadow-sm">
        <CCardHeader>
          <strong>Bulk Stock Update (CSV Upload)</strong>
          <CButton
            // color="success"
            // disabled={uploading}
            onClick={handleDownloadTemplate}
            className="px-4"
          >
            Download Bulk CSV Template
          </CButton>
        </CCardHeader>

        <CCardBody>
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files[0];
              if (!file) return;
              setBulkFile(file);
              parseCSV(file);
            }}
            style={{
              border: "2px dashed #ccc",
              padding: "30px",
              textAlign: "center",
              borderRadius: "10px",
              cursor: "pointer",
              overflow: "hidden",
            }}
          >
            <p>📁 Drag & Drop CSV here</p>

            <input
              style={{border: "1px solid #ccc", borderRadius: "4px", padding: "2px", cursor: "pointer"}}
              type="file"
              accept=".csv"
              onChange={(e) => {
                const file = e.target.files[0];
                if (!file) return;
                setBulkFile(file);
                parseCSV(file);
              }}
            />
          </div>

          {bulkPreview.length > 0 && (
            <>
              <div className="table-responsive mt-3">
                <CTable bordered hover small className="align-middle text-nowrap">
                  <CTableHead color="light">
                    <CTableRow>
                      <CTableHeaderCell>Item Name</CTableHeaderCell>
                      <CTableHeaderCell>Inv Number</CTableHeaderCell>
                      <CTableHeaderCell>Vendor</CTableHeaderCell>
                      <CTableHeaderCell>Type</CTableHeaderCell>
                      <CTableHeaderCell className="text-center">Qty</CTableHeaderCell>
                      <CTableHeaderCell className="text-center">Unit Price</CTableHeaderCell>
                      <CTableHeaderCell>Date</CTableHeaderCell>
                      <CTableHeaderCell>Reason</CTableHeaderCell>
                    </CTableRow>
                  </CTableHead>

                  <CTableBody>
                    {bulkPreview.map((row, idx) => (
                      <CTableRow key={idx}
                        color={
                          !row.rowValid
                            ? "danger"
                            : undefined
                        }
                      >
                        <CTableDataCell className="fw-semibold">
                          {row.itemName || "-"}
                        </CTableDataCell>
                        <CTableDataCell>{row.invNumber || "-"}</CTableDataCell>
                        <CTableDataCell>{row.vendor || "-"}</CTableDataCell>
                        <CTableDataCell>{row.type || "-"}</CTableDataCell>
                        <CTableDataCell className="text-center">
                          {row.quantity || 0}
                        </CTableDataCell>
                        <CTableDataCell className="text-truncate" style={{ maxWidth: "200px" }}>
                          {row.unitPrice || "-"}
                        </CTableDataCell>
                        <CTableDataCell className="text-truncate" style={{ maxWidth: "200px" }}>
                          {row.date || "-"}
                        </CTableDataCell>
                        <CTableDataCell className="text-truncate" style={{ maxWidth: "200px" }}>
                          {row.reason || "-"}
                        </CTableDataCell>
                      </CTableRow>
                    ))}
                  </CTableBody>
                </CTable>
              </div>

              {/* Button Section */}
              <div className="d-flex justify-content-end mt-3">
                <CButton
                  color="success"
                  disabled={uploading}
                  onClick={handleBulkUpload}
                  className="px-4"
                >
                  {uploading
                    ? "Uploading..."
                    : "Upload Bulk Stock"}
                </CButton>
              </div>
            </>
          )}
        </CCardBody>
      </CCard>

      {/* =========================
          📦 MANUAL STOCK ENTRY
      ========================= */}
      <CCard className="mb-3 shadow-sm">
        <CCardHeader>
          <strong>Manual Stock Entry</strong>
        </CCardHeader>

        <CCardBody className="p-2 p-md-3">
          <CRow className="g-2">

            <CCol xs={12} md={4}>
              <CFormSelect
                value={form.item}
                onChange={(e) =>
                {
                  const selectedItemId = e.target.value;
                  const selectedItem = items.find(i => i._id === selectedItemId);
                  setForm({
                    ...form,
                    item: e.target.value,
                    vendor: selectedItem?.vendor?._id || selectedItem?.vendor || "",
                  })
                }
                }
              >
                <option value="">
                  Select Item
                </option>

                {items.map((i) => (
                  <option
                    key={i._id}
                    value={i._id}
                  >
                    {i.name} ({i.type})
                  </option>
                ))}
              </CFormSelect>
            </CCol>

                  {/* Vendor Name - Auto-filled and Read-only */}
            <CCol xs={12} md={4}>
              <CFormInput
                type="text"
                value={
                  form.item 
                    ? items.find(i => i._id === form.item)?.vendorName 
                      || items.find(i => i._id === form.item)?.vendor?.vendorCompanyName
                      || "No vendor assigned"
                    : "Select an item first"
                }
                placeholder="Vendor Name"
                disabled
                style={{ backgroundColor: '#f5f5f5' }}
              />
            </CCol>

            <CCol xs={6} md={2}>
              <CFormSelect
                value={form.type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    type: e.target.value,
                  })
                }
              >
                <option value="IN">
                  Stock In
                </option>

                <option value="OUT">
                  Stock Out
                </option>
              </CFormSelect>
            </CCol>

            <CCol xs={6} md={2}>
              <CInputGroup>
                <CInputGroupText>Quantity</CInputGroupText>
                <CFormInput
                  type="number"
                  placeholder="Qty"
                  value={form.quantity}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      quantity: Number(
                        e.target.value
                      ),
                    })
                  }
                />
              </CInputGroup>
            </CCol>

            <CCol xs={6} md={2}>
              <CInputGroup>
                <CInputGroupText>Unit Price</CInputGroupText>
                <CFormInput
                  type="number"
                  placeholder="Unit Price"
                  value={form.unitPrice}
                  disabled={
                    form.type === "OUT"
                  }
                  onChange={(e) =>
                    setForm({
                      ...form,
                      unitPrice: Number(
                        e.target.value
                      ),
                    })
                  }
                />
              </CInputGroup>
            </CCol>

            <CCol xs={6} md={2}>
              <CFormInput
                type="date"
                value={
                  form.transactionDate
                }
                onChange={(e) =>
                  setForm({
                    ...form,
                    transactionDate:
                      e.target.value,
                  })
                }
              />
            </CCol>

            <CCol xs={12} md={2}>
              <CFormSelect
                value={form.reason}
                onChange={(e) =>
                  setForm({
                    ...form,
                    reason: e.target.value,
                  })
                }
              >
                <option value="MANUAL">
                  Manual
                </option>

                <option value="ADJUSTMENT">
                  Adjustment
                </option>

                <option value="PURCHASE">
                  Purchase
                </option>
              </CFormSelect>
            </CCol>

            <CCol xs={12} md={6}>
              <CFormInput
                placeholder="Note"
                value={form.note}
                onChange={(e) =>
                  setForm({
                    ...form,
                    note: e.target.value,
                  })
                }
              />
            </CCol>

            <CCol xs={12}>
              <CButton
                color="success"
                className="w-100"
                onClick={
                  handleStockSubmit
                }
              >
                Save Transaction
              </CButton>
            </CCol>

          </CRow>
        </CCardBody>
      </CCard>

      {/* =========================
          ⚙️ PRODUCTION (BOM)
      ========================= */}
      <CCard className="mb-3 shadow-sm">
        <CCardHeader>
          <strong>Produce Item (Auto BOM Consumption)</strong>
        </CCardHeader>

        <CCardBody className="p-2 p-md-3">
          <CRow className="g-2">

            <CCol xs={12} md={5}>
              <CFormSelect
                value={production.itemId}
                onChange={(e) =>
                  setProduction({
                    ...production,
                    itemId: e.target.value,
                  })
                }
              >
                <option value="">Select Item</option>
                {items
                  .filter(
                    (i) =>
                      i.type === "ASSEMBLY" ||
                      i.type === "SUBASSEMBLY"
                  )
                  .map((i) => (
                    <option key={i._id} value={i._id}>
                      {i.name}
                    </option>
                  ))}
              </CFormSelect>
            </CCol>

            <CCol xs={6} md={3}>
              <CFormInput
                type="number"
                placeholder="Qty"
                value={production.quantity}
                onChange={(e) =>
                  setProduction({
                    ...production,
                    quantity: Number(e.target.value),
                  })
                }
              />
            </CCol>

            <CCol xs={6} md={4} className="d-flex align-items-end">
              <CButton
                color="primary"
                className="w-100"
                onClick={handleProduction}
              >
                Produce
              </CButton>
            </CCol>

          </CRow>
        </CCardBody>
      </CCard>

      {/* =========================
          📊 TRANSACTIONS
        ========================= */}
        <CCard className="shadow-sm">
          <CCardHeader>
            <strong>Stock Transactions</strong>
          </CCardHeader>

          <CCardBody className="p-2 p-md-3">
            {transactions.length === 0 ? (
              // Show message when no transactions
              <div className="text-center py-4">
                <p className="text-muted mb-0">No stock transactions found.</p>
                <p className="text-muted small">Add stock items using the forms above.</p>
              </div>
            ) : (
              <>
                {/* 📋 TABLE (Desktop) */}
                <div className="d-none d-md-block">
                  <div style={{ overflowX: "auto" }}>
                    <CTable bordered hover responsive>
                      <CTableHead>
                        <CTableRow>
                          <CTableHeaderCell>Item</CTableHeaderCell>
                          <CTableHeaderCell>Type</CTableHeaderCell>
                          <CTableHeaderCell>Qty</CTableHeaderCell>
                          <CTableHeaderCell>Reason</CTableHeaderCell>
                          <CTableHeaderCell>Unit Price</CTableHeaderCell>
                          <CTableHeaderCell>Total</CTableHeaderCell>
                          <CTableHeaderCell>Vendor</CTableHeaderCell>
                          <CTableHeaderCell>Date</CTableHeaderCell>
                        </CTableRow>
                      </CTableHead>

                      <CTableBody>
                        {transactions.map((t) => (
                          <CTableRow key={t._id}>
                            <CTableDataCell>{t.item?.name || "-"}</CTableDataCell>
                            <CTableDataCell>
                              <CBadge color={t.type === "IN" ? "success" : "danger"}>
                                {t.type}
                              </CBadge>
                            </CTableDataCell>
                            <CTableDataCell>{t.quantity}</CTableDataCell>
                            <CTableDataCell>
                              <CBadge color="secondary">
                                {t.reason}
                              </CBadge>
                            </CTableDataCell>
                            <CTableDataCell>
                              ₹{t.unitPrice || 0}
                            </CTableDataCell>
                            <CTableDataCell>
                              ₹{t.totalAmount || 0}
                            </CTableDataCell>
                            <CTableDataCell>
                              {t.vendor
                                ? `${t.vendor.formattedUVN} - ${t.vendor.vendorCompanyName}`
                                : "-"}
                            </CTableDataCell>
                            <CTableDataCell>
                              {new Date(
                                t.transactionDate ||
                                t.createdAt
                              ).toLocaleDateString()}
                            </CTableDataCell>
                          </CTableRow>
                        ))}
                      </CTableBody>
                    </CTable>
                  </div>
                </div>

                {/* 📱 MOBILE VIEW */}
                <div className="d-md-none">
                  {transactions.map((t) => (
                    <CCard key={t._id} className="mb-2 shadow-sm">
                      <CCardBody className="p-2">
                        <div className="d-flex justify-content-between mb-1">
                          <strong>{t.item?.name || "-"}</strong>
                          <CBadge color={t.type === "IN" ? "success" : "danger"}>
                            {t.type}
                          </CBadge>
                        </div>
                        <div className="small text-muted mb-1">
                          Qty: {t.quantity}
                        </div>
                        <div className="small">
                          Unit Price:
                          ₹{t.unitPrice || 0}
                        </div>
                        <div className="small">
                          Total:
                          ₹{t.totalAmount || 0}
                        </div>
                        <div className="small">
                          Vendor:
                          {t.vendor
                            ? ` ${t.vendor.formattedUVN} - ${t.vendor.vendorCompanyName}`
                            : " -"}
                        </div>
                        <div className="small mb-1">
                          <CBadge color="secondary">{t.reason}</CBadge>
                        </div>
                        <div className="small text-muted">
                          {new Date(t.createdAt).toLocaleString()}
                        </div>
                      </CCardBody>
                    </CCard>
                  ))}
                </div>
              </>
            )}
          </CCardBody>
        </CCard>

      {/* =========================
          📊 TRANSACTIONS
      ========================= */}
      {/* <CCard className="shadow-sm">
        <CCardHeader>
          <strong>Stock Transactions</strong>
        </CCardHeader>

        <CCardBody className="p-2 p-md-3">

          📋 TABLE (Desktop)
          <div className="d-none d-md-block">
            <div style={{ overflowX: "auto" }}>
              <CTable bordered hover responsive>
                <CTableHead>
                  <CTableRow>
                    <CTableHeaderCell>Item</CTableHeaderCell>
                    <CTableHeaderCell>Type</CTableHeaderCell>
                    <CTableHeaderCell>Qty</CTableHeaderCell>
                    <CTableHeaderCell>
                      Reason
                    </CTableHeaderCell>

                    <CTableHeaderCell>
                      Unit Price
                    </CTableHeaderCell>

                    <CTableHeaderCell>
                      Total
                    </CTableHeaderCell>

                    <CTableHeaderCell>
                      Vendor
                    </CTableHeaderCell>

                    <CTableHeaderCell>
                      Date
                    </CTableHeaderCell>
                  </CTableRow>
                </CTableHead>

                <CTableBody>
                  {transactions.map((t) => (
                    <CTableRow key={t._id}>
                      <CTableDataCell>{t.item?.name || "-"}</CTableDataCell>

                      <CTableDataCell>
                        <CBadge color={t.type === "IN" ? "success" : "danger"}>
                          {t.type}
                        </CBadge>
                      </CTableDataCell>

                      <CTableDataCell>{t.quantity}</CTableDataCell>

                      <CTableDataCell>
                        <CBadge color="secondary">
                          {t.reason}
                        </CBadge>
                      </CTableDataCell>

                      <CTableDataCell>
                        ₹{t.unitPrice || 0}
                      </CTableDataCell>

                      <CTableDataCell>
                        ₹{t.totalAmount || 0}
                      </CTableDataCell>

                      <CTableDataCell>
                        {t.vendor
                          ? `${t.vendor.formattedUVN} - ${t.vendor.vendorCompanyName}`
                          : "-"}
                      </CTableDataCell>

                      <CTableDataCell>
                        {new Date(
                          t.transactionDate ||
                          t.createdAt
                        ).toLocaleDateString()}
                      </CTableDataCell>
                    </CTableRow>
                  ))}
                </CTableBody>
              </CTable>
            </div>
          </div>

          📱 MOBILE VIEW
          <div className="d-md-none">
            {transactions.map((t) => (
              <CCard key={t._id} className="mb-2 shadow-sm">
                <CCardBody className="p-2">

                  <div className="d-flex justify-content-between mb-1">
                    <strong>{t.item?.name || "-"}</strong>
                    <CBadge color={t.type === "IN" ? "success" : "danger"}>
                      {t.type}
                    </CBadge>
                  </div>

                  <div className="small text-muted mb-1">
                    Qty: {t.quantity}
                  </div>
                  <div className="small">
                    Unit Price:
                    ₹{t.unitPrice || 0}
                  </div>

                  <div className="small">
                    Total:
                    ₹{t.totalAmount || 0}
                  </div>

                  <div className="small">
                    Vendor:
                    {t.vendor
                      ? ` ${t.vendor.formattedUVN} - ${t.vendor.vendorCompanyName}`
                      : " -"}
                  </div>

                  <div className="small mb-1">
                    <CBadge color="secondary">{t.reason}</CBadge>
                  </div>

                  <div className="small text-muted">
                    {new Date(t.createdAt).toLocaleString()}
                  </div>

                </CCardBody>
              </CCard>
            ))}
          </div>

        </CCardBody>
      </CCard> */}

      

    </CContainer>
  );
};

export default StockManager;