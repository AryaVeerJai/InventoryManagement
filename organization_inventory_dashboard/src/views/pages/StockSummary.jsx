// import React, { useEffect, useMemo, useState } from "react";
// import {
//   CContainer,
//   CCard,
//   CCardHeader,
//   CCardBody,
//   CTable,
//   CTableHead,
//   CTableRow,
//   CTableHeaderCell,
//   CTableBody,
//   CTableDataCell,
//   CButton,
//   CFormInput,
//   CBadge,
//   CSpinner,
//   CInputGroup,
//   CInputGroupText,
//   CRow,
//   CCol,
//   CFormSelect,
// } from "@coreui/react";

// import { api } from "../../services/api";
// import { getConfig } from "../../config";


// // const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// const StockSummary = () => {
//   const [stocks, setStocks] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [editQty, setEditQty] = useState({});

//   // 🔍 Filters
//   const [search, setSearch] = useState("");
//   const [typeFilter, setTypeFilter] = useState("ALL");
//   const [qtySort, setQtySort] = useState("DESC");

//   useEffect(() => {
//     loadData();
//   }, []);

//   const loadData = async () => {
//     setLoading(true);
//     const data = await api.getStockSummary();
//     setStocks(data);
//     setLoading(false);
//   };

//   // 🔧 Manual Adjust
//   const handleAdjust = async (itemId, type) => {
//     const qty = Number(editQty[itemId] || 0);

//     if (!qty || qty <= 0) {
//       alert("Enter valid quantity");
//       return;
//     }

//     await api.createStockTransaction({
//       item: itemId,
//       type,
//       quantity: qty,
//       note: "Manual Adjustment",
//     });

//     setEditQty((prev) => ({ ...prev, [itemId]: "" }));
//     loadData();
//   };

//   // 🎨 Stock Badge
//   const getStockBadge = (qty) => {
//     if (qty <= 0)
//       return <CBadge color="danger">Out of Stock</CBadge>;

//     if (qty < 10) return <CBadge color="warning">Low</CBadge>;

//     return <CBadge color="success">Available</CBadge>;
//   };

//   // 🔎 Filter + Sort
//   const filteredStocks = useMemo(() => {
//     let filtered = [...stocks];

//     // Search by item name
//     if (search) {
//       filtered = filtered.filter((s) =>
//         s.item?.name?.toLowerCase().includes(search.toLowerCase())
//       );
//     }

//     // Filter by type
//     if (typeFilter !== "ALL") {
//       filtered = filtered.filter(
//         (s) => s.item?.type === typeFilter
//       );
//     }

//     // Sort by quantity
//     filtered.sort((a, b) => {
//       if (qtySort === "ASC") {
//         return a.quantity - b.quantity;
//       }
//       return b.quantity - a.quantity;
//     });

//     return filtered;
//   }, [stocks, search, typeFilter, qtySort]);

//   // console.log("Filtered Stocks:", filteredStocks);

//   if (loading) return <CSpinner />;

//   return (
//     <CContainer fluid className="px-2 px-md-3">
//       <CCard className="shadow-sm">

//         {/* 🔥 HEADER */}
//         <CCardHeader className="py-3">
//           <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2">
//             <strong>📦 Stock Summary</strong>

//             <CBadge color="info">
//               Total Items: {filteredStocks.length}
//             </CBadge>
//           </div>
//         </CCardHeader>

//         <CCardBody className="p-2 p-md-3">

//           {/* 🔎 FILTERS */}
//           <CRow className="mb-3 g-2">

//             <CCol xs={12} md={4}>
//               <CInputGroup>
//                 <CInputGroupText>🔍</CInputGroupText>
//                 <CFormInput
//                   placeholder="Search item..."
//                   value={search}
//                   onChange={(e) => setSearch(e.target.value)}
//                 />
//               </CInputGroup>
//             </CCol>

//             <CCol xs={6} md={3}>
//               <CFormSelect
//                 value={typeFilter}
//                 onChange={(e) => setTypeFilter(e.target.value)}
//               >
//                 <option value="ALL">All Types</option>
//                 <option value="PART">Part</option>
//                 <option value="SUBASSEMBLY">Subassembly</option>
//                 <option value="ASSEMBLY">Assembly</option>
//               </CFormSelect>
//             </CCol>

//             <CCol xs={6} md={3}>
//               <CFormSelect
//                 value={qtySort}
//                 onChange={(e) => setQtySort(e.target.value)}
//               >
//                 <option value="DESC">Qty: High → Low</option>
//                 <option value="ASC">Qty: Low → High</option>
//               </CFormSelect>
//             </CCol>

//             <CCol xs={12} md={2}>
//               <CButton
//                 color="secondary"
//                 variant="outline"
//                 className="w-100"
//                 onClick={() => {
//                   setSearch("");
//                   setTypeFilter("ALL");
//                   setQtySort("DESC");
//                 }}
//               >
//                 Reset
//               </CButton>
//             </CCol>

//           </CRow>

//           {/* 📋 TABLE (Desktop) */}
//           <div className="d-none d-md-block">
//             <div style={{ overflowX: "auto" }}>
//               <CTable bordered hover align="middle" className="mb-0">
//                 <CTableHead color="light">
//                   <CTableRow>
//                     <CTableHeaderCell>Image</CTableHeaderCell>
//                     <CTableHeaderCell>Item</CTableHeaderCell>
//                     <CTableHeaderCell>Type</CTableHeaderCell>
//                     <CTableHeaderCell>Qty</CTableHeaderCell>
//                     <CTableHeaderCell>Status</CTableHeaderCell>
//                     <CTableHeaderCell>Adjust Stock</CTableHeaderCell>
//                   </CTableRow>
//                 </CTableHead>

//                 <CTableBody>
//                   {filteredStocks.length > 0 ? (
//                     filteredStocks.map((s) => (
//                       <CTableRow key={s._id}>
//                         <CTableDataCell>
//                           <img src={`${getConfig().API_URL}${s.item?.image}`} alt={s.item?.name} style={{ maxWidth: "50px", height: "50px", objectFit: "cover" }} />
//                         </CTableDataCell>
//                         <CTableDataCell>
//                           <strong>{s.item?.name}</strong>
//                         </CTableDataCell>

//                         <CTableDataCell>
//                           <CBadge
//                             color={
//                               s.item?.type === "PART"
//                                 ? "secondary"
//                                 : s.item?.type === "SUBASSEMBLY"
//                                 ? "warning"
//                                 : "success"
//                             }
//                           >
//                             {s.item?.type}
//                           </CBadge>
//                         </CTableDataCell>

//                         <CTableDataCell>
//                           <strong>{s.quantity}</strong>
//                         </CTableDataCell>

//                         <CTableDataCell>
//                           {getStockBadge(s.quantity)}
//                         </CTableDataCell>

//                         {/* 🔧 ACTION */}
//                         <CTableDataCell>
//                           <div className="d-flex flex-column flex-lg-row gap-2">

//                             <CInputGroup>
//                               <CInputGroupText>Qty</CInputGroupText>
//                               <CFormInput
//                                 type="number"
//                                 min={1}
//                                 value={editQty[s.item._id] || ""}
//                                 onChange={(e) =>
//                                   setEditQty({
//                                     ...editQty,
//                                     [s.item._id]: e.target.value,
//                                   })
//                                 }
//                               />
//                             </CInputGroup>

//                             <div className="d-flex gap-1">
//                               <CButton
//                                 size="sm"
//                                 color="success"
//                                 className="w-100"
//                                 onClick={() =>
//                                   handleAdjust(s.item._id, "IN")
//                                 }
//                               >
//                                 + Add
//                               </CButton>

//                               <CButton
//                                 size="sm"
//                                 color="danger"
//                                 className="w-100"
//                                 onClick={() =>
//                                   handleAdjust(s.item._id, "OUT")
//                                 }
//                               >
//                                 - Deduct
//                               </CButton>
//                             </div>

//                           </div>
//                         </CTableDataCell>
//                       </CTableRow>
//                     ))
//                   ) : (
//                     <CTableRow>
//                       <CTableDataCell colSpan={5} className="text-center py-4">
//                         No stock items found
//                       </CTableDataCell>
//                     </CTableRow>
//                   )}
//                 </CTableBody>
//               </CTable>
//             </div>
//           </div>

//           {/* 📱 MOBILE VIEW */}
//           <div className="d-md-none">
//             {filteredStocks.length > 0 ? (
//               filteredStocks.map((s) => (
//                 <CCard key={s._id} className="mb-2 shadow-sm">
//                   <CCardBody className="p-2">

//                     <div className="d-flex justify-content-between mb-1">
//                       <strong>{s.item?.name}</strong>
//                       <CBadge color={
//                         s.item?.type === "PART"
//                           ? "secondary"
//                           : s.item?.type === "SUBASSEMBLY"
//                             ? "warning"
//                             : "success"
//                       }>
//                         {s.item?.type}
//                       </CBadge>
//                     </div>

//                     <div className="small mb-1">
//                       Qty: <strong>{s.quantity}</strong>
//                     </div>

//                     <div className="mb-2">
//                       {getStockBadge(s.quantity)}
//                     </div>

//                     {/* 🔧 ADJUST */}
//                     <CInputGroup className="mb-2">
//                       <CInputGroupText>Qty</CInputGroupText>
//                       <CFormInput
//                         type="number"
//                         value={editQty[s.item._id] || ""}
//                         onChange={(e) =>
//                           setEditQty({
//                             ...editQty,
//                             [s.item._id]: e.target.value,
//                           })
//                         }
//                       />
//                     </CInputGroup>

//                     <div className="d-flex gap-2">
//                       <CButton
//                         size="sm"
//                         color="success"
//                         className="w-100"
//                         onClick={() =>
//                           handleAdjust(s.item._id, "IN")
//                         }
//                       >
//                         + Add
//                       </CButton>

//                       <CButton
//                         size="sm"
//                         color="danger"
//                         className="w-100"
//                         onClick={() =>
//                           handleAdjust(s.item._id, "OUT")
//                         }
//                       >
//                         - Deduct
//                       </CButton>
//                     </div>

//                   </CCardBody>
//                 </CCard>
//               ))
//             ) : (
//               <div className="text-center py-4">
//                 No stock items found
//               </div>
//             )}
//           </div>

//         </CCardBody>
//       </CCard>
//     </CContainer>
//   );
// };

// export default StockSummary;



import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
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
  CButton,
  CFormInput,
  CBadge,
  CSpinner,
  CInputGroup,
  CInputGroupText,
  CRow,
  CCol,
  CFormSelect,
} from "@coreui/react";

import { api } from "../../services/api";
import { getConfig } from "../../config";

const StockSummary = () => {
  const navigate = useNavigate();
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [stockForm, setStockForm] = useState({});

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [qtySort, setQtySort] = useState("DESC");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      const data =
        await api.getStockSummary();

      setStocks(data);
    } catch (err) {
      console.error(err);
      alert("Failed to load stock");
    } finally {
      setLoading(false);
    }
  };

  const handleAdjust = async (
    itemId,
    type
  ) => {
    try {
      const form =
        stockForm[itemId] || {};

      const quantity = Number(
        form.quantity || 0
      );

      if (
        !quantity ||
        quantity <= 0
      ) {
        alert(
          "Enter valid quantity"
        );
        return;
      }

      const payload = {
        item: itemId,
        type,
        quantity,
        note: "Manual Adjustment",
      };

      if (type === "IN") {
        payload.unitPrice =
          Number(
            form.unitPrice || 0
          );

        payload.transactionDate =
          form.transactionDate ||
          new Date();

        payload.reason =
          "PURCHASE";
      }

      await api.createStockTransaction(
        payload
      );

      setStockForm((prev) => ({
        ...prev,
        [itemId]: {},
      }));

      await loadData();

    } catch (err) {
      console.error(err);
      alert(
        err.message ||
          "Transaction failed"
      );
    }
  };

  const getStockBadge = (qty) => {
    if (qty <= 0)
      return (
        <CBadge color="danger">
          Out of Stock
        </CBadge>
      );

    if (qty < 10)
      return (
        <CBadge color="warning">
          Low
        </CBadge>
      );

    return (
      <CBadge color="success">
        Available
      </CBadge>
    );
  };

  const filteredStocks =
    useMemo(() => {
      let filtered = [...stocks];

      if (search) {
        filtered =
          filtered.filter((s) =>
            s.item?.name
              ?.toLowerCase()
              .includes(
                search.toLowerCase()
              )
          );
      }

      if (
        typeFilter !== "ALL"
      ) {
        filtered =
          filtered.filter(
            (s) =>
              s.item?.type ===
              typeFilter
          );
      }

      filtered.sort(
        (a, b) => {
          if (
            qtySort === "ASC"
          ) {
            return (
              a.quantity -
              b.quantity
            );
          }

          return (
            b.quantity -
            a.quantity
          );
        }
      );

      return filtered;
    }, [
      stocks,
      search,
      typeFilter,
      qtySort,
    ]);

  if (loading)
    return (
      <div className="text-center py-5">
        <CSpinner />
      </div>
    );

  return (
    <CContainer
      fluid
      className="px-2 px-md-3"
    >

      {/* 🔥 Top Actions */}
      {/* <div className="mb-3 d-flex flex-column flex-md-row justify-content-between gap-2">
        <div className="d-flex gap-2">
          <CButton color="success" onClick={() => navigate("/stock-manager")}>
            Manage Stocks
          </CButton>
          <CButton color="success" onClick={() => navigate("/inventory-batches")}>
            Inventory Batches
          </CButton>
        </div>
      </div> */}

      <CCard className="shadow-sm">

        <CCardHeader className="py-3">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2">
            <strong>
              📦 Stock Summary
            </strong>

            <CBadge color="info">
              Total Items:{" "}
              {
                filteredStocks.length
              }
            </CBadge>
          </div>
        </CCardHeader>

        <CCardBody>

          <CRow className="mb-3 g-2">

            <CCol
              xs={12}
              md={4}
            >
              <CInputGroup>
                <CInputGroupText>
                  🔍
                </CInputGroupText>

                <CFormInput
                  placeholder="Search item..."
                  value={search}
                  onChange={(e) =>
                    setSearch(
                      e.target.value
                    )
                  }
                />
              </CInputGroup>
            </CCol>

            <CCol
              xs={6}
              md={3}
            >
              <CFormSelect
                value={
                  typeFilter
                }
                onChange={(e) =>
                  setTypeFilter(
                    e.target.value
                  )
                }
              >
                <option value="ALL">
                  All Types
                </option>
                <option value="PART">
                  Part
                </option>
                <option value="SUBASSEMBLY">
                  Subassembly
                </option>
                <option value="ASSEMBLY">
                  Assembly
                </option>
              </CFormSelect>
            </CCol>

            <CCol
              xs={6}
              md={3}
            >
              <CFormSelect
                value={qtySort}
                onChange={(e) =>
                  setQtySort(
                    e.target.value
                  )
                }
              >
                <option value="DESC">
                  Qty: High → Low
                </option>

                <option value="ASC">
                  Qty: Low → High
                </option>
              </CFormSelect>
            </CCol>

            <CCol
              xs={12}
              md={2}
            >
              <CButton
                color="secondary"
                variant="outline"
                className="w-100"
                onClick={() => {
                  setSearch("");
                  setTypeFilter(
                    "ALL"
                  );
                  setQtySort(
                    "DESC"
                  );
                }}
              >
                Reset
              </CButton>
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
                    Item
                  </CTableHeaderCell>

                  <CTableHeaderCell>
                    Type
                  </CTableHeaderCell>

                  <CTableHeaderCell>
                    Qty
                  </CTableHeaderCell>

                  <CTableHeaderCell>
                    Status
                  </CTableHeaderCell>

                  {/* <CTableHeaderCell>
                    Stock Entry
                  </CTableHeaderCell> */}
                </CTableRow>
              </CTableHead>

              <CTableBody>

                {filteredStocks.map(
                  (s) => (
                    <CTableRow
                      key={s._id}
                    >
                      <CTableDataCell>
                        <img
                          src={`${getConfig().API_URL}${s.item?.image}`}
                          alt={
                            s.item
                              ?.name
                          }
                          style={{
                            width:
                              "50px",
                            height:
                              "50px",
                            objectFit:
                              "cover",
                          }}
                        />
                      </CTableDataCell>

                      <CTableDataCell>
                        <strong>
                          {
                            s.item
                              ?.name
                          }
                        </strong>
                      </CTableDataCell>

                      <CTableDataCell>
                        {
                          s.item
                            ?.type
                        }
                      </CTableDataCell>

                      <CTableDataCell>
                        <strong>
                          {
                            s.quantity
                          }
                        </strong>
                      </CTableDataCell>

                      <CTableDataCell>
                        {getStockBadge(
                          s.quantity
                        )}
                      </CTableDataCell>

                      {/* <CTableDataCell>

                        <div className="d-flex flex-column gap-2">

                          <CFormInput
                            type="number"
                            placeholder="Quantity"
                            min={1}
                            value={
                              stockForm[
                                s.item
                                  ._id
                              ]
                                ?.quantity ||
                              ""
                            }
                            onChange={(
                              e
                            ) =>
                              setStockForm(
                                (
                                  prev
                                ) => ({
                                  ...prev,
                                  [
                                    s
                                      .item
                                      ._id
                                  ]:
                                    {
                                      ...prev[
                                        s
                                          .item
                                          ._id
                                      ],
                                      quantity:
                                        e
                                          .target
                                          .value,
                                    },
                                })
                              )
                            }
                          />

                          <CFormInput
                            type="number"
                            placeholder="Unit Price"
                            value={
                              stockForm[
                                s.item
                                  ._id
                              ]
                                ?.unitPrice ||
                              ""
                            }
                            onChange={(
                              e
                            ) =>
                              setStockForm(
                                (
                                  prev
                                ) => ({
                                  ...prev,
                                  [
                                    s
                                      .item
                                      ._id
                                  ]:
                                    {
                                      ...prev[
                                        s
                                          .item
                                          ._id
                                      ],
                                      unitPrice:
                                        e
                                          .target
                                          .value,
                                    },
                                })
                              )
                            }
                          />

                          <CFormInput
                            type="date"
                            value={
                              stockForm[
                                s.item
                                  ._id
                              ]
                                ?.transactionDate ||
                              ""
                            }
                            onChange={(
                              e
                            ) =>
                              setStockForm(
                                (
                                  prev
                                ) => ({
                                  ...prev,
                                  [
                                    s
                                      .item
                                      ._id
                                  ]:
                                    {
                                      ...prev[
                                        s
                                          .item
                                          ._id
                                      ],
                                      transactionDate:
                                        e
                                          .target
                                          .value,
                                    },
                                })
                              )
                            }
                          />

                          <div className="d-flex gap-2">

                            <CButton
                              color="success"
                              size="sm"
                              className="w-100"
                              onClick={() =>
                                handleAdjust(
                                  s
                                    .item
                                    ._id,
                                  "IN"
                                )
                              }
                            >
                              + Add
                            </CButton>

                            <CButton
                              color="danger"
                              size="sm"
                              className="w-100"
                              onClick={() =>
                                handleAdjust(
                                  s
                                    .item
                                    ._id,
                                  "OUT"
                                )
                              }
                            >
                              - Deduct
                            </CButton>

                          </div>

                        </div>

                      </CTableDataCell> */}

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

export default StockSummary;