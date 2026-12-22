import React, { useState } from 'react';
import { uploadFile } from '../../utils/uploadFile';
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

const RegisterOrgUser = () => {
  const [loading, setLoading] = useState(false);
  const [profilePicPreview, setprofilePicPreview] = useState(null);
  const [formData, setFormData] = useState({
    profilePic: null,
    name: '',
    email: '',
    role: '',
    phoneNo: '',
    // gst: '',
    // category: '',
    // address: '',
  });
  const [toast, setToast] = useState({
    visible: false,
    message: '',
    color: 'success',
  });

  const roles = [
    'admin',
    'user',
    'org-admin',
  ];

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
      showToast('Name is required', 'danger');
      return false;
    }
    if (!formData.email.trim()) {
      showToast('User email is required', 'danger');
      return false;
    }
    if (!formData.password?.trim()) {
      showToast('Password is required', 'danger');
      return false;
    }
    // if (!formData.gst.trim()) {
    //   showToast('GST number is required', 'danger');
    //   return false;
    // }
    // const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    // if (!gstRegex.test(formData.gst)) {
    //   showToast('Please enter a valid GST number', 'danger');
    //   return false;
    // }
    if (!formData.role) {
      showToast('Role is required', 'danger');
      return false;
    }
    // if (!formData.address.trim()) {
    //   showToast('Address is required', 'danger');
    //   return false;
    // }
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
      // Create FormData object to send file and data together
      const formDataToSend = new FormData();
      
      // Append other form fields FIRST
      formDataToSend.append('name', formData.name);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('password', formData.password);
      // formDataToSend.append('gst', formData.gst);
      // formDataToSend.append('role', formData.category);
      formDataToSend.append('role', formData.role);
      // formDataToSend.append('address', formData.address);
      formDataToSend.append('phoneNo', formData.phoneNo);
      
      // Append the profilePic file if it exists - MUST be the actual File object
      if (formData.profilePic && formData.profilePic instanceof File) {
        formDataToSend.append('profilePic', formData.profilePic, formData.profilePic.name);
        console.log('profilePic file attached:', formData.profilePic.name);
      } else {
        console.log('No profilePic file to upload');
      }

      console.log('Sending FormData...');

      const response = await fetch(`${getConfig().API_URL}/users/create`, {
        method: 'POST',
        body: formDataToSend,
        // Don't set Content-Type header - browser will set it automatically with boundary
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Success:', result);
        setFormData({
          profilePic: null,
          name: '',
          email: '',
          role: '',
          phoneNo: '',
        });
        setprofilePicPreview(null);
        // Reset file input
        const fileInput = document.getElementById('profilePic');
        if (fileInput) fileInput.value = '';
        
        showToast('User registered successfully!');
      } else {
        const errorData = await response.json();
        showToast(errorData.message || 'Registration failed', 'danger');
      }
    } catch (err) {
      console.error('Error:', err);
      showToast('An error occurred. Please try again.', 'danger');
    } finally {
      setLoading(false);
    }
  };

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
                <h3 className="text-center mb-2">Register User</h3>
                <p className="text-body-secondary text-center mb-3">
                  Enter user details to get started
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
                            maxWidth: '145px',
                            height: '145px',
                            borderRadius: '12px',
                            border: '2px dashed #d8dbe0',
                            backgroundColor: '#f8f9fa',
                            overflow: 'hidden',
                          }}
                        >
                          {profilePicPreview ? (
                            <img
                              src={profilePicPreview}
                              alt="profilePic preview"
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                              }}
                            />
                          ) : (
                            <div className="text-center">
                              <CIcon icon={cilImage} size="3xl" className="text-secondary mb-2" />
                              <p className="text-muted small mb-0">Upload profilePic</p>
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
                          Recommended: Square image, max 5MB
                        </small>
                      </div>
                    </CCol>

                    {/* Right Side - Form Fields */}
                    <CCol md={8}>
                      <CRow>
                        {/* GST Number */}
                        <CCol md={12} className="mb-3">
                          <CFormLabel htmlFor="name">
                            Name <span className="text-danger">*</span>
                          </CFormLabel>
                          <CFormInput
                            type="text"
                            id="name"
                            name="name"
                            placeholder="Enter name"
                            value={formData.name}
                            onChange={handleChange}
                            // maxLength={15}
                            required
                          />
                        </CCol>

                        <CCol md={12} className="mb-3">
                          <CFormLabel htmlFor="name">
                            Email <span className="text-danger">*</span>
                          </CFormLabel>
                          <CFormInput
                            type="email"
                            id="email"
                            name="email"
                            placeholder="Enter email"
                            value={formData.email}
                            onChange={handleChange}
                            // maxLength={15}
                            required
                          />
                        </CCol>
                        <CCol md={12} className="mb-3">
                          <CFormLabel htmlFor="name">
                            Password <span className="text-danger">*</span>
                          </CFormLabel>
                          <CFormInput
                            type="password"
                            id="password"
                            name="password"
                            placeholder="Enter Password"
                            value={formData.password}
                            onChange={handleChange}
                            // maxLength={15}
                            required
                          />
                        </CCol>

                        {/*  */}

                        {/* Category */}
                        <CCol md={6} className="mb-3">
                          <CFormLabel htmlFor="role">
                            Role <span className="text-danger">*</span>
                          </CFormLabel>
                          <CFormSelect
                            id="role"
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            required
                          >
                            <option value="">Select role</option>
                            {roles.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </CFormSelect>
                        </CCol>

                        <CCol md={6} className="mb-3">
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
                              placeholder="Enter Phone Number"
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

                  {/* Submit Button */}
                  <CRow className="mt-4">
                    <CCol xs={12}>
                      <div className="d-grid">
                        <CButton
                          color="primary"
                          type="submit"
                          disabled={loading}
                          size="lg"
                        >
                          {loading ? (
                            <>
                              <CSpinner size="sm" className="me-2" />
                              Registering...
                            </>
                          ) : (
                            'Register User'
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

export default RegisterOrgUser;