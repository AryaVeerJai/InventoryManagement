import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  CButton,
  CCard,
  CCardBody,
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CInputGroup,
  CInputGroupText,
  CRow,
  CFormTextarea,
  CSpinner,
  CToaster,
  CToast,
  CToastHeader,
  CToastBody,
} from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilBuilding, cilUser, cilImage } from '@coreui/icons';
// const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
import { getConfig } from "../../config";
import { api } from "../../services/api";

const EditOrgUser = () => {
  const { userId } = useParams(); // Get User ID from URL
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [profilePicPreview, setprofilePicPreview] = useState(null);
  const [existingprofilePic, setExistingprofilePic] = useState(null);
  const [formData, setFormData] = useState({
    profilePic: null,
    name: '',
    email: '',
    role: '',
    phoneNo: '',
  });
  const [toast, setToast] = useState({
    visible: false,
    message: '',
    color: 'success',
  });

  const categories = [
    'admin',
    'user',
    'org-admin'
  ];

  // Fetch user data on component mount
  useEffect(() => {
    fetchUserData();
  }, [userId]);

  const fetchUserData = async () => {
    try {
      const response = await fetch(`${getConfig().API_URL}/users/${userId}`);
      
      if (response.ok) {
        const data = await response.json();
        const orgData = data.data || data;
        console.log(orgData)
        
        setFormData({
          profilePic: null,
          name: orgData.name || '',
          email: orgData.email || '',
          role: orgData.role || '',
          phoneNo: orgData.phoneNo || '',
        });

        // Set existing profilePic for preview
        if (orgData.profilePic) {
          setExistingprofilePic(orgData.profilePic);
          setprofilePicPreview(`${getConfig().API_URL}${orgData.profilePic}`);
        }
      } else {
        showToast('Failed to fetch user data', 'danger');
      }
    } catch (error) {
      console.error('Error fetching user:', error);
      showToast('Error loading user data', 'danger');
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    
    if (name === 'profilePic' && files && files.length > 0) {
      const file = files[0];
      setFormData({ ...formData, profilePic: file });
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setprofilePicPreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const showToast = (message, color = 'success') => {
    setToast({ visible: true, message, color });
    setTimeout(() => setToast({ visible: false, message: '', color: 'success' }), 3000);
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      showToast('User name is required', 'danger');
      return false;
    }
    if (!formData.email.trim()) {
      showToast('User email is required', 'danger');
      return false;
    }
    if (!formData.role) {
      showToast('role is required', 'danger');
      return false;
    }
    if (!formData.phoneNo || formData.phoneNo < 1) {
      showToast('Number of users must be at least 1', 'danger');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const formDataToSend = new FormData();
      
      formDataToSend.append('name', formData.name);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('role', formData.role);
      formDataToSend.append('phoneNo', formData.phoneNo);
      
      // Only append profilePic if a new file was selected
      if (formData.profilePic && formData.profilePic instanceof File) {
        formDataToSend.append('profilePic', formData.profilePic, formData.profilePic.name);
        console.log('New profilePic file attached:', formData.profilePic.name);
      } else {
        console.log('No new profilePic file - keeping existing');
      }
      console.log(formDataToSend)
      console.log('Updating User...');

      const response = await fetch(`${getConfig().API_URL}/users/${userId}/update`, {
        method: 'PUT',
        body: formDataToSend,
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Success:', result);
        showToast('User updated successfully!');
        
        // Redirect to user list after 2 seconds
        setTimeout(() => {
          navigate('/org-user-manage'); // Update this path as needed
        }, 2000);
      } else {
        const errorData = await response.json();
        showToast(errorData.message || 'Update failed', 'danger');
      }
    } catch (err) {
      console.error('Error:', err);
      showToast('An error occurred. Please try again.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/org-user-manage'); // Update this path as needed
  };

  // Display loading spinner while fetching data
  if (fetching) {
    return (
      <div className="bg-body-tertiary min-vh-100 d-flex justify-content-center align-items-center">
        <CSpinner color="primary" size="lg" />
      </div>
    );
  }

  return (
    <div className="bg-body-tertiary d-flex align-items-center">
      <CContainer>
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
          <CCol md={10} lg={10} xl={12}>
            <CCard className="shadow-sm">
              <CCardBody className="px-4 px-md-5">
                <h3 className="text-center mb-2">Edit User</h3>
                <p className="text-body-secondary text-center mb-3">
                  Update user details
                </p>

                <CForm onSubmit={handleSubmit}>
                  <CRow>
                    {/* Left Side - profilePic Upload */}
                    <CCol md={4} className="mb-4 mb-md-0">
                      <div className="d-flex flex-column align-items-center">
                        <CFormLabel htmlFor="profilePic" className="mb-3 fw-semibold">
                          User Image
                        </CFormLabel>
                        <div
                          className="mb-3 d-flex align-items-center justify-content-center position-relative"
                          style={{
                            width: '100%',
                            maxWidth: '180px',
                            height: '180px',
                            borderRadius: '12px',
                            border: '2px dashed #d8dbe0',
                            backgroundColor: '#f8f9fa',
                            overflow: 'hidden',
                          }}
                        >
                          {profilePicPreview ? (
                            <img
                              src={profilePicPreview}
                              alt="User image preview"
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                              }}
                            />
                          ) : (
                            <div className="text-center">
                              <CIcon icon={cilImage} size="3xl" className="text-secondary mb-2" />
                              <p className="text-muted small mb-0">Upload Image</p>
                            </div>
                          )}
                        </div>
                        <CFormInput
                          type="file"
                          id="profilePic"
                          name="profilePic"
                          accept="image/*"
                          onChange={handleChange}
                          className="w-100"
                          style={{ maxWidth: '250px' }}
                        />
                        <small className="text-muted mt-2 text-center">
                          {existingprofilePic ? 'Upload new Image to replace existing' : 'Recommended: Square image, max 5MB'}
                        </small>
                      </div>
                    </CCol>

                    {/* Right Side - Form Fields */}
                    <CCol md={8}>
                      <CRow>
                        {/* User Name */}
                        <CCol xs={12} className="mb-3">
                          <CFormLabel htmlFor="name">
                            Name <span className="text-danger">*</span>
                          </CFormLabel>
                          <CInputGroup>
                            <CInputGroupText>
                              <CIcon icon={cilBuilding} />
                            </CInputGroupText>
                            <CFormInput
                              type="text"
                              id="name"
                              name="name"
                              placeholder="Enter User name"
                              value={formData.name}
                              onChange={handleChange}
                              required
                            />
                          </CInputGroup>
                        </CCol>

                        {/* User Email */}
                        <CCol xs={12} className="mb-3">
                          <CFormLabel htmlFor="name">
                            Email <span className="text-danger">*</span>
                          </CFormLabel>
                          <CInputGroup>
                            <CInputGroupText>
                              <CIcon icon={cilUser} />
                            </CInputGroupText>
                            <CFormInput
                              type="email"
                              id="email"
                              name="email"
                              placeholder="Enter User email"
                              value={formData.email}
                              onChange={handleChange}
                              required
                            />
                          </CInputGroup>
                        </CCol>
                        {/* <CCol xs={12} className="mb-3">
                          <CFormLabel htmlFor="name">
                            Password <span className="text-danger">*</span>
                          </CFormLabel>
                          <CInputGroup>
                            <CInputGroupText>
                              <CIcon icon={cilUser} />
                            </CInputGroupText>
                            <CFormInput
                              type="email"
                              id="email"
                              name="email"
                              placeholder="Enter User Password"
                              value={formData.password}
                              onChange={handleChange}
                              required
                            />
                          </CInputGroup>
                          </CCol> */}

                        {/* role */}
                        <CCol md={6} className="mb-3">
                          <CFormLabel htmlFor="role">
                            role <span className="text-danger">*</span>
                          </CFormLabel>
                          <CFormSelect
                            id="role"
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            required
                          >
                            <option value="">Select Role</option>
                            {categories.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </CFormSelect>
                        </CCol>

                        {/* Number of Users */}
                        <CCol xs={6} className="mb-3">
                          <CFormLabel htmlFor="phoneNo">
                            Phone Number <span className="text-danger">*</span>
                          </CFormLabel>
                          <CInputGroup>
                            <CInputGroupText>
                              <CIcon icon={cilUser} />
                            </CInputGroupText>
                            <CFormInput
                              type="number"
                              id="phoneNo"
                              name="phoneNo"
                              placeholder="Enter number of users"
                              value={formData.phoneNo}
                              onChange={handleChange}
                              min="1"
                              required
                            />
                          </CInputGroup>
                        </CCol>
                      </CRow>
                    </CCol>
                  </CRow>

                  {/* Action Buttons */}
                  <CRow className="mt-4">
                    <CCol xs={12}>
                      <div className="d-grid gap-2 d-md-flex justify-content-md-end">
                        <CButton
                          color="secondary"
                          onClick={handleCancel}
                          disabled={loading}
                          className="me-md-2"
                        >
                          Cancel
                        </CButton>
                        <CButton
                          color="primary"
                          type="submit"
                          disabled={loading}
                        >
                          {loading ? (
                            <>
                              <CSpinner size="sm" className="me-2" />
                              Updating...
                            </>
                          ) : (
                            'Update User'
                          )}
                        </CButton>
                      </div>
                    </CCol>
                  </CRow>
                </CForm>
              </CCardBody>
            </CCard>
          </CCol>
        </CRow>
      </CContainer>
    </div>
  );
};

export default EditOrgUser;