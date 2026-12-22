import React, { useEffect, useMemo, useState } from "react";
import {
  CContainer,
  CCard,
  CCardHeader,
  CCardBody,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CFormInput,
  CFormSelect,
  CBadge,
  CSpinner,
  CRow,
  CCol,
  CInputGroup,
  CInputGroupText,
} from "@coreui/react";

import { api } from "../../services/api";
import { getConfig } from "../../config";

const InventoryBatches = () => {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [vendorFilter, setVendorFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      const data =
        await api.getStockLots();

      setBatches(data);
    } catch (err) {
      console.error(err);
      alert("Failed to load inventory batches");
    } finally {
      setLoading(false);
    }
  };

  const vendors = useMemo(() => {
    const unique = [];

    batches.forEach((b) => {
      if (
        b.vendor &&
        !unique.find(
          (v) => v._id === b.vendor._id
        )
      ) {
        unique.push(b.vendor);
      }
    });

    return unique;
  }, [batches]);

  const filteredData = useMemo(() => {
    let data = [...batches];

    if (search) {
      data = data.filter(
        (b) =>
          b.item?.name
            ?.toLowerCase()
            .includes(
              search.toLowerCase()
            ) ||
          b.vendor?.name
            ?.toLowerCase()
            .includes(
              search.toLowerCase()
            )
      );
    }

    if (vendorFilter !== "ALL") {
      data = data.filter(
        (b) =>
          b.vendor?._id ===
          vendorFilter
      );
    }

    if (statusFilter === "OPEN") {
      data = data.filter(
        (b) => b.remainingQty > 0
      );
    }

    if (statusFilter === "CLOSED") {
      data = data.filter(
        (b) => b.remainingQty <= 0
      );
    }

    return data;
  }, [
    batches,
    search,
    vendorFilter,
    statusFilter,
  ]);

  const totalStockValue =
    filteredData.reduce(
      (sum, batch) =>
        sum +
        batch.remainingQty *
          batch.unitPrice,
      0
    );

  if (loading) {
    return (
      <div className="text-center py-5">
        <CSpinner />
      </div>
    );
  }

  return (
    <CContainer fluid>

      <CCard className="shadow-sm">

        <CCardHeader>
          <div className="d-flex justify-content-between align-items-center">
            <strong>
              Inventory Batches (FIFO)
            </strong>

            <CBadge color="info">
              Total Value ₹
              {totalStockValue.toLocaleString()}
            </CBadge>
          </div>
        </CCardHeader>

        <CCardBody>

          <CRow className="mb-3 g-2">

            <CCol md={4}>
              <CInputGroup>
                <CInputGroupText>
                  🔍
                </CInputGroupText>

                <CFormInput
                  placeholder="Search Item / Vendor"
                  value={search}
                  onChange={(e) =>
                    setSearch(
                      e.target.value
                    )
                  }
                />
              </CInputGroup>
            </CCol>

            <CCol md={3}>
              <CFormSelect
                value={vendorFilter}
                onChange={(e) =>
                  setVendorFilter(
                    e.target.value
                  )
                }
              >
                <option value="ALL">
                  All Vendors
                </option>

                {vendors.map(
                  (vendor) => (
                    <option
                      key={vendor._id}
                      value={
                        vendor._id
                      }
                    >
                      {vendor.name}
                    </option>
                  )
                )}
              </CFormSelect>
            </CCol>

            <CCol md={3}>
              <CFormSelect
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value
                  )
                }
              >
                <option value="ALL">
                  All Status
                </option>

                <option value="OPEN">
                  Open Lots
                </option>

                <option value="CLOSED">
                  Consumed Lots
                </option>
              </CFormSelect>
            </CCol>

          </CRow>

          <div className="table-responsive">

            <CTable
              bordered
              hover
              align="middle"
            >
              <CTableHead color="light">
                <CTableRow>

                  <CTableHeaderCell>
                    Image
                  </CTableHeaderCell>

                  <CTableHeaderCell>
                    Product
                  </CTableHeaderCell>

                  <CTableHeaderCell>
                    Vendor
                  </CTableHeaderCell>

                  <CTableHeaderCell>
                    Unit Price
                  </CTableHeaderCell>

                  <CTableHeaderCell>
                    Original Qty
                  </CTableHeaderCell>

                  <CTableHeaderCell>
                    Remaining Qty
                  </CTableHeaderCell>

                  <CTableHeaderCell>
                    Stock Value
                  </CTableHeaderCell>

                  <CTableHeaderCell>
                    Date
                  </CTableHeaderCell>

                  <CTableHeaderCell>
                    Status
                  </CTableHeaderCell>

                </CTableRow>
              </CTableHead>

              <CTableBody>

                {filteredData.map(
                  (batch) => (
                    <CTableRow
                      key={batch._id}
                    >

                      <CTableDataCell>
                        <img
                          src={`${getConfig().API_URL}${batch.item?.image}`}
                          alt={
                            batch.item
                              ?.name
                          }
                          style={{
                            width:
                              "50px",
                            height:
                              "50px",
                            objectFit:
                              "cover",
                            borderRadius:
                              "6px",
                          }}
                        />
                      </CTableDataCell>

                      <CTableDataCell>
                        <strong>
                          {
                            batch.item
                              ?.name
                          }
                        </strong>

                        <br />

                        <small className="text-muted">
                          {
                            batch.item
                              ?.type
                          }
                        </small>
                      </CTableDataCell>

                      <CTableDataCell>
                        {batch.vendor_0 == false && (batch.vendor
                          ?.name ||
                          "-")}
                        {batch.vendor_0 &&
                          "VENDOR_0"}
                      </CTableDataCell>

                      <CTableDataCell>
                        ₹
                        {batch.unitPrice}
                      </CTableDataCell>

                      <CTableDataCell>
                        {
                          batch.originalQty
                        }
                      </CTableDataCell>

                      <CTableDataCell>
                        <strong>
                          {
                            batch.remainingQty
                          }
                        </strong>
                      </CTableDataCell>

                      <CTableDataCell>
                        ₹
                        {(
                          batch.remainingQty *
                          batch.unitPrice
                        ).toLocaleString()}
                      </CTableDataCell>

                      <CTableDataCell>
                        {new Date(
                          batch.transactionDate
                        ).toLocaleDateString()}
                      </CTableDataCell>

                      <CTableDataCell>

                        {batch.remainingQty >
                        0 ? (
                          <CBadge color="success">
                            OPEN
                          </CBadge>
                        ) : (
                          <CBadge color="secondary">
                            CLOSED
                          </CBadge>
                        )}

                      </CTableDataCell>

                    </CTableRow>
                  )
                )}

              </CTableBody>

            </CTable>

          </div>

        </CCardBody>

      </CCard>

    </CContainer>
  );
};

export default InventoryBatches;