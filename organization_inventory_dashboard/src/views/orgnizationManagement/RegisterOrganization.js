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

const RegisterOrganization = () => {
  const [loading, setLoading] = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);
  const [formData, setFormData] = useState({
    logo: null,
    name: '',
    email: '',
    gst: '',
    category: '',
    address: '',
    noOfUsers: '',
  });
  const [toast, setToast] = useState({
    visible: false,
    message: '',
    color: 'success',
  });

  const categories = [
    'Technology',
    'Healthcare',
    'Finance',
    'Education',
    'Manufacturing',
    'Retail',
    'Services',
    'Other',
  ];

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    
    if (name === 'logo' && files && files.length > 0) {
      const file = files[0];
      setFormData({ ...formData, logo: file });
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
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
      showToast('Organization name is required', 'danger');
      return false;
    }
    if (!formData.email.trim()) {
      showToast('Organization email is required', 'danger');
      return false;
    }
    if (!formData.gst.trim()) {
      showToast('GST number is required', 'danger');
      return false;
    }
    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    if (!gstRegex.test(formData.gst)) {
      showToast('Please enter a valid GST number', 'danger');
      return false;
    }
    if (!formData.category) {
      showToast('Category is required', 'danger');
      return false;
    }
    if (!formData.address.trim()) {
      showToast('Address is required', 'danger');
      return false;
    }
    if (!formData.noOfUsers || formData.noOfUsers < 1) {
      showToast('Number of users must be at least 1', 'danger');
      return false;
    }
    return true;
  };

  // const handleSubmit = async (e) => {
  //   e.preventDefault();
    
  //   if (!validateForm()) {
  //     return;
  //   }

  //   setLoading(true);

  //   try {
  //     let logoUrl = '';
      
  //     if (formData.logo) {
  //       try {
  //         logoUrl = await uploadFile(formData.logo);
  //       } catch (uploadError) {
  //         showToast('Failed to upload logo', 'danger');
  //         setLoading(false);
  //         return;
  //       }
  //     }

  //     const payload = {
  //       name: formData.name,
  //       gst: formData.gst,
  //       category: formData.category,
  //       address: formData.address,
  //       noOfUsers: parseInt(formData.noOfUsers),
  //     };

  //     if (logoUrl) {
  //       payload.logo = logoUrl;
  //     }

  //     // const response = await fetch('http://143.244.137.105:4000/api/organization/create', {
  //     const response = await fetch('http://localhost:4000/api/organizations/create', {
  //       method: 'POST',
  //       body: JSON.stringify(payload),
  //       headers: {
  //         'Content-Type': 'application/json',
  //       },
  //     });

  //     if (response.ok) {
  //       setFormData({
  //         logo: null,
  //         name: '',
  //         gst: '',
  //         category: '',
  //         address: '',
  //         noOfUsers: '',
  //       });
  //       setLogoPreview(null);
  //       showToast('Organization registered successfully!');
  //     } else {
  //       const errorData = await response.json();
  //       showToast(errorData.message || 'Registration failed', 'danger');
  //     }
  //   } catch (err) {
  //     console.error('Error:', err);
  //     showToast('An error occurred. Please try again.', 'danger');
  //   } finally {
  //     setLoading(false);
  //   }
  // };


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
      formDataToSend.append('gst', formData.gst);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('address', formData.address);
      formDataToSend.append('noOfUsers', formData.noOfUsers);
      
      // Append the logo file if it exists - MUST be the actual File object
      if (formData.logo && formData.logo instanceof File) {
        formDataToSend.append('logo', formData.logo, formData.logo.name);
        console.log('Logo file attached:', formData.logo.name);
      } else {
        console.log('No logo file to upload');
      }

      console.log('Sending FormData...');

      // const response = await fetch('http://143.244.137.105:4000/api/organization/create', {
      const response = await fetch('http://localhost:4000/api/organizations/create', {
        method: 'POST',
        body: formDataToSend,
        // Don't set Content-Type header - browser will set it automatically with boundary
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Success:', result);
        setFormData({
          logo: null,
          name: '',
          email: '',
          gst: '',
          category: '',
          address: '',
          noOfUsers: '',
        });
        setLogoPreview(null);
        // Reset file input
        const fileInput = document.getElementById('logo');
        if (fileInput) fileInput.value = '';
        
        showToast('Organization registered successfully!');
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
                <h3 className="text-center mb-2">Register Organization</h3>
                <p className="text-body-secondary text-center mb-3">
                  Enter organization details to get started
                </p>

                <CForm onSubmit={handleSubmit}>
                  <CRow>
                    {/* Left Side - Logo Upload */}
                    <CCol md={4} className="mb-4 mb-md-0">
                      <div className="d-flex flex-column align-items-center">
                        <CFormLabel htmlFor="logo" className="mb-3 fw-semibold">
                          Organization Logo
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
                          {logoPreview ? (
                            <img
                              src={logoPreview}
                              alt="Logo preview"
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                              }}
                            />
                          ) : (
                            <div className="text-center">
                              <CIcon icon={cilImage} size="3xl" className="text-secondary mb-2" />
                              <p className="text-muted small mb-0">Upload Logo</p>
                            </div>
                          )}
                        </div>
                        <CFormInput
                          type="file"
                          id="logo"
                          name="logo"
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
                        {/* Organization Name */}
                        {/* <CCol xs={12} className="mb-3">
                          <CFormLabel htmlFor="name">
                            Organization Name <span className="text-danger">*</span>
                          </CFormLabel>
                          <CInputGroup>
                            <CInputGroupText>
                              <CIcon icon={cilBuilding} />
                            </CInputGroupText>
                            <CFormInput
                              type="text"
                              id="name"
                              name="name"
                              placeholder="Enter organization name"
                              value={formData.name}
                              onChange={handleChange}
                              required
                            />
                          </CInputGroup>
                        </CCol> */}

                        {/* GST Number */}
                        <CCol md={6} className="mb-3">
                          <CFormLabel htmlFor="name">
                            Organization Name <span className="text-danger">*</span>
                          </CFormLabel>
                          <CFormInput
                            type="text"
                            id="name"
                            name="name"
                            placeholder="Enter organization name"
                            value={formData.name}
                            onChange={handleChange}
                            maxLength={15}
                            required
                          />
                        </CCol>

                        <CCol md={6} className="mb-3">
                          <CFormLabel htmlFor="name">
                            Organization Email <span className="text-danger">*</span>
                          </CFormLabel>
                          <CFormInput
                            type="email"
                            id="email"
                            name="email"
                            placeholder="Enter organization email"
                            value={formData.email}
                            onChange={handleChange}
                            maxLength={15}
                            required
                          />
                        </CCol>

                        <CCol md={4} className="mb-3">
                          <CFormLabel htmlFor="gst">
                            GST Number <span className="text-danger">*</span>
                          </CFormLabel>
                          <CFormInput
                            type="text"
                            id="gst"
                            name="gst"
                            placeholder="22AAAAA0000A1Z5"
                            value={formData.gst}
                            onChange={handleChange}
                            maxLength={15}
                            style={{ textTransform: 'uppercase' }}
                            required
                          />
                          <small className="text-muted">15-character GST number</small>
                        </CCol>

                        {/* Category */}
                        <CCol md={4} className="mb-3">
                          <CFormLabel htmlFor="category">
                            Category <span className="text-danger">*</span>
                          </CFormLabel>
                          <CFormSelect
                            id="category"
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            required
                          >
                            <option value="">Select category</option>
                            {categories.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </CFormSelect>
                        </CCol>

                        <CCol md={4} className="mb-3">
                          <CFormLabel htmlFor="category">
                            Number of Users <span className="text-danger">*</span>
                          </CFormLabel>
                          <CInputGroup>
                            <CInputGroupText>
                              <CIcon icon={cilUser} />
                            </CInputGroupText>
                            <CFormInput
                              type="number"
                              id="noOfUsers"
                              name="noOfUsers"
                              placeholder="Enter number of users"
                              value={formData.noOfUsers}
                              onChange={handleChange}
                              min="1"
                              required
                            />
                          </CInputGroup>
                        </CCol>

                        {/* Number of Users */}
                        {/* <CCol xs={12} className="mb-3">
                          <CFormLabel htmlFor="noOfUsers">
                            Number of Users <span className="text-danger">*</span>
                          </CFormLabel>
                          <CInputGroup>
                            <CInputGroupText>
                              <CIcon icon={cilUser} />
                            </CInputGroupText>
                            <CFormInput
                              type="number"
                              id="noOfUsers"
                              name="noOfUsers"
                              placeholder="Enter number of users"
                              value={formData.noOfUsers}
                              onChange={handleChange}
                              min="1"
                              required
                            />
                          </CInputGroup>
                        </CCol> */}

                        {/* Address */}
                        <CCol xs={12} className="mb-3">
                          <CFormLabel htmlFor="address">
                            Address <span className="text-danger">*</span>
                          </CFormLabel>
                          <CFormTextarea
                            id="address"
                            name="address"
                            rows="2"
                            placeholder="Enter complete address"
                            value={formData.address}
                            onChange={handleChange}
                            required
                          />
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
                            'Register Organization'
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

export default RegisterOrganization;