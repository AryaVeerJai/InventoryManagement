import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CContainer,
  CRow,
  CSpinner,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CForm,
  CFormInput,
  CFormLabel,
  CToaster,
  CToast,
  CToastHeader,
  CToastBody,
  CBadge,
  CInputGroup,
  CInputGroupText,
} from '@coreui/react';
import CIcon from '@coreui/icons-react';
import {
  cilBuilding,
  cilUser,
  cilLocationPin,
  cilEnvelopeClosed,
  cilPencil,
  cilLockLocked,
  cilLockUnlocked,
  cilCheckCircle,
} from '@coreui/icons';
const API_URL = import.meta.env.VITE_API_URL
const API_UPLOAD_URL = import.meta.env.VITE_API_UPLOAD_URL

const OrganizationDetails = () => {
  const { organizationId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [organization, setOrganization] = useState(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    // currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [toast, setToast] = useState({
    visible: false,
    message: '',
    color: 'success',
  });

  useEffect(() => {
    fetchOrganizationDetails();
  }, [organizationId]);

  const fetchOrganizationDetails = async () => {
    try {
      setLoading(true);
      // const response = await fetch(`http://localhost:4000/api/organizations/${organizationId}`);
      const response = await fetch(`${API_URL}/organizations/${organizationId}`);

      if (response.ok) {
        const data = await response.json();
        setOrganization(data);
      } else {
        showToast('Failed to fetch organization details', 'danger');
      }
    } catch (error) {
      console.error('Error fetching organization:', error);
      showToast('Error loading organization details', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, color = 'success') => {
    setToast({ visible: true, message, color });
    setTimeout(() => setToast({ visible: false, message: '', color: 'success' }), 3000);
  };

  const handleEditOrganization = () => {
    navigate(`/organization-update/${organizationId}`);
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData({ ...passwordData, [name]: value });
  };

  const validatePassword = () => {
    // if (!passwordData.currentPassword) {
    //   showToast('Current password is required', 'danger');
    //   return false;
    // }
    if (!passwordData.newPassword) {
      showToast('New password is required', 'danger');
      return false;
    }
    if (passwordData.newPassword.length < 6) {
      showToast('Password must be at least 6 characters long', 'danger');
      return false;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showToast('Passwords do not match', 'danger');
      return false;
    }
    return true;
  };

  const handleSubmitPasswordChange = async (e) => {
    e.preventDefault();

    if (!validatePassword()) {
      return;
    }

    setPasswordLoading(true);

    try {
      // const response = await fetch(`http://localhost:4000/api/organizations/${organizationId}/change-password`, {
      const response = await fetch(`${API_URL}/organizations/${organizationId}/change-password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
        //   currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        }),
      });

      if (response.ok) {
        showToast('Password changed successfully!');
        setShowPasswordModal(false);
        setPasswordData({
        //   currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
      } else {
        const errorData = await response.json();
        showToast(errorData.message || 'Failed to change password', 'danger');
      }
    } catch (error) {
      console.error('Error changing password:', error);
      showToast('An error occurred. Please try again.', 'danger');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleClosePasswordModal = () => {
    setShowPasswordModal(false);
    setPasswordData({
    //   currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
  };

  if (loading) {
    return (
      <div className="bg-body-tertiary min-vh-100 d-flex justify-content-center align-items-center">
        <CSpinner color="primary" size="lg" />
      </div>
    );
  }

  if (!organization) {
    return (
      <div className="bg-body-tertiary min-vh-100 d-flex justify-content-center align-items-center">
        <CCard className="text-center p-4">
          <CCardBody>
            <h4>Organization not found</h4>
            <CButton color="primary" onClick={() => navigate('/organizations')} className="mt-3">
              Back to Organizations
            </CButton>
          </CCardBody>
        </CCard>
      </div>
    );
  }

  return (
    <div className="bg-body-tertiary">
      <CContainer>
        {/* Toast Notification */}
        <CToaster placement="top-end">
          <CToast
            visible={toast.visible}
            color={toast.color}
            autohide={3000}
            onClose={() => setToast({ visible: false, message: '', color: 'success' })}
          >
            <CToastHeader closeButton>
              <strong className="me-auto">Notification</strong>
            </CToastHeader>
            <CToastBody>{toast.message}</CToastBody>
          </CToast>
        </CToaster>

        <CRow className="justify-content-center">
          <CCol lg={12} xl={12}>
            {/* Header Card */}
            <CCard className="mb-2 shadow-sm">
              <CCardBody>
                <CRow className="align-items-center">
                  <CCol md={8}>
                    <div className="d-flex align-items-center">
                      {/* Logo */}
                      {organization.logo ? (
                        <img
                          src={`${API_UPLOAD_URL}${organization.logo}`}
                          alt="Organization Logo"
                          style={{
                            width: '100px',
                            height: '100px',
                            objectFit: 'cover',
                            borderRadius: '12px',
                            border: '2px solid #e0e0e0',
                          }}
                          className="me-4"
                        />
                      ) : (
                        <div
                          className="me-4 d-flex align-items-center justify-content-center"
                          style={{
                            width: '100px',
                            height: '100px',
                            borderRadius: '12px',
                            border: '2px solid #e0e0e0',
                            backgroundColor: '#f8f9fa',
                          }}
                        >
                          <CIcon icon={cilBuilding} size="3xl" className="text-secondary" />
                        </div>
                      )}
                      <div>
                        <h2 className="mb-1">{organization.name}</h2>
                        <CBadge color="info" className="me-2">
                          {organization.category}
                        </CBadge>
                        <CBadge color='success'>
                          <CIcon icon={cilCheckCircle} size="sm" className="me-1" />
                           Users: {organization.noOfUsers}
                        </CBadge>
                      </div>
                    </div>
                  </CCol>
                  <CCol md={4} className="text-md-end mt-3 mt-md-0">
                    <CButton
                      color="primary"
                      onClick={handleEditOrganization}
                      className="me-2 mb-2"
                    >
                      <CIcon icon={cilPencil} className="me-1" />
                      Edit Organization
                    </CButton>
                    <CButton
                      color="secondary"
                      onClick={() => setShowPasswordModal(true)}
                      className="mb-2"
                    >
                      <CIcon icon={cilLockLocked} className="me-1" />
                      Change Password
                    </CButton>
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>

            {/* Details Card */}
            <CCard className="shadow-sm">
              <CCardHeader>
                <h5 className="mb-0">Organization Details</h5>
              </CCardHeader>
              <CCardBody>
                <CRow>
                  {/* Organization Name */}
                  <CCol md={6} className="mb-4">
                    <div className="d-flex align-items-start">
                      <div
                        className="me-3 d-flex align-items-center justify-content-center"
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '8px',
                          backgroundColor: '#e7f3ff',
                        }}
                      >
                        <CIcon icon={cilBuilding} size="lg" style={{ color: '#0d6efd' }} />
                      </div>
                      <div>
                        <small className="text-muted d-block">Organization Name</small>
                        <strong className="fs-6">{organization.name}</strong>
                      </div>
                    </div>
                  </CCol>

                  {/* Email */}
                  <CCol md={6} className="mb-4">
                    <div className="d-flex align-items-start">
                      <div
                        className="me-3 d-flex align-items-center justify-content-center"
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '8px',
                          backgroundColor: '#fff3e0',
                        }}
                      >
                        <CIcon icon={cilEnvelopeClosed} size="lg" style={{ color: '#ff9800' }} />
                      </div>
                      <div>
                        <small className="text-muted d-block">Email Address</small>
                        <strong className="fs-6">{organization.email}</strong>
                      </div>
                    </div>
                  </CCol>

                  {/* GST Number */}
                  <CCol md={6} className="mb-4">
                    <div className="d-flex align-items-start">
                      <div
                        className="me-3 d-flex align-items-center justify-content-center"
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '8px',
                          backgroundColor: '#f3e5f5',
                        }}
                      >
                        <CIcon icon={cilCheckCircle} size="lg" style={{ color: '#9c27b0' }} />
                      </div>
                      <div>
                        <small className="text-muted d-block">GST Number</small>
                        <strong className="fs-6">{organization.gst}</strong>
                      </div>
                    </div>
                  </CCol>

                  {/* Category */}
                  <CCol md={6} className="mb-4">
                    <div className="d-flex align-items-start">
                      <div
                        className="me-3 d-flex align-items-center justify-content-center"
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '8px',
                          backgroundColor: '#e8f5e9',
                        }}
                      >
                        <CIcon icon={cilBuilding} size="lg" style={{ color: '#4caf50' }} />
                      </div>
                      <div>
                        <small className="text-muted d-block">Category</small>
                        <strong className="fs-6">{organization.category}</strong>
                      </div>
                    </div>
                  </CCol>

                  {/* Address */}
                  <CCol md={6} className="mb-4">
                    <div className="d-flex align-items-start">
                      <div
                        className="me-3 d-flex align-items-center justify-content-center"
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '8px',
                          backgroundColor: '#fff8e1',
                        }}
                      >
                        <CIcon icon={cilLocationPin} size="lg" style={{ color: '#fbc02d' }} />
                      </div>
                      <div className="flex-grow-1">
                        <small className="text-muted d-block">Address</small>
                        <strong className="fs-6">{organization.address}</strong>
                      </div>
                    </div>
                  </CCol>
                </CRow>

                {/* Back Button */}
                <CRow className="mt-3">
                  <CCol xs={6}>
                    <CButton
                      color="light"
                      onClick={() => navigate('/dashboard')}
                      className="border"
                    >
                      Back to Organizations
                    </CButton>
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>
          </CCol>
        </CRow>

        {/* Change Password Modal */}
        <CModal visible={showPasswordModal} onClose={handleClosePasswordModal}>
          <CModalHeader>
            <CModalTitle>Change Password</CModalTitle>
          </CModalHeader>
          <CForm onSubmit={handleSubmitPasswordChange}>
            <CModalBody>

              <div className="mb-3">
                <CFormLabel htmlFor="newPassword">
                  New Password <span className="text-danger">*</span>
                </CFormLabel>
                <CInputGroup>
                    <CFormInput
                        type={showNewPassword ? "text" : "password"}
                        id="newPassword"
                        name="newPassword"
                        placeholder="Enter new password"
                        value={passwordData.newPassword}
                        onChange={handlePasswordChange}
                        required
                    />
                    <CInputGroupText 
                        style={{ cursor: 'pointer' }}
                        onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                        <CIcon icon={showNewPassword ? cilLockUnlocked : cilLockLocked} />
                    </CInputGroupText>
                </CInputGroup>
                <small className="text-muted">Must be at least 6 characters long</small>
              </div>

              <div className="mb-3">
                <CFormLabel htmlFor="confirmPassword">
                  Confirm New Password <span className="text-danger">*</span>
                </CFormLabel>
                <CInputGroup>
                    <CFormInput
                        type={showConfirmPassword ? "text" : "password"}
                        id="confirmPassword"
                        name="confirmPassword"
                        placeholder="Confirm new password"
                        value={passwordData.confirmPassword}
                        onChange={handlePasswordChange}
                        required
                    />
                    <CInputGroupText 
                        style={{ cursor: 'pointer' }}
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                        <CIcon icon={showConfirmPassword ? cilLockUnlocked : cilLockLocked} />
                    </CInputGroupText>
                </CInputGroup>
              </div>
            </CModalBody>
            <CModalFooter>
              <CButton color="secondary" onClick={handleClosePasswordModal}>
                Cancel
              </CButton>
              <CButton color="primary" type="submit" disabled={passwordLoading}>
                {passwordLoading ? (
                  <>
                    <CSpinner size="sm" className="me-2" />
                    Changing...
                  </>
                ) : (
                  'Change Password'
                )}
              </CButton>
            </CModalFooter>
          </CForm>
        </CModal>
      </CContainer>
    </div>
  );
};

export default OrganizationDetails;