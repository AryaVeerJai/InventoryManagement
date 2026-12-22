import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CContainer,
  CRow,
  CSpinner,
  CBadge,
  CToaster,
  CToast,
  CToastHeader,
  CToastBody,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CTabs,
  CTabList,
  CTab,
  CTabContent,
  CTabPanel,
} from "@coreui/react";

import CIcon from "@coreui/icons-react";

import {
  cilPencil,
  cilTrash,
  cilArrowLeft,
  cilUser,
  cilBuilding,
  cilLocationPin,
  cilPhone,
  cilEnvelopeOpen,
  cilPeople,
  cilInfo,
  cilAddressBook,
  cilCalendar,
  cilBriefcase,
  cilSettings,
  cilChart,
  cilMoney,
  cilList,
  cilNotes,
  cilCheckCircle,
} from "@coreui/icons";

import { api } from "../../services/api";

const ViewEnquiry = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [enquiry, setEnquiry] = useState(null);
  const [activeTab, setActiveTab] = useState(0);

  const [toast, setToast] = useState({
    visible: false,
    message: "",
    color: "success",
  });

  useEffect(() => {
    fetchEnquiry();
  }, [id]);

  const fetchEnquiry = async () => {
    try {
      setLoading(true);

      const response = await api.getEnquiryById(id);

      // console.log("Enquiry Details:", response);

      let enquiryData = null;

      if (response?.data?.success && response?.data?.data) {
        enquiryData = response.data.data;
      } else if (response?.success && response?.data) {
        enquiryData = response.data;
      } else if (response?.data) {
        enquiryData = response.data;
      }

      setEnquiry(enquiryData);
    } catch (err) {
      console.error("Failed to load enquiry:", err);

      showToast(
        err?.response?.data?.message ||
          "Failed to load enquiry",
        "danger"
      );
    } finally {
      setLoading(false);
    }
  };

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

  const handleDelete = async () => {
    if (
      !window.confirm(
        "Are you sure you want to delete this enquiry?"
      )
    ) {
      return;
    }

    try {
      await api.deleteEnquiry(id);

      showToast("Enquiry deleted successfully");

      setTimeout(() => {
        navigate("/enquiries");
      }, 1000);
    } catch (err) {
      console.error("Delete enquiry error:", err);

      showToast(
        err?.response?.data?.message ||
          "Failed to delete enquiry",
        "danger"
      );
    }
  };

  const handleEdit = () => {
    navigate(`/enquiries/edit/${enquiry._id}`);
  };

  const formatDate = (date) => {
    if (!date) return "-";

    try {
      return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "-";
    }
  };

  const formatDateTime = (date) => {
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

  const formatCurrency = (value) => {
    return `₹${Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const InfoRow = ({ label, value, icon }) => (
    <div className="d-flex align-items-start mb-3 p-2 border-bottom">
      {icon && (
        <div
          className="me-3"
          style={{ minWidth: "32px" }}
        >
          <CIcon
            icon={icon}
            size="lg"
            className="text-primary"
          />
        </div>
      )}

      <div className="flex-grow-1">
        <small className="text-muted d-block">
          {label}
        </small>

        <div className="fw-semibold fs-6">
          {value || "-"}
        </div>
      </div>
    </div>
  );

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

  const getStatusColor = (status) => {
    switch ((status || "").toLowerCase()) {
      case "active":
        return "success";

      case "won":
      case "converted":
      case "closed":
        return "success";

      case "lost":
      case "cancelled":
        return "danger";

      case "pending":
      case "in progress":
        return "warning";

      default:
        return "secondary";
    }
  };

  const getProbabilityColor = (probability) => {
    switch ((probability || "").toLowerCase()) {
      case "high":
        return "success";

      case "medium":
        return "warning";

      case "low":
        return "danger";

      default:
        return "secondary";
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <CSpinner />
      </div>
    );
  }

  if (!enquiry) {
    return (
      <CContainer>
        <div className="text-center mt-5">
          <h5>Enquiry not found</h5>

          <CButton
            color="light"
            className="border mt-3"
            onClick={() => navigate("/enquiries")}
          >
            <CIcon
              icon={cilArrowLeft}
              className="me-1"
            />
            Back to Enquiries
          </CButton>
        </div>
      </CContainer>
    );
  }

  /*
   * Customer may be populated by the backend:
   *
   * customerId: {
   *   _id,
   *   brandName,
   *   email,
   *   phone,
   *   gstNumber
   * }
   *
   * Or it may only contain the ObjectId.
   */
  const customer =
  enquiry.customerId &&
  typeof enquiry.customerId === "object"
  ? enquiry.customerId
  : null;
  
  // console.log("Enquiry Customer:", enquiry.customerId)
  // console.log("Customer Details:", customer)
  const products = Array.isArray(enquiry.products)
    ? enquiry.products
    : [];

  return (
    <CContainer fluid>
      {/* Toast */}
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
            <CCol md={8}>
              <div className="d-flex align-items-center">
                <div
                  className="me-3 d-flex align-items-center justify-content-center"
                  style={{
                    width: "80px",
                    height: "80px",
                    borderRadius: "10px",
                    background: "#eef2ff",
                  }}
                >
                  <CIcon
                    icon={cilNotes}
                    size="3xl"
                    className="text-primary"
                  />
                </div>

                <div>
                  <div className="d-flex align-items-center flex-wrap gap-2">
                    <h3 className="mb-1">
                      {enquiry.enquiryNumber ||
                        "Enquiry"}
                    </h3>

                    {enquiry.rev && (
                      <CBadge color="info">
                        Rev. {enquiry.rev}
                      </CBadge>
                    )}

                    <CBadge
                      color={getStatusColor(
                        enquiry.status
                      )}
                    >
                      {enquiry.status ||
                        "ACTIVE"}
                    </CBadge>
                  </div>

                  <div className="text-muted">
                    {enquiry.brandName ||
                      "No Brand Name"}
                  </div>

                  {enquiry.offerNumber && (
                    <div className="mt-1">
                      <span className="text-muted">
                        Offer:
                      </span>{" "}
                      <strong>
                        {enquiry.offerNumber}
                      </strong>
                    </div>
                  )}
                </div>
              </div>
            </CCol>

            <CCol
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
          QUICK SUMMARY
      ====================================================== */}
      <CRow className="mb-3">
        <CCol md={3} sm={6} className="mb-3 mb-md-0">
          <CCard className="h-100 shadow-sm">
            <CCardBody>
              <small className="text-muted">
                Enquiry Number
              </small>

              <h5 className="mb-0 mt-1">
                {enquiry.enquiryNumber || "-"}
              </h5>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol md={3} sm={6} className="mb-3 mb-md-0">
          <CCard className="h-100 shadow-sm">
            <CCardBody>
              <small className="text-muted">
                Project
              </small>

              <h5 className="mb-0 mt-1">
                {enquiry.projectName || "-"}
              </h5>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol md={3} sm={6}>
          <CCard className="h-100 shadow-sm">
            <CCardBody>
              <small className="text-muted">
                Probability
              </small>

              <div className="mt-1">
                <CBadge
                  color={getProbabilityColor(
                    enquiry.probabilityOfConversion
                  )}
                >
                  {enquiry.probabilityOfConversion ||
                    "Not Set"}
                </CBadge>
              </div>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol md={3} sm={6}>
          <CCard className="h-100 shadow-sm">
            <CCardBody>
              <small className="text-muted">
                Grand Total
              </small>

              <h5 className="mb-0 mt-1">
                {formatCurrency(
                  enquiry.grandTotal
                )}
              </h5>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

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
          <CTab itemKey={0}>
            <CIcon
              icon={cilInfo}
              className="me-1"
            />
            Enquiry Information
          </CTab>

          <CTab itemKey={1}>
            <CIcon
              icon={cilBuilding}
              className="me-1"
            />
            Customer & Contact
          </CTab>

          <CTab itemKey={2}>
            <CIcon
              icon={cilBriefcase}
              className="me-1"
            />
            Project & Technical
          </CTab>

          <CTab itemKey={3}>
            <CIcon
              icon={cilList}
              className="me-1"
            />
            Products / BOQ
          </CTab>

          <CTab itemKey={4}>
            <CIcon
              icon={cilMoney}
              className="me-1"
            />
            Commercial
          </CTab>

          <CTab itemKey={5}>
            <CIcon
              icon={cilCalendar}
              className="me-1"
            />
            Activity & Dates
          </CTab>
        </CTabList>

        <CTabContent>

          {/* =================================================
              TAB 0 - ENQUIRY INFORMATION
          ================================================== */}
          <CTabPanel itemKey={0}>
            <CCard className="shadow-sm">
              <CCardBody>
                <SectionHeader
                  title="Enquiry Information"
                  icon={cilInfo}
                />

                <CRow>
                  <CCol md={6}>
                    <InfoRow
                      label="Enquiry Number"
                      value={
                        enquiry.enquiryNumber
                      }
                      icon={cilNotes}
                    />
                  </CCol>

                  <CCol md={6}>
                    <InfoRow
                      label="Offer Number"
                      value={
                        enquiry.offerNumber
                      }
                      icon={cilNotes}
                    />
                  </CCol>

                  <CCol md={6}>
                    <InfoRow
                      label="Revision"
                      value={enquiry.rev}
                      icon={cilPencil}
                    />
                  </CCol>

                  <CCol md={6}>
                    <InfoRow
                      label="Status"
                      value={
                        <CBadge
                          color={getStatusColor(
                            enquiry.status
                          )}
                        >
                          {enquiry.status ||
                            "ACTIVE"}
                        </CBadge>
                      }
                      icon={cilCheckCircle}
                    />
                  </CCol>

                  <CCol md={6}>
                    <InfoRow
                      label="Enquiry Incoming Date"
                      value={formatDate(
                        enquiry.enquiryIncomingDate
                      )}
                      icon={cilCalendar}
                    />
                  </CCol>

                  <CCol md={6}>
                    <InfoRow
                      label="Tender Close Date"
                      value={formatDate(
                        enquiry.enquiryTenderCloseDate
                      )}
                      icon={cilCalendar}
                    />
                  </CCol>

                  <CCol md={6}>
                    <InfoRow
                      label="Brand Name"
                      value={
                        enquiry.brandName
                      }
                      icon={cilBuilding}
                    />
                  </CCol>

                  <CCol md={6}>
                    <InfoRow
                      label="Contact Name"
                      value={
                        enquiry.contactName
                      }
                      icon={cilUser}
                    />
                  </CCol>
                </CRow>

                <CRow className="mt-3">
                  <CCol>
                    <CButton
                      color="light"
                      className="border"
                      onClick={() =>
                        navigate("/enquiries")
                      }
                    >
                      <CIcon
                        icon={cilArrowLeft}
                        className="me-1"
                      />
                      Back to Enquiries
                    </CButton>
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>
          </CTabPanel>

          {/* =================================================
              TAB 1 - CUSTOMER & CONTACT
          ================================================== */}
          <CTabPanel itemKey={1}>
            <CRow>
              <CCol md={6}>
                <CCard className="shadow-sm mb-3">
                  <CCardHeader>
                    <strong>
                      Enquiry Contact
                    </strong>
                  </CCardHeader>

                  <CCardBody>
                    <InfoRow
                      label="Contact Name"
                      value={
                        enquiry.contactName
                      }
                      icon={cilUser}
                    />

                    <InfoRow
                      label="Email"
                      value={enquiry.email}
                      icon={cilEnvelopeOpen}
                    />

                    <InfoRow
                      label="Phone"
                      value={enquiry.phone}
                      icon={cilPhone}
                    />

                    <InfoRow
                      label="GST Number"
                      value={
                        enquiry.gstNumber
                      }
                      icon={cilBuilding}
                    />

                    <InfoRow
                      label="Address"
                      value={
                        enquiry.address
                      }
                      icon={cilLocationPin}
                    />
                  </CCardBody>
                </CCard>
              </CCol>

              <CCol md={6}>
                <CCard className="shadow-sm mb-3">
                  <CCardHeader>
                    <strong>
                      Linked Customer
                    </strong>
                  </CCardHeader>

                  <CCardBody>
                    {customer ? (
                      <>
                        <InfoRow
                          label="Customer ID"
                          value={
                            customer._id
                          }
                          icon={cilUser}
                        />

                        <InfoRow
                          label="Customer / Brand Name"
                          value={
                            customer.customerLegalName
                          }
                          icon={cilBuilding}
                        />

                        <InfoRow
                          label="Customer Email"
                          value={
                            customer.billingEmail
                          }
                          icon={
                            cilEnvelopeOpen
                          }
                        />

                        <InfoRow
                          label="Customer Phone"
                          value={
                            customer.billingPhoneNumber
                          }
                          icon={cilPhone}
                        />

                        <InfoRow
                          label="Customer GST"
                          value={
                            customer.gstNumber ||
                            customer.customerGST
                          }
                          icon={cilBuilding}
                        />
                      </>
                    ) : (
                      <div className="text-muted p-3">
                        Customer information is not populated.
                        <br />

                        <small>
                          Customer ID:{" "}
                          {enquiry.customerId
                            ? String(
                                enquiry.customerId
                              )
                            : "-"}
                        </small>
                      </div>
                    )}
                  </CCardBody>
                </CCard>
              </CCol>
            </CRow>
          </CTabPanel>

          {/* =================================================
              TAB 2 - PROJECT & TECHNICAL
          ================================================== */}
          <CTabPanel itemKey={2}>
            <CCard className="shadow-sm">
              <CCardBody>
                <SectionHeader
                  title="Project & Technical Information"
                  icon={cilBriefcase}
                />

                <CRow>
                  <CCol md={6}>
                    <InfoRow
                      label="Project Name"
                      value={
                        enquiry.projectName
                      }
                      icon={cilBriefcase}
                    />
                  </CCol>

                  <CCol md={6}>
                    <InfoRow
                      label="System Required"
                      value={
                        enquiry.systemRequired
                      }
                      icon={cilSettings}
                    />
                  </CCol>

                  <CCol md={6}>
                    <InfoRow
                      label="Make"
                      value={enquiry.make}
                      icon={cilBuilding}
                    />
                  </CCol>

                  <CCol md={6}>
                    <InfoRow
                      label="Consultant"
                      value={
                        enquiry.consultant
                      }
                      icon={cilPeople}
                    />
                  </CCol>

                  <CCol md={6}>
                    <InfoRow
                      label="Enquiry Generated By"
                      value={
                        enquiry.enquiryGeneratedBy
                      }
                      icon={cilUser}
                    />
                  </CCol>

                  <CCol md={6}>
                    <InfoRow
                      label="Responsible"
                      value={
                        enquiry.responsible
                      }
                      icon={cilUser}
                    />
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>
          </CTabPanel>

          {/* =================================================
              TAB 3 - PRODUCTS / BOQ
          ================================================== */}
          <CTabPanel itemKey={3}>
            <CCard className="shadow-sm">
              <CCardHeader>
                <div className="d-flex align-items-center">
                  <CIcon
                    icon={cilList}
                    className="me-2 text-primary"
                  />

                  <strong>
                    Products / BOQ
                  </strong>

                  <CBadge
                    color="secondary"
                    className="ms-2"
                  >
                    {products.length} Items
                  </CBadge>
                </div>
              </CCardHeader>

              <CCardBody>
                {products.length > 0 ? (
                  <div className="table-responsive">
                    <CTable
                      bordered
                      hover
                      responsive
                    >
                      <CTableHead>
                        <CTableRow>
                          <CTableHeaderCell>
                            #
                          </CTableHeaderCell>

                          <CTableHeaderCell>
                            Product / Item
                          </CTableHeaderCell>

                          <CTableHeaderCell>
                            Quantity
                          </CTableHeaderCell>

                          <CTableHeaderCell>
                            Unit Price
                          </CTableHeaderCell>

                          <CTableHeaderCell>
                            Total Price
                          </CTableHeaderCell>
                        </CTableRow>
                      </CTableHead>

                      <CTableBody>
                        {products.map(
                          (product, index) => {
                            const item =
                              typeof product.item ===
                              "object"
                                ? product.item
                                : null;

                            return (
                              <CTableRow
                                key={
                                  product._id ||
                                  index
                                }
                              >
                                <CTableDataCell>
                                  {index + 1}
                                </CTableDataCell>

                                <CTableDataCell>
                                  <div className="fw-semibold">
                                    {item?.name ||
                                      item?.productName ||
                                      item?.itemName ||
                                      product.itemName ||
                                      product.item ||
                                      "-"}
                                  </div>

                                  {item?.code && (
                                    <small className="text-muted">
                                      Code:{" "}
                                      {item.code}
                                    </small>
                                  )}
                                </CTableDataCell>

                                <CTableDataCell>
                                  {product.quantity ??
                                    0}
                                </CTableDataCell>

                                <CTableDataCell>
                                  {formatCurrency(
                                    product.unitPrice
                                  )}
                                </CTableDataCell>

                                <CTableDataCell className="fw-semibold">
                                  {formatCurrency(
                                    product.totalPrice
                                  )}
                                </CTableDataCell>
                              </CTableRow>
                            );
                          }
                        )}
                      </CTableBody>
                    </CTable>
                  </div>
                ) : (
                  <div className="text-center text-muted p-4">
                    No products / BOQ items found
                    for this enquiry.
                  </div>
                )}
              </CCardBody>
            </CCard>
          </CTabPanel>

          {/* =================================================
              TAB 4 - COMMERCIAL
          ================================================== */}
          <CTabPanel itemKey={4}>
            <CRow>
              <CCol md={7}>
                <CCard className="shadow-sm mb-3">
                  <CCardBody>
                    <SectionHeader
                      title="Commercial Summary"
                      icon={cilMoney}
                    />

                    <InfoRow
                      label="Subtotal"
                      value={formatCurrency(
                        enquiry.subtotal
                      )}
                      icon={cilMoney}
                    />

                    <InfoRow
                      label="GST Percentage"
                      value={`${Number(
                        enquiry.gstPercent || 0
                      )}%`}
                      icon={cilChart}
                    />

                    <InfoRow
                      label="GST Amount"
                      value={formatCurrency(
                        enquiry.gstAmount
                      )}
                      icon={cilMoney}
                    />

                    <div className="p-3 mt-3 bg-light rounded">
                      <div className="d-flex justify-content-between align-items-center">
                        <strong>
                          Grand Total
                        </strong>

                        <h4 className="mb-0 text-primary">
                          {formatCurrency(
                            enquiry.grandTotal
                          )}
                        </h4>
                      </div>
                    </div>
                  </CCardBody>
                </CCard>
              </CCol>

              <CCol md={5}>
                <CCard className="shadow-sm mb-3">
                  <CCardBody>
                    <SectionHeader
                      title="Conversion"
                      icon={cilChart}
                    />

                    <InfoRow
                      label="Probability of Conversion"
                      value={
                        <CBadge
                          color={getProbabilityColor(
                            enquiry.probabilityOfConversion
                          )}
                        >
                          {enquiry.probabilityOfConversion ||
                            "Not Set"}
                        </CBadge>
                      }
                      icon={cilChart}
                    />

                    <InfoRow
                      label="Times Contacted Customer"
                      value={
                        enquiry.nooftimesContactedCustomer ??
                        0
                      }
                      icon={cilPhone}
                    />
                  </CCardBody>
                </CCard>
              </CCol>
            </CRow>
          </CTabPanel>

          {/* =================================================
              TAB 5 - ACTIVITY & DATES
          ================================================== */}
          <CTabPanel itemKey={5}>
            <CCard className="shadow-sm">
              <CCardBody>
                <SectionHeader
                  title="Activity & Important Dates"
                  icon={cilCalendar}
                />

                <CRow>
                  <CCol md={6}>
                    <InfoRow
                      label="Enquiry Incoming Date"
                      value={formatDate(
                        enquiry.enquiryIncomingDate
                      )}
                      icon={cilCalendar}
                    />
                  </CCol>

                  <CCol md={6}>
                    <InfoRow
                      label="Tender Close Date"
                      value={formatDate(
                        enquiry.enquiryTenderCloseDate
                      )}
                      icon={cilCalendar}
                    />
                  </CCol>

                  <CCol md={6}>
                    <InfoRow
                      label="Offer Sent Date"
                      value={formatDate(
                        enquiry.offerSentDate
                      )}
                      icon={cilCalendar}
                    />
                  </CCol>

                  <CCol md={6}>
                    <InfoRow
                      label="Created At"
                      value={formatDateTime(
                        enquiry.createdAt
                      )}
                      icon={cilCalendar}
                    />
                  </CCol>

                  <CCol md={6}>
                    <InfoRow
                      label="Updated At"
                      value={formatDateTime(
                        enquiry.updatedAt
                      )}
                      icon={cilCalendar}
                    />
                  </CCol>

                  <CCol md={6}>
                    <InfoRow
                      label="Enquiry Generated By"
                      value={
                        enquiry.enquiryGeneratedBy
                      }
                      icon={cilUser}
                    />
                  </CCol>

                  <CCol md={6}>
                    <InfoRow
                      label="Responsible"
                      value={
                        enquiry.responsible
                      }
                      icon={cilUser}
                    />
                  </CCol>

                  <CCol md={6}>
                    <InfoRow
                      label="Times Contacted"
                      value={
                        enquiry.nooftimesContactedCustomer ??
                        0
                      }
                      icon={cilPhone}
                    />
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>
          </CTabPanel>

        </CTabContent>
      </CTabs>

      {/* Bottom Back Button */}
      <CRow className="mt-3 mb-4">
        <CCol>
          <CButton
            color="light"
            className="border"
            onClick={() =>
              navigate("/enquiries")
            }
          >
            <CIcon
              icon={cilArrowLeft}
              className="me-1"
            />
            Back to Enquiries
          </CButton>
        </CCol>
      </CRow>
    </CContainer>
  );
};

export default ViewEnquiry;