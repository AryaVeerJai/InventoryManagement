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
  cilBuilding,
  cilUser,
  cilLocationPin,
  cilPhone,
  cilEnvelopeOpen,
  cilPeople,
  cilBank,
  cilInfo,
  cilCreditCard,
  cilMoney,
  cilAddressBook,
} from "@coreui/icons";
import { api } from "../../services/api";

const ViewVendor = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [vendor, setVendor] = useState(null);
  const [activeTab, setActiveTab] = useState(0);

  const [toast, setToast] = useState({
    visible: false,
    message: "",
    color: "success",
  });

  useEffect(() => {
    fetchVendor();
  }, [id]);

  const fetchVendor = async () => {
    try {
      setLoading(true);
      const data = await api.getVendorById(id);
      setVendor(data.data);
    } catch (err) {
      showToast("Failed to load vendor", "danger");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, color = "success") => {
    setToast({ visible: true, message, color });
    setTimeout(() => setToast({ visible: false, message: "", color: "success" }), 3000);
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this vendor?")) return;

    try {
      await api.deleteVendor(id);
      showToast("Vendor deleted successfully");
      navigate("/vendors");
    } catch (err) {
      showToast("Failed to delete vendor", "danger");
    }
  };

  const handleEdit = () => {
    navigate(`/vendor-edit/${vendor._id}`);
  };

  const formatUVN = (uvn) => {
    if (!uvn) return '-';
    return `VND-${String(uvn).padStart(4, '0')}`;
  };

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

  if (!vendor) {
    return <div className="text-center mt-5">Vendor not found</div>;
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
                  <h3 className="mb-1">{vendor.vendorCompanyName}</h3>
                  <CBadge color="primary" className="me-1">
                    {vendor.vendorGST}
                  </CBadge>
                  <CBadge color="info" className="me-1">
                    {formatUVN(vendor.uvn)}
                  </CBadge>
                  <CBadge color="success">
                    {vendor.status || "ACTIVE"}
                  </CBadge>
                </div>
              </div>
            </CCol>

            <CCol md={4} className="text-end">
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
            </CCol>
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
            Address & Contact
          </CTab>
          <CTab itemKey={2}>
            <CIcon icon={cilBank} className="me-1" />
            Payment & Banking
          </CTab>
        </CTabList>

        <CTabContent>
          {/* Primary Information Tab */}
          <CTabPanel itemKey={0}>
            <CCard className="shadow-sm">
              <CCardBody>
                <SectionHeader title="Primary Information" icon={cilBuilding} />
                <CRow>
                  <CCol md={6}>
                    <InfoRow 
                      label="Company Name" 
                      value={vendor.vendorCompanyName} 
                      icon={cilBuilding}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="GST Number" 
                      value={vendor.vendorGST} 
                      icon={cilCreditCard}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="UVN (Unique Vendor Number)" 
                      value={formatUVN(vendor.uvn)} 
                      icon={cilInfo}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Contact Person" 
                      value={vendor.vendorContactPerson} 
                      icon={cilPeople}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Email" 
                      value={vendor.vendorEmail} 
                      icon={cilEnvelopeOpen}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Phone" 
                      value={vendor.vendorPhone} 
                      icon={cilPhone}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Status" 
                      value={<CBadge color="success">{vendor.status || "ACTIVE"}</CBadge>} 
                      icon={cilInfo}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Created At" 
                      value={new Date(vendor.createdAt).toLocaleDateString()} 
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
                      onClick={() => navigate("/vendor-manage")}
                    >
                      <CIcon icon={cilArrowLeft} className="me-1" />
                      Back to Vendors
                    </CButton>
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>
          </CTabPanel>

          {/* Address & Contact Tab */}
          <CTabPanel itemKey={1}>
            <CCard className="shadow-sm">
              <CCardBody>
                <SectionHeader title="Address Information" icon={cilLocationPin} />
                
                <CRow>
                  <CCol md={12}>
                    <InfoRow 
                      label="Street Address" 
                      value={vendor.vendorStreetAddress} 
                      icon={cilLocationPin}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="City" 
                      value={vendor.vendorCity} 
                      icon={cilLocationPin}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="State" 
                      value={vendor.vendorState} 
                      icon={cilLocationPin}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="PIN Code" 
                      value={vendor.vendorPinCode || "-"} 
                      icon={cilLocationPin}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Country" 
                      value={vendor.vendorCountry} 
                      icon={cilLocationPin}
                    />
                  </CCol>
                </CRow>

                <h6 className="mt-3 fw-bold text-primary">Contact Details</h6>
                <CRow>
                  <CCol md={6}>
                    <InfoRow 
                      label="Contact Person" 
                      value={vendor.vendorContactPerson} 
                      icon={cilPeople}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Phone" 
                      value={vendor.vendorPhone} 
                      icon={cilPhone}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Email" 
                      value={vendor.vendorEmail} 
                      icon={cilEnvelopeOpen}
                    />
                  </CCol>
                </CRow>

                {/* Back Button */}
                <CRow className="mt-3">
                  <CCol>
                    <CButton
                      color="light"
                      className="border"
                      onClick={() => navigate("/vendors")}
                    >
                      <CIcon icon={cilArrowLeft} className="me-1" />
                      Back to Vendors
                    </CButton>
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>
          </CTabPanel>

          {/* Payment & Banking Tab */}
          <CTabPanel itemKey={2}>
            <CCard className="shadow-sm">
              <CCardBody>
                <SectionHeader title="Payment Terms" icon={cilMoney} />
                
                <CRow>
                  <CCol md={6}>
                    <InfoRow 
                      label="Default Payment Terms" 
                      value={vendor.vendorDefaultPaymentTerms || "-"} 
                      icon={cilMoney}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Payment Description" 
                      value={vendor.vendorDefaultPaymentDescription || "-"} 
                      icon={cilInfo}
                    />
                  </CCol>
                </CRow>

                <h6 className="mt-3 fw-bold text-primary">Bank Information</h6>
                <CRow>
                  <CCol md={6}>
                    <InfoRow 
                      label="Bank Name" 
                      value={vendor.vendorBankName || "-"} 
                      icon={cilBank}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Bank Address" 
                      value={vendor.vendorBankAddress || "-"} 
                      icon={cilLocationPin}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="Account Number" 
                      value={vendor.vendorAccountNumber || "-"} 
                      icon={cilCreditCard}
                    />
                  </CCol>
                  <CCol md={6}>
                    <InfoRow 
                      label="IFSC Code" 
                      value={vendor.vendorIFSC || "-"} 
                      icon={cilCreditCard}
                    />
                  </CCol>
                </CRow>

                {/* Back Button */}
                <CRow className="mt-3">
                  <CCol>
                    <CButton
                      color="light"
                      className="border"
                      onClick={() => navigate("/vendors")}
                    >
                      <CIcon icon={cilArrowLeft} className="me-1" />
                      Back to Vendors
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

export default ViewVendor;