// import React, { useEffect, useState } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import {
//   CButton,
//   CCard,
//   CCardBody,
//   CCardHeader,
//   CCol,
//   CContainer,
//   CRow,
//   CSpinner,
//   CBadge,
//   CToaster,
//   CToast,
//   CToastHeader,
//   CToastBody,
//   CImage,
// } from "@coreui/react";
// import CIcon from "@coreui/icons-react";
// import { cilLayers, cilPencil, cilTrash, cilArrowLeft } from "@coreui/icons";
// import { api } from "../../services/api";
// // const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
// import { getConfig } from "../../config";

// const ViewItem = () => {
//   const { id } = useParams();
//   const navigate = useNavigate();

//   const [loading, setLoading] = useState(true);
//   const [item, setItem] = useState(null);

//   const [toast, setToast] = useState({
//     visible: false,
//     message: "",
//     color: "success",
//   });

//   useEffect(() => {
//     fetchItem();
//   }, [id]);

//   const fetchItem = async () => {
//     try {
//       setLoading(true);
//       const data = await api.getItemById(id);
//       console.log("Fetched item:", data);
//       setItem(data);
//     } catch (err) {
//       showToast("Failed to load item", "danger");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const showToast = (message, color = "success") => {
//     setToast({ visible: true, message, color });
//     setTimeout(() => setToast({ visible: false, message: "", color: "success" }), 3000);
//   };

//   const handleDelete = async () => {
//     if (!window.confirm("Delete this item?")) return;

//     await api.deleteItem(id);
//     showToast("Item deleted");
//     navigate("/");
//   };

//   const getTypeColor = (type) => {
//     if (type === "PART") return "secondary";
//     if (type === "SUBASSEMBLY") return "warning";
//     if (type === "ASSEMBLY") return "success";
//     return "primary";
//   };

//   if (loading) {
//     return (
//       <div className="d-flex justify-content-center align-items-center min-vh-100">
//         <CSpinner />
//       </div>
//     );
//   }

//   if (!item) {
//     return <div className="text-center mt-5">Item not found</div>;
//   }

//   return (
//     <CContainer>
//       {/* Toast */}
//       <CToaster placement="top-end">
//         <CToast visible={toast.visible} color={toast.color}>
//           <CToastHeader closeButton>
//             <strong className="me-auto">Notification</strong>
//           </CToastHeader>
//           <CToastBody>{toast.message}</CToastBody>
//         </CToast>
//       </CToaster>

//       {/* Header */}
//       <CCard className="mb-3 shadow-sm">
//         <CCardBody>
//           <CRow className="align-items-center">
//             <CCol md={8}>
//               <div className="d-flex align-items-center">
//                 <div
//                   className="me-3 d-flex align-items-center justify-content-center"
//                   style={{
//                     width: "80px",
//                     height: "80px",
//                     borderRadius: "10px",
//                     background: "#f5f5f5",
//                   }}
//                 >
//                   <CImage style={{width: "80px", height:"80px"}} src={`${getConfig().API_URL}${item.image}`} alt={item.name} />
//                 </div>

//                 <div>
//                   <h3 className="mb-1">{item.name}</h3>
//                   <CBadge color={getTypeColor(item.type)}>
//                     {item.type}
//                   </CBadge>
//                 </div>
//               </div>
//             </CCol>

//             <CCol md={4} className="text-end">
//               <CButton
//                 color="primary"
//                 className="me-2"
//                 onClick={() => navigate(`/item-edit/${item._id}`)}
//               >
//                 <CIcon icon={cilPencil} className="me-1" />
//                 Edit
//               </CButton>

//               <CButton color="danger" onClick={handleDelete}>
//                 <CIcon icon={cilTrash} className="me-1" />
//                 Delete
//               </CButton>
//             </CCol>
//           </CRow>
//         </CCardBody>
//       </CCard>

//       {/* Attributes */}
//       <CCard className="shadow-sm">
//         <CCardHeader>
//           <h5 className="mb-0">Item Attributes</h5>
//         </CCardHeader>

//         <CCardBody>
//           <CRow>
//             {Object.entries(item.attributes || {}).map(([key, value]) => (
//               <CCol md={6} key={key} className="mb-3">
//                 <div className="d-flex align-items-start">
//                   {/* <div
//                     className="me-3"
//                     style={{
//                       width: "40px",
//                       height: "40px",
//                       borderRadius: "8px",
//                       background: "#eef2ff",
//                       paddingTop: "8px",
//                       paddingLeft: "8px",
//                     }}
//                   >
//                   <CIcon icon={cilLayers} size="xl" />
//                   </div> */}
//                   <div>
//                     <small className="text-muted">{key}</small>
//                     <div className="fw-semibold">
//                       {value?.toString() || "-"}
//                     </div>
//                   </div>
//                 </div>
//               </CCol>
//             ))}
//           </CRow>

//           {/* Back */}
//           <CRow className="mt-3">
//             <CCol>
//               <CButton
//                 color="light"
//                 className="border"
//                 onClick={() => navigate("/item-list")}
//               >
//                 <CIcon icon={cilArrowLeft} className="me-1" />
//                 Back
//               </CButton>
//             </CCol>
//           </CRow>
//         </CCardBody>
//       </CCard>
//     </CContainer>
//   );
// };

// export default ViewItem;


import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  CButton,
  CCard,
  CCardBody,
  CCol,
  CContainer,
  CRow,
  CSpinner,
  CBadge,
  CToaster,
  CToast,
  CToastHeader,
  CToastBody,
  CTabs,
  CTabList,
  CTab,
  CTabContent,
  CTabPanel,
  CImage,
} from "@coreui/react";

import CIcon from "@coreui/icons-react";

import {
  cilPencil,
  cilTrash,
  cilArrowLeft,
  cilLayers,
  cilInfo,
  cilBuilding,
  cilPhone,
  cilEnvelopeOpen,
  cilMoney,
  cilCreditCard,
  cilTag,
  cilList,
  cilCalendar,
  cilBarcode,
} from "@coreui/icons";

import { api } from "../../services/api";
import { getConfig } from "../../config";

const ViewItem = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [item, setItem] = useState(null);
  const [activeTab, setActiveTab] = useState(0);

  const [toast, setToast] = useState({
    visible: false,
    message: "",
    color: "success",
  });

  // =========================================================
  // Fetch Item
  // =========================================================

  useEffect(() => {
    fetchItem();
  }, [id]);

  const fetchItem = async () => {
    try {
      setLoading(true);

      const data = await api.getItemById(id);

      // console.log("Fetched item:", data);

      setItem(data);
    } catch (err) {
      console.error("Failed to load item:", err);
      showToast("Failed to load item", "danger");
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // Toast
  // =========================================================

  const showToast = (message, color = "success") => {
    setToast({
      visible: true,
      message,
      color,
    });

    setTimeout(() => {
      setToast({
        visible: false,
        message: "",
        color: "success",
      });
    }, 3000);
  };

  // =========================================================
  // Delete
  // =========================================================

  const handleDelete = async () => {
    if (
      !window.confirm(
        `Are you sure you want to delete "${item?.name || "this item"}"?`
      )
    ) {
      return;
    }

    try {
      await api.deleteItem(id);

      showToast("Item deleted successfully");

      setTimeout(() => {
        navigate("/item-list");
      }, 700);
    } catch (err) {
      console.error("Delete item error:", err);
      showToast("Failed to delete item", "danger");
    }
  };

  // =========================================================
  // Edit
  // =========================================================

  const handleEdit = () => {
    navigate(`/item-edit/${item._id}`);
  };

  // =========================================================
  // Type Color
  // =========================================================

  const getTypeColor = (type) => {
    switch (type) {
      case "PART":
        return "secondary";

      case "SUBASSEMBLY":
        return "warning";

      case "ASSEMBLY":
        return "success";

      default:
        return "primary";
    }
  };

  // =========================================================
  // Format Value
  // =========================================================

  const formatValue = (value) => {
    // Empty values 
    if (value === null || value === undefined || value === "") { return "-"; }
    // React element 
    if (typeof value === "object" && value !== null && "$$typeof" in value) { return value; }
    // Arrays 
    if (Array.isArray(value)) { return value.join(", "); } // Objects 
    if (typeof value === "object") {
      try { return JSON.stringify(value); } catch (error) {
        console.warn("Unable to stringify value:", error);
        return "-";
      }
    }
    return String(value);
  };

  // =========================================================
  // Format Date
  // =========================================================

  const formatDate = (date) => {
    if (!date) return "-";

    try {
      return new Date(date).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "-";
    }
  };

  // =========================================================
  // Image URL
  // =========================================================

  const getImageUrl = () => {
    if (!item?.image) {
      return null;
    }

    return `${getConfig().API_URL}${item.image}`;
  };

  // =========================================================
  // Reusable Info Row
  // =========================================================

  const InfoRow = ({ label, value, icon }) => {
    const isReactElement = value && typeof value === "object" && "$$typeof" in value;
    return (
      <div className="d-flex align-items-start mb-3 p-2 border-bottom">
        {icon && (<div className="me-3" style={{ minWidth: "32px" }} >
          <CIcon icon={icon} size="lg" className="text-primary" />
        </div>)} <div style={{ minWidth: 0 }}>
          <small className="text-muted d-block"> {label}
          </small> <div className="fw-semibold fs-6 text-break">
            {isReactElement ? value : formatValue(value)}
          </div>
        </div>
      </div>
    );
  };

  // =========================================================
  // Section Header
  // =========================================================

  const SectionHeader = ({ title, icon }) => (
    <div className="d-flex align-items-center mb-3 pb-2 border-bottom border-primary">
      {icon && (
        <CIcon
          icon={icon}
          className="me-2 text-primary"
          size="lg"
        />
      )}

      <h5 className="mb-0">
        {title}
      </h5>
    </div>
  );

  // =========================================================
  // Loading
  // =========================================================

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <CSpinner />
      </div>
    );
  }

  // =========================================================
  // Item Not Found
  // =========================================================

  if (!item) {
    return (
      <CContainer>
        <div className="text-center mt-5">
          <h5>Item not found</h5>

          <CButton
            color="light"
            className="border mt-3"
            onClick={() => navigate("/item-list")}
          >
            <CIcon
              icon={cilArrowLeft}
              className="me-1"
            />
            Back to Items
          </CButton>
        </div>
      </CContainer>
    );
  }

  const vendor = item.vendor || {};

  return (
    <CContainer>
      {/* =====================================================
          TOAST
      ====================================================== */}

      <CToaster placement="top-end">
        <CToast
          visible={toast.visible}
          color={toast.color}
        >
          <CToastHeader closeButton>
            <strong className="me-auto">
              Notification
            </strong>
          </CToastHeader>

          <CToastBody>
            {toast.message}
          </CToastBody>
        </CToast>
      </CToaster>

      {/* =====================================================
          HEADER
      ====================================================== */}

      <CCard className="mb-3 shadow-sm">
        <CCardBody>
          <CRow className="align-items-center">

            {/* IMAGE + ITEM NAME */}

            <CCol xs={12} md={8}>
              <div className="d-flex align-items-center">

                {/* Image */}

                <div
                  className="me-3 d-flex align-items-center justify-content-center border"
                  style={{
                    width: "80px",
                    height: "80px",
                    borderRadius: "10px",
                    background: "#eef2ff",
                    overflow: "hidden",
                    flexShrink: 0,
                  }}
                >
                  {getImageUrl() ? (
                    <CImage
                      src={getImageUrl()}
                      alt={item.name || "Item"}
                      style={{
                        width: "80px",
                        height: "80px",
                        objectFit: "cover",
                      }}
                      onError={(e) => {
                        e.currentTarget.style.display =
                          "none";
                      }}
                    />
                  ) : (
                    <CIcon
                      icon={cilLayers}
                      size="3xl"
                      className="text-primary"
                    />
                  )}
                </div>

                {/* Item Name */}

                <div>
                  <h3 className="mb-1">
                    {item.name || "-"}
                  </h3>

                  <CBadge
                    color={getTypeColor(item.type)}
                    className="me-1"
                  >
                    {item.type || "-"}
                  </CBadge>

                  <CBadge
                    color="info"
                    className="me-1"
                  >
                    UIN: {item.uin ?? "-"}
                  </CBadge>

                  {item.uom && (
                    <CBadge color="light" textColor="dark">
                      UOM: {item.uom}
                    </CBadge>
                  )}
                </div>
              </div>
            </CCol>

            {/* ACTION BUTTONS */}

            <CCol
              xs={12}
              md={4}
              className="text-md-end mt-3 mt-md-0"
            >
              <CButton
                color="primary"
                className="me-2"
                onClick={handleEdit}
              >
                <CIcon
                  icon={cilPencil}
                  className="me-1"
                />
                Edit
              </CButton>

              <CButton
                color="danger"
                onClick={handleDelete}
              >
                <CIcon
                  icon={cilTrash}
                  className="me-1"
                />
                Delete
              </CButton>
            </CCol>
          </CRow>
        </CCardBody>
      </CCard>

      {/* =====================================================
          TABS
      ====================================================== */}

      <CTabs
        activeItemKey={activeTab}
        onActiveItemChange={setActiveTab}
      >
        <CTabList
          variant="tabs"
          className="mb-3"
        >

          {/* TAB 1 */}

          <CTab itemKey={0}>
            <CIcon
              icon={cilInfo}
              className="me-1"
            />
            Primary Info
          </CTab>

          {/* TAB 2 */}

          <CTab itemKey={1}>
            <CIcon
              icon={cilBuilding}
              className="me-1"
            />
            Vendor & Cost
          </CTab>

          {/* TAB 3 */}

          <CTab itemKey={2}>
            <CIcon
              icon={cilList}
              className="me-1"
            />
            Attributes
            {item.attributes &&
              Object.keys(item.attributes).length > 0 && (
                <CBadge
                  color="primary"
                  className="ms-2"
                >
                  {Object.keys(item.attributes).length}
                </CBadge>
              )}
          </CTab>

          {/* TAB 4 */}

          <CTab itemKey={3}>
            <CIcon
              icon={cilCalendar}
              className="me-1"
            />
            Record Info
          </CTab>
        </CTabList>

        <CTabContent>

          {/* =================================================
              TAB 1 - PRIMARY INFORMATION
          ================================================== */}

          <CTabPanel itemKey={0}>
            <CCard className="shadow-sm">
              <CCardBody>

                <SectionHeader
                  title="Primary Information"
                  icon={cilInfo}
                />

                <CRow>

                  <CCol xs={12} md={6}>
                    <InfoRow
                      label="Item Name"
                      value={item.name}
                      icon={cilLayers}
                    />
                  </CCol>

                  <CCol xs={12} md={6}>
                    <InfoRow
                      label="UIN"
                      value={item.uin}
                      icon={cilBarcode}
                    />
                  </CCol>

                  <CCol xs={12} md={6}>
                    <InfoRow
                      label="Item Type"
                      value={
                        <CBadge
                          color={getTypeColor(
                            item.type
                          )}
                        >
                          {item.type || "-"}
                        </CBadge>
                      }
                      icon={cilTag}
                    />
                  </CCol>

                  <CCol xs={12} md={6}>
                    <InfoRow
                      label="Value"
                      value={item.value}
                      icon={cilMoney}
                    />
                  </CCol>

                  <CCol xs={12} md={6}>
                    <InfoRow
                      label="Unit of Measurement"
                      value={item.uom}
                      icon={cilList}
                    />
                  </CCol>

                  <CCol xs={12} md={6}>
                    <InfoRow
                      label="Inventory Number"
                      value={item.invNumber}
                      icon={cilBarcode}
                    />
                  </CCol>

                  <CCol xs={12}>
                    <InfoRow
                      label="Description"
                      value={item.description}
                      icon={cilInfo}
                    />
                  </CCol>

                </CRow>

                {/* Back */}

                <CRow className="mt-3">
                  <CCol>
                    <CButton
                      color="light"
                      className="border"
                      onClick={() =>
                        navigate("/item-list")
                      }
                    >
                      <CIcon
                        icon={cilArrowLeft}
                        className="me-1"
                      />
                      Back to Items
                    </CButton>
                  </CCol>
                </CRow>

              </CCardBody>
            </CCard>
          </CTabPanel>

          {/* =================================================
              TAB 2 - VENDOR & COST
          ================================================== */}

          <CTabPanel itemKey={1}>
            <CCard className="shadow-sm">
              <CCardBody>

                {/* Vendor */}

                <SectionHeader
                  title="Vendor Information"
                  icon={cilBuilding}
                />

                <CRow>

                  <CCol xs={12} md={6}>
                    <InfoRow
                      label="Vendor Company"
                      value={
                        item.vendorName ||
                        vendor.vendorCompanyName
                      }
                      icon={cilBuilding}
                    />
                  </CCol>

                  <CCol xs={12} md={6}>
                    <InfoRow
                      label="Vendor Phone"
                      value={
                        vendor.vendorPhone ? (
                          <a
                            href={`tel:${vendor.vendorPhone}`}
                            className="text-decoration-none"
                          >
                            <CIcon
                              icon={cilPhone}
                              className="me-1"
                            />
                            {vendor.vendorPhone}
                          </a>
                        ) : (
                          "-"
                        )
                      }
                      icon={cilPhone}
                    />
                  </CCol>

                  <CCol xs={12} md={6}>
                    <InfoRow
                      label="Vendor Email"
                      value={
                        vendor.vendorEmail ? (
                          <a
                            href={`mailto:${vendor.vendorEmail}`}
                            className="text-decoration-none"
                          >
                            <CIcon
                              icon={cilEnvelopeOpen}
                              className="me-1"
                            />
                            {vendor.vendorEmail}
                          </a>
                        ) : (
                          "-"
                        )
                      }
                      icon={cilEnvelopeOpen}
                    />
                  </CCol>

                  <CCol xs={12} md={6}>
                    <InfoRow
                      label="Vendor ID"
                      value={vendor._id}
                      icon={cilBarcode}
                    />
                  </CCol>

                  <CCol xs={12} md={6}>
                    <InfoRow
                      label="Vendor UVN"
                      value={vendor.formattedUVN}
                      icon={cilTag}
                    />
                  </CCol>

                </CRow>

                {/* Cost */}

                <h5 className="mt-4 mb-3 pb-2 border-bottom border-primary">
                  <CIcon
                    icon={cilMoney}
                    className="me-2 text-primary"
                  />
                  Cost Information
                </h5>

                <CRow>

                  <CCol xs={12} md={6}>
                    <InfoRow
                      label="Currency"
                      value={item.currency}
                      icon={cilCreditCard}
                    />
                  </CCol>

                  <CCol xs={12} md={6}>
                    <InfoRow
                      label="Cost at Quantity 1"
                      value={
                        item.costAt1 !== undefined &&
                        item.costAt1 !== null
                          ? `${item.currency || ""}${item.costAt1}`
                          : "-"
                      }
                      icon={cilMoney}
                    />
                  </CCol>

                  <CCol xs={12} md={6}>
                    <InfoRow
                      label="Cost at Quantity 10"
                      value={
                        item.costAt10 !== undefined &&
                        item.costAt10 !== null
                          ? `${item.currency || ""}${item.costAt10}`
                          : "-"
                      }
                      icon={cilMoney}
                    />
                  </CCol>

                  <CCol xs={12} md={6}>
                    <InfoRow
                      label="Cost at Quantity 100"
                      value={
                        item.costAt100 !== undefined &&
                        item.costAt100 !== null
                          ? `${item.currency || ""}${item.costAt100}`
                          : "-"
                      }
                      icon={cilMoney}
                    />
                  </CCol>

                  <CCol xs={12} md={6}>
                    <InfoRow
                      label="Cost at Quantity 1000"
                      value={
                        item.costAt1000 !== undefined &&
                        item.costAt1000 !== null
                          ? `${item.currency || ""}${item.costAt1000}`
                          : "-"
                      }
                      icon={cilMoney}
                    />
                  </CCol>

                </CRow>

                {/* Back */}

                <CRow className="mt-3">
                  <CCol>
                    <CButton
                      color="light"
                      className="border"
                      onClick={() =>
                        navigate("/item-list")
                      }
                    >
                      <CIcon
                        icon={cilArrowLeft}
                        className="me-1"
                      />
                      Back to Items
                    </CButton>
                  </CCol>
                </CRow>

              </CCardBody>
            </CCard>
          </CTabPanel>

          {/* =================================================
              TAB 3 - DYNAMIC ATTRIBUTES
          ================================================== */}

          <CTabPanel itemKey={2}>
            <CCard className="shadow-sm">
              <CCardBody>

                <SectionHeader
                  title="Item Attributes"
                  icon={cilList}
                />

                {item.attributes &&
                typeof item.attributes === "object" &&
                Object.keys(item.attributes).length > 0 ? (
                  <CRow>

                    {Object.entries(
                      item.attributes
                    ).map(([key, value]) => (
                      <CCol
                        xs={12}
                        md={6}
                        key={key}
                      >
                        <InfoRow
                          label={key}
                          value={value}
                          icon={cilTag}
                        />
                      </CCol>
                    ))}

                  </CRow>
                ) : (
                  <div className="text-center text-muted py-4">
                    <CIcon
                      icon={cilList}
                      size="3xl"
                      className="mb-2"
                    />

                    <div>
                      No additional attributes
                      available.
                    </div>
                  </div>
                )}

                {/* Back */}

                <CRow className="mt-3">
                  <CCol>
                    <CButton
                      color="light"
                      className="border"
                      onClick={() =>
                        navigate("/item-list")
                      }
                    >
                      <CIcon
                        icon={cilArrowLeft}
                        className="me-1"
                      />
                      Back to Items
                    </CButton>
                  </CCol>
                </CRow>

              </CCardBody>
            </CCard>
          </CTabPanel>

          {/* =================================================
              TAB 4 - RECORD INFORMATION
          ================================================== */}

          <CTabPanel itemKey={3}>
            <CCard className="shadow-sm">
              <CCardBody>

                <SectionHeader
                  title="Record Information"
                  icon={cilCalendar}
                />

                <CRow>

                  <CCol xs={12}>
                    <InfoRow
                      label="Item ID"
                      value={item._id}
                      icon={cilBarcode}
                    />
                  </CCol>

                  <CCol xs={12} md={6}>
                    <InfoRow
                      label="Created At"
                      value={formatDate(
                        item.createdAt
                      )}
                      icon={cilCalendar}
                    />
                  </CCol>

                  <CCol xs={12} md={6}>
                    <InfoRow
                      label="Updated At"
                      value={formatDate(
                        item.updatedAt
                      )}
                      icon={cilCalendar}
                    />
                  </CCol>

                </CRow>

                {/* Back */}

                <CRow className="mt-3">
                  <CCol>
                    <CButton
                      color="light"
                      className="border"
                      onClick={() =>
                        navigate("/item-list")
                      }
                    >
                      <CIcon
                        icon={cilArrowLeft}
                        className="me-1"
                      />
                      Back to Items
                    </CButton>
                  </CCol>
                </CRow>

              </CCardBody>
            </CCard>
          </CTabPanel>

        </CTabContent>
      </CTabs>
    </CContainer>
  );
};

export default ViewItem;