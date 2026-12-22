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
  cilBank,
  cilInfo,
  cilAddressBook,
} from "@coreui/icons";
import { api } from "../../services/api";

const ViewCustomer = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [customer, setCustomer] = useState(null);
  const [activeTab, setActiveTab] = useState(0);

  const [toast, setToast] = useState({
    visible: false,
    message: "",
    color: "success",
  });

  useEffect(() => {
    fetchCustomer();
  }, [id]);

  const fetchCustomer = async () => {
    try {
      setLoading(true);
      const data = await api.getCustomerById(id);
      setCustomer(data.data);
    //   console.log(data)
    } catch (err) {
      showToast("Failed to load customer", "danger");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, color = "success") => {
    setToast({ visible: true, message, color });
    setTimeout(() => setToast({ visible: false, message: "", color: "success" }), 3000);
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this customer?")) return;

    try {
      await api.deleteCustomer(id);
      showToast("Customer deleted successfully");
      navigate("/customers");
    } catch (err) {
      showToast("Failed to delete customer", "danger");
    }
  };

  // const handleEdit = () => {
  //   navigate(`/customer-edit/${customer._id}`);
  // };

  const InfoRow = ({ label, value, icon }) => (
    <div className="d-flex align-items-start mb-3 p-2 border-bottom">
      {icon && (
        <div className="me-3" style={{ minWidth: "32px" }}>
          <CIcon icon={icon} size="lg" className="text-primary" />
        </div>
      )}
      <div>
        <small className="text-muted d-block">{label}</small>
        <div className="fw-semibold fs-6">{value || "-"}</div>
      </div>
    </div>
  );

  const SectionHeader = ({ title, icon }) => (
    <div className="d-flex align-items-center mb-3 pb-2 border-bottom border-primary">
      {icon && <CIcon icon={icon} className="me-2 text-primary" size="lg" />}
      <h5 className="mb-0">{title}</h5>
      <CBadge color="secondary" className="ms-2">
        Required
      </CBadge>
    </div>
  );

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <CSpinner />
      </div>
    );
  }

  if (!customer) {
    return <div className="text-center mt-5">Customer not found</div>;
  }

  return (
    <CContainer>
      {/* Toast */}
      <CToaster placement="top-end">
        <CToast visible={toast.visible} color={toast.color}>
          <CToastHeader closeButton>
            <strong className="me-auto">Notification</strong>
          </CToastHeader>
          <CToastBody>{toast.message}</CToastBody>
        </CToast>
      </CToaster>

      {/* Header */}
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
                  <CIcon icon={cilBuilding} size="3xl" className="text-primary" />
                </div>

                <div>
                  <h3 className="mb-1">{customer.customerLegalName}</h3>
                  <CBadge color="primary" className="me-1">
                    {customer.customerGST}
                  </CBadge>
                  <CBadge color="success">
                    {customer.status || "ACTIVE"}
                  </CBadge>
                </div>
              </div>
            </CCol>

            {/* <CCol md={4} className="text-end">
              <CButton
                color="primary"
                className="me-2"
                onClick={handleEdit}
              >
                <CIcon icon={cilPencil} className="me-1" />
                Edit
              </CButton>

              <CButton color="danger" onClick={handleDelete}>
                <CIcon icon={cilTrash} className="me-1" />
                Delete
              </CButton>
            </CCol> */}
          </CRow>
        </CCardBody>
      </CCard>

      {/* Tabs */}
      <CTabs activeItemKey={activeTab} onActiveItemChange={setActiveTab}>
        <CTabList variant="tabs" className="mb-3">
          <CTab itemKey={0}>
            <CIcon icon={cilInfo} className="me-1" />
            Primary Info
          </CTab>
          <CTab itemKey={1}>
            <CIcon icon={cilAddressBook} className="me-1" />
            Billing Info
          </CTab>
          <CTab itemKey={2}>
            <CIcon icon={cilBank} className="me-1" />
            Delivery Info
          </CTab>
        </CTabList>

        <CTabContent>
          {/* Primary Information Tab */}
          <CTabPanel itemKey={0}>
            <CCard className="shadow-sm">
              <CCardBody>
                <SectionHeader title="Primary Information" icon={cilUser} />
                <CRow>
                  <CCol md={6}>
                    <InfoRow 
                      label="Customer Legal Name" 
                      value={customer.customerLegalName} 
                      icon={cilUser}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Customer GST" 
                      value={customer.customerGST} 
                      icon={cilBuilding}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Status" 
                      value={<CBadge color="success">{customer.status || "ACTIVE"}</CBadge>} 
                      icon={cilInfo}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Created At" 
                      value={new Date(customer.createdAt).toLocaleDateString()} 
                      icon={cilInfo}
                    />
                  </CCol>
                </CRow>

                {/* Back Button */}
                <CRow className="mt-3">
                  <CCol>
                    <CButton
                      color="light"
                      className="border"
                      onClick={() => navigate("/customers")}
                    >
                      <CIcon icon={cilArrowLeft} className="me-1" />
                      Back to Customers
                    </CButton>
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>
          </CTabPanel>

          {/* Billing Information Tab */}
          <CTabPanel itemKey={1}>
            <CCard className="shadow-sm">
              <CCardBody>
                <SectionHeader title="Billing Information" icon={cilAddressBook} />
                
                <CRow>
                  <CCol md={6}>
                    <InfoRow 
                      label="Contact Name" 
                      value={customer.billingContactName} 
                      icon={cilPeople}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Email" 
                      value={customer.billingEmail} 
                      icon={cilEnvelopeOpen}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Phone Number" 
                      value={customer.billingPhoneNumber} 
                      icon={cilPhone}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Department" 
                      value={customer.billingDept || "-"} 
                      icon={cilBuilding}
                    />
                  </CCol>
                </CRow>

                <h6 className="mt-3 fw-bold text-primary">Address Details</h6>
                <CRow>
                  <CCol md={12}>
                    <InfoRow 
                      label="Street Address" 
                      value={customer.billingStreetAddress} 
                      icon={cilLocationPin}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="City" 
                      value={customer.billingCity} 
                      icon={cilLocationPin}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="State" 
                      value={customer.billingState} 
                      icon={cilLocationPin}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="PIN Code" 
                      value={customer.billingPinCode || "-"} 
                      icon={cilLocationPin}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Country" 
                      value={customer.billingCountry} 
                      icon={cilLocationPin}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Billing GST" 
                      value={customer.billingGST || "-"} 
                      icon={cilBuilding}
                    />
                  </CCol>
                </CRow>

                {/* Back Button */}
                <CRow className="mt-3">
                  <CCol>
                    <CButton
                      color="light"
                      className="border"
                      onClick={() => navigate("/customers")}
                    >
                      <CIcon icon={cilArrowLeft} className="me-1" />
                      Back to Customers
                    </CButton>
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>
          </CTabPanel>

          {/* Delivery Information Tab */}
          <CTabPanel itemKey={2}>
            <CCard className="shadow-sm">
              <CCardBody>
                <SectionHeader title="Delivery Information" icon={cilBank} />
                
                <CRow>
                  <CCol md={6}>
                    <InfoRow 
                      label="Company" 
                      value={customer.deliveryCompany} 
                      icon={cilBuilding}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Contact Name" 
                      value={customer.deliveryContactName} 
                      icon={cilPeople}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Email" 
                      value={customer.deliveryEmail || "-"} 
                      icon={cilEnvelopeOpen}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Phone Number" 
                      value={customer.deliveryPhoneNumber || "-"} 
                      icon={cilPhone}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Department" 
                      value={customer.deliveryDept || "-"} 
                      icon={cilBuilding}
                    />
                  </CCol>
                </CRow>

                <h6 className="mt-3 fw-bold text-primary">Address Details</h6>
                <CRow>
                  <CCol md={12}>
                    <InfoRow 
                      label="Street Address" 
                      value={customer.deliveryStreetAddress} 
                      icon={cilLocationPin}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="City" 
                      value={customer.deliveryCity} 
                      icon={cilLocationPin}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="State" 
                      value={customer.deliveryState} 
                      icon={cilLocationPin}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="PIN Code" 
                      value={customer.deliveryPin || "-"} 
                      icon={cilLocationPin}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Country" 
                      value={customer.deliveryCountry} 
                      icon={cilLocationPin}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Delivery GST" 
                      value={customer.deliveryGST || "-"} 
                      icon={cilBuilding}
                    />
                  </CCol>
                </CRow>

                {/* Back Button */}
                <CRow className="mt-3">
                  <CCol>
                    <CButton
                      color="light"
                      className="border"
                      onClick={() => navigate("/customers")}
                    >
                      <CIcon icon={cilArrowLeft} className="me-1" />
                      Back to Customers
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

export default ViewCustomer;