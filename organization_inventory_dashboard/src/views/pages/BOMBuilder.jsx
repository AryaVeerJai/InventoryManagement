import React, { useEffect, useState } from "react";
import {
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCol,
  CFormInput,
  CFormSelect,
  CFormLabel,
  CRow,
  CSpinner,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CContainer,
} from "@coreui/react";

import { api } from "../../services/api";
import { getConfig } from "../../config";
// const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const BOMBuilder = () => {
  const [items, setItems] = useState([]);
  const [parentItem, setParentItem] =
    useState("");
  const [components, setComponents] =
    useState([]);
  const [loadingBom, setLoadingBom] =
    useState(false);

  // STORE SUBASSEMBLY BOMs SEPARATELY
  const [
    subassemblyBoms,
    setSubassemblyBoms,
  ] = useState({});

  useEffect(() => {
    loadItems();
  }, []);

  // ====================================
  // LOAD ITEMS
  // ====================================
  const loadItems = async () => {
    try {
      const data = await api.getItems();
      setItems(data || []);
    } catch (err) {
      console.log(err);
    }
  };

  // ====================================
  // LOAD EXISTING BOM
  // ====================================
  const handleParentChange = async (
    value
  ) => {
    setParentItem(value);

    if (!value) {
      setComponents([]);
      return;
    }

    try {
      setLoadingBom(true);

      const parentDetails = items.find((i) => String(i._id) === String(value));
      console.log("Selected Parent Item:", parentDetails);

      const existingBom =
        await api.getBOM(value);

      if (
        existingBom &&
        existingBom.components &&
        existingBom.components.length > 0
      ) {
        const formatted =
          existingBom.components.map(
            (c) => ({
              item: String(
                c.item?._id ||
                  c.item ||
                  ""
              ),
              quantity:
                c.quantity || 1,
            })
          );

        setComponents(formatted);

        // LOAD ALL SUBASSEMBLY BOMs
        for (const comp of formatted) {
          const item = items.find(
            (i) =>
              String(i._id) ===
              String(comp.item)
          );

          if (
            item?.type ===
            "SUBASSEMBLY"
          ) {
            await loadSubassemblyBom(
              comp.item
            );
          }
        }
      } else {
        setComponents([]);
      }
    } catch (err) {
      console.log(err);
      setComponents([]);
    } finally {
      setLoadingBom(false);
    }
  };

  // ====================================
  // LOAD SUBASSEMBLY BOM
  // ====================================
  const loadSubassemblyBom = async (
    subassemblyId
  ) => {
    try {
      const bom = await api.getBOM(
        subassemblyId
      );

      setSubassemblyBoms((prev) => ({
        ...prev,
        [subassemblyId]:
          bom?.components || [],
      }));
    } catch (err) {
      console.log(err);
    }
  };

  // ====================================
  // ADD ROW
  // ====================================
  const addRow = () => {
    setComponents([
      ...components,
      {
        item: "",
        quantity: 1,
      },
    ]);
  };

  // ====================================
  // UPDATE ROW
  // ====================================
  const updateRow = (
    index,
    key,
    value
  ) => {
    const updated = [...components];

    updated[index] = {
      ...updated[index],
      [key]: value,
    };

    setComponents(updated);
  };

  // ====================================
  // REMOVE ROW
  // ====================================
  const removeRow = (index) => {
    setComponents(
      components.filter(
        (_, i) => i !== index
      )
    );
  };

  // ====================================
  // SAVE
  // ====================================
  const handleSave = async () => {
    if (!parentItem) {
      alert("Select Parent Item");
      return;
    }

    try {
      await api.saveBOM({
        parentItem,
        components,
      });

      alert("BOM Saved");
    } catch (err) {
      console.log(err);
      alert("Failed To Save BOM");
    }
  };

  // ====================================
  // GET ITEM
  // ====================================
  const getItem = (id) => {
    return items.find(
      (i) =>
        String(i._id) === String(id)
    );
  };

  // ====================================
  // GET SUBASSEMBLY PARTS
  // ====================================
  const getSubassemblyParts = (
    itemId
  ) => {
    return (
      subassemblyBoms[itemId]?.filter(
        (c) => {
          const item = getItem(
            c.item?._id || c.item
          );

          return (
            item?.type === "PART"
          );
        }
      ) || []
    );
  };

  console.log("Selected Parent Item:", parentItem);

  const selectedItem = items.find(
    (i) => String(i._id) === String(parentItem)
  );

  return (
    // <CContainer fluid>
      <CCard className="shadow-sm border-0 mt-3">
        <CCardBody className="p-2 p-md-3">

          {/* 🔥 HEADER */}
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3 gap-2">
            <h5 className="mb-0">🏗️ BOM Builder</h5>

            <CBadge color="info">
              Components: {components.length}
            </CBadge>
          </div>

          {/* 📦 PARENT */}
        <CRow className="mb-3 g-3">

          <CCol xs={12}>
            <CCard className="border-0 shadow-sm">

              <CCardBody className="p-3">

                {/* 🔽 SELECT */}
                <div className="mb-3">
                  <CFormLabel className="fw-semibold">
                    Parent Item
                  </CFormLabel>

                  <CFormSelect
                    value={parentItem}
                    onChange={(e) => handleParentChange(e.target.value)}
                  >
                    <option value="">
                      Select Subassembly or Assembly
                    </option>

                    {items
                      .filter(
                        (i) =>
                          i.type === "SUBASSEMBLY" ||
                          i.type === "ASSEMBLY"
                      )
                      .map((i) => (
                        <option key={i._id} value={String(i._id)}>
                          {i.name} ({i.type})
                        </option>
                      ))}
                  </CFormSelect>
                </div>

                {/* 📦 INFO + IMAGE */}
                <div className="border rounded p-3 bg-light">

                  {selectedItem ? (
                    <div className="d-flex flex-column flex-md-row align-items-center gap-3">

                      {/* 🖼️ IMAGE */}
                      <div
                        className="d-flex justify-content-center align-items-center"
                        style={{ minWidth: "120px" }}
                      >
                        <img
                          src={`${getConfig().API_URL}${selectedItem.image}`}
                          alt="Parent Item"
                          style={{
                            maxHeight: "100px",
                            objectFit: "contain",
                          }}
                        />
                      </div>

                      {/* 📄 DETAILS */}
                      <div className="flex-grow-1 text-center text-md-start">

                        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-2">

                          <h6 className="mb-1 mb-md-0">
                            {selectedItem.name}
                          </h6>

                          <CBadge
                            color={
                              selectedItem.type === "PART"
                                ? "primary"
                                : selectedItem.type === "SUBASSEMBLY"
                                ? "warning"
                                : "success"
                            }
                          >
                            {selectedItem.type}
                          </CBadge>

                        </div>

                        <div className="small text-muted">
                          <div>ID: {selectedItem._id}</div>
                          <div>Part No: {selectedItem.invNumber}</div>
                        </div>

                      </div>

                    </div>
                  ) : (
                    <div className="text-center text-muted small py-3">
                      No item selected
                    </div>
                  )}

                </div>

              </CCardBody>
            </CCard>
          </CCol>

        </CRow>

          {/* ⏳ LOADING */}
          {loadingBom && (
            <div className="mb-3 d-flex align-items-center">
              <CSpinner size="sm" />
              <span className="ms-2">Loading BOM...</span>
            </div>
          )}

          {/* 📋 TABLE (Desktop Only) */}
          <div className="d-none d-md-block">
            <div style={{ overflowX: "auto" }}>
              <CTable bordered hover responsive align="middle">
                <CTableHead color="light">
                  <CTableRow>
                    <CTableHeaderCell>#</CTableHeaderCell>
                    <CTableHeaderCell>Component</CTableHeaderCell>
                    <CTableHeaderCell>Type</CTableHeaderCell>
                    <CTableHeaderCell>Qty</CTableHeaderCell>
                    <CTableHeaderCell>Action</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>

                <CTableBody>
                  {components.map((comp, index) => {
                    const selectedItem = getItem(comp.item);

                    return (
                      <React.Fragment key={index}>
                        <CTableRow>
                          <CTableDataCell>{index + 1}</CTableDataCell>

                          <CTableDataCell>
                            <CFormSelect
                              value={String(comp.item || "")}
                              onChange={async (e) => {
                                const value = e.target.value;
                                updateRow(index, "item", value);

                                const selected = getItem(value);
                                if (selected?.type === "SUBASSEMBLY") {
                                  await loadSubassemblyBom(value);
                                }
                              }}
                            >
                              <option value="">Select Item</option>
                              {items.map((i) => (
                                <option key={i._id} value={String(i._id)}>
                                  {i.name} ({i.type})
                                </option>
                              ))}
                            </CFormSelect>
                          </CTableDataCell>

                          <CTableDataCell>
                            {selectedItem && (
                              <CBadge
                                color={
                                  selectedItem.type === "PART"
                                    ? "primary"
                                    : selectedItem.type === "SUBASSEMBLY"
                                    ? "warning"
                                    : "success"
                                }
                              >
                                {selectedItem.type}
                              </CBadge>
                            )}
                          </CTableDataCell>

                          <CTableDataCell>
                            <CFormInput
                              type="number"
                              min={1}
                              value={comp.quantity}
                              onChange={(e) =>
                                updateRow(index, "quantity", Number(e.target.value))
                              }
                            />
                          </CTableDataCell>

                          <CTableDataCell>
                            <CButton
                              color="danger"
                              size="sm"
                              onClick={() => removeRow(index)}
                            >
                              Remove
                            </CButton>
                          </CTableDataCell>
                        </CTableRow>

                        {/* SUBASSEMBLY */}
                        {selectedItem?.type === "SUBASSEMBLY" && (
                          <CTableRow>
                            <CTableDataCell colSpan={5}>
                              <div className="p-2 bg-light rounded">
                                <strong>Parts under {selectedItem.name}</strong>

                                <div style={{ overflowX: "auto" }}>
                                  <CTable small bordered className="mt-2 mb-0">
                                    <CTableHead>
                                      <CTableRow>
                                        <CTableHeaderCell>Part</CTableHeaderCell>
                                        <CTableHeaderCell>Qty</CTableHeaderCell>
                                      </CTableRow>
                                    </CTableHead>

                                    <CTableBody>
                                      {getSubassemblyParts(comp.item).length === 0 ? (
                                        <CTableRow>
                                          <CTableDataCell colSpan={2} className="text-center">
                                            No Parts Found
                                          </CTableDataCell>
                                        </CTableRow>
                                      ) : (
                                        getSubassemblyParts(comp.item).map((p, idx) => {
                                          const part = getItem(p.item?._id || p.item);
                                          return (
                                            <CTableRow key={idx}>
                                              <CTableDataCell>{part?.name}</CTableDataCell>
                                              <CTableDataCell>{p.quantity}</CTableDataCell>
                                            </CTableRow>
                                          );
                                        })
                                      )}
                                    </CTableBody>
                                  </CTable>
                                </div>
                              </div>
                            </CTableDataCell>
                          </CTableRow>
                        )}
                      </React.Fragment>
                    );
                  })}
                </CTableBody>
              </CTable>
            </div>
          </div>

          {/* 📱 MOBILE VIEW (Cards) */}
          <div className="d-md-none">
            {components.map((comp, index) => {
              const selectedItem = getItem(comp.item);
              const parts = getSubassemblyParts(comp.item);

              return (
                <CCard key={index} className="mb-2 shadow-sm">
                  <CCardBody className="p-2">

                    {/* HEADER */}
                    <div className="d-flex justify-content-between mb-2">
                      <strong>#{index + 1}</strong>
                      {selectedItem && (
                        <CBadge
                          color={
                            selectedItem.type === "PART"
                              ? "primary"
                              : selectedItem.type === "SUBASSEMBLY"
                              ? "warning"
                              : "success"
                          }
                        >
                          {selectedItem.type}
                        </CBadge>
                      )}
                    </div>

                    {/* ITEM SELECT */}
                    <CFormSelect
                      className="mb-2"
                      value={String(comp.item || "")}
                      onChange={async (e) => {
                        const value = e.target.value;
                        updateRow(index, "item", value);

                        const selected = getItem(value);
                        if (selected?.type === "SUBASSEMBLY") {
                          await loadSubassemblyBom(value); // 🔥 IMPORTANT
                        }
                      }}
                    >
                      <option value="">Select Item</option>
                      {items.map((i) => (
                        <option key={i._id} value={String(i._id)}>
                          {i.name} ({i.type})
                        </option>
                      ))}
                    </CFormSelect>

                    {/* QTY */}
                    <CFormInput
                      type="number"
                      className="mb-2"
                      value={comp.quantity}
                      onChange={(e) =>
                        updateRow(index, "quantity", Number(e.target.value))
                      }
                    />

                    {/* 🔽 SUBASSEMBLY PARTS */}
                    {selectedItem?.type === "SUBASSEMBLY" && (
                      <div className="mt-2 p-2 bg-light rounded">

                        <strong className="small">
                          Parts under {selectedItem.name}
                        </strong>

                        {parts.length === 0 ? (
                          <div className="text-center text-muted small mt-2">
                            No Parts Found
                          </div>
                        ) : (
                          <div className="mt-2">
                            {parts.map((p, idx) => {
                              const part = getItem(p.item?._id || p.item);

                              return (
                                <div
                                  key={idx}
                                  className="d-flex justify-content-between small border-bottom py-1"
                                >
                                  <span>{part?.name}</span>
                                  <span>{p.quantity}</span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}

                    {/* REMOVE */}
                    <CButton
                      color="danger"
                      size="sm"
                      className="w-100 mt-2"
                      onClick={() => removeRow(index)}
                    >
                      Remove
                    </CButton>

                  </CCardBody>
                </CCard>
              );
            })}
          </div>

          {/* ⚡ ACTIONS */}
          <div className="mt-3 d-flex flex-column flex-md-row gap-2">
            <CButton
              color="primary"
              variant="outline"
              className="w-100"
              onClick={addRow}
            >
              + Add Component
            </CButton>

            <CButton
              color="success"
              className="w-100"
              onClick={handleSave}
            >
              Save BOM
            </CButton>
          </div>

        </CCardBody>
      </CCard>
    // </CContainer>
  );
};

export default BOMBuilder;