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
} from "@coreui/react";
import Papa from "papaparse";

import { api } from "../../services/api";

const StockManager = () => {
  const [items, setItems] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bulkFile, setBulkFile] = useState(null);
  const [bulkPreview, setBulkPreview] = useState([]);

  // Manual stock form
  const [form, setForm] = useState({
    item: "",
    type: "IN",
    quantity: 0,
    reason: "MANUAL",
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

      const [itemsData, txData] = await Promise.all([
        api.getItems(),
        api.getStockTransactions(),
      ]);

      setItems(itemsData);
      setTransactions(txData);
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
      await api.createStockTransaction(form);

      setForm({
        item: "",
        type: "IN",
        quantity: 0,
        reason: "MANUAL",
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
          (i) => i.invNumber === row.invNumber
        );

        return {
          invNumber: row.invNumber,
          itemName: itemObj?.name || "Unknown Item",
          type: row.type,
          quantity: Number(row.quantity),
          reason: row.reason,
          note: row.note,
        };
      });

      setBulkPreview(formatted);
    },
  });
};


const handleBulkUpload = async () => {
  try {
    if (!bulkPreview.length) return alert("No data");

    await api.bulkStockUpload(bulkPreview);

    alert("Bulk stock updated successfully ✅");

    setBulkFile(null);
    setBulkPreview([]);
    loadData();
  } catch (err) {
    console.error(err);
    alert("Bulk upload failed");
  }
};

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

      <CCard className="mb-3 shadow-sm">
        <CCardHeader>
          <strong>Bulk Stock Update (CSV Upload)</strong>
        </CCardHeader>

        <CCardBody>
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files[0];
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
                      <CTableHeaderCell>Type</CTableHeaderCell>
                      <CTableHeaderCell className="text-center">Qty</CTableHeaderCell>
                      <CTableHeaderCell>Reason</CTableHeaderCell>
                    </CTableRow>
                  </CTableHead>

                  <CTableBody>
                    {bulkPreview.map((row, idx) => (
                      <CTableRow key={idx}>
                        <CTableDataCell className="fw-semibold">
                          {row.itemName || "-"}
                        </CTableDataCell>
                        <CTableDataCell>{row.invNumber || "-"}</CTableDataCell>
                        <CTableDataCell>{row.type || "-"}</CTableDataCell>
                        <CTableDataCell className="text-center">
                          {row.quantity || 0}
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
                  onClick={handleBulkUpload}
                  className="px-4"
                >
                  Upload Bulk Stock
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
                  setForm({ ...form, item: e.target.value })
                }
              >
                <option value="">Select Item</option>
                {items.map((i) => (
                  <option key={i._id} value={i._id}>
                    {i.name} ({i.type})
                  </option>
                ))}
              </CFormSelect>
            </CCol>

            <CCol xs={6} md={2}>
              <CFormSelect
                value={form.type}
                onChange={(e) =>
                  setForm({ ...form, type: e.target.value })
                }
              >
                <option value="IN">Stock In</option>
                <option value="OUT">Stock Out</option>
              </CFormSelect>
            </CCol>

            <CCol xs={6} md={2}>
              <CFormInput
                type="number"
                placeholder="Qty"
                value={form.quantity}
                onChange={(e) =>
                  setForm({
                    ...form,
                    quantity: Number(e.target.value),
                  })
                }
              />
            </CCol>

            <CCol xs={6} md={2}>
              <CFormSelect
                value={form.reason}
                onChange={(e) =>
                  setForm({ ...form, reason: e.target.value })
                }
              >
                <option value="MANUAL">Manual</option>
                <option value="ADJUSTMENT">Adjustment</option>
              </CFormSelect>
            </CCol>

            <CCol xs={6} md={2} className="d-flex align-items-end">
              <CButton
                color="success"
                className="w-100"
                onClick={handleStockSubmit}
              >
                Add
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
                        <CBadge color="secondary">{t.reason}</CBadge>
                      </CTableDataCell>

                      <CTableDataCell>
                        {new Date(t.createdAt).toLocaleString()}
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
      </CCard>

    </CContainer>
  );
};

export default StockManager;