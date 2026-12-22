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
import { cilBuilding, cilUser, cilFile } from '@coreui/icons';

const RegisterOrganization = () => {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);
  const [formData, setFormData] = useState({
    logo: null,
    name: '',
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

  // Categories for the dropdown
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

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    
    if (name === 'logo' && files.length > 0) {
      const file = files[0];
      setFormData({ ...formData, logo: file });
      
      // Create preview URL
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
    setTimeout(() => setToast({ ...toast, visible: false }), 3000);
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      showToast('Organization name is required', 'danger');
      return false;
    }
    if (!formData.gst.trim()) {
      showToast('GST number is required', 'danger');
      return false;
    }
    // GST validation (15 characters alphanumeric)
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let logoUrl = '';
      
      // Upload logo if exists
      if (formData.logo) {
        try {
          logoUrl = await uploadFile(formData.logo);
        } catch (uploadError) {
          showToast('Failed to upload logo', 'danger');
          setLoading(false);
          return;
        }
      }

      // Prepare payload
      const payload = {
        name: formData.name,
        gst: formData.gst,
        category: formData.category,
        address: formData.address,
        noOfUsers: parseInt(formData.noOfUsers),
        ...(logoUrl && { logo: logoUrl }),
      };

      const response = await fetch('http://143.244.137.105:4000/api/organization/create', {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        // Reset form
        setFormData({
          logo: null,
          name: '',
          gst: '',
          category: '',
          address: '',
          noOfUsers: '',
        });
        setLogoPreview(null);
        showToast('Organization registered successfully!');
      } else {
        const errorData = await response.json();
        showToast(errorData.message || 'Registration failed', 'danger');
      }
    } catch (err) {
      console.error('Error:', err);
      showToast('An error occurred. Please try again.', 'danger');
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-body-tertiary min-vh-100 d-flex align-items-center py-4">
      <CContainer>
        {/* Toast Notification */}
        <CToaster placement="top-end">
          <CToast
            visible={toast.visible}
            color={toast.color}
            autohide={3000}
            onClose={() => setToast({ ...toast, visible: false })}
          >
            <CToastHeader closeButton>
              <strong className="me-auto">Notification</strong>
            </CToastHeader>
            <CToastBody>{toast.message}</CToastBody>
          </CToast>
        </CToaster>

        <CRow className="justify-content-center">
          <CCol md={10} lg={8}>
            <CCard className="shadow-sm">
              <CCardBody className="p-4 p-md-5">
                <CForm onSubmit={handleSubmit}>
                  <h1 className="text-center mb-2">Register Organization</h1>
                  <p className="text-body-secondary text-center mb-4">
                    Enter organization details to get started
                  </p>

                  {/* Logo Upload */}
                  <div className="mb-4 text-center">
                    <CFormLabel htmlFor="logo">Organization Logo</CFormLabel>
                    <div className="d-flex flex-column align-items-center">
                      {logoPreview ? (
                        <img
                          src={logoPreview}
                          alt="Logo preview"
                          className="mb-3"
                          style={{
                            width: '120px',
                            height: '120px',
                            objectFit: 'cover',
                            borderRadius: '8px',
                            border: '2px solid #dee2e6',
                          }}
                        />
                      ) : (
                        <div
                          className="mb-3 d-flex align-items-center justify-content-center"
                          style={{
                            width: '120px',
                            height: '120px',
                            borderRadius: '8px',
                            border: '2px dashed #dee2e6',
                            backgroundColor: '#f8f9fa',
                          }}
                        >
                          <CIcon icon={cilFile} size="xl" className="text-secondary" />
                        </div>
                      )}
                      <CFormInput
                        type="file"
                        id="logo"
                        name="logo"
                        accept="image/*"
                        onChange={handleChange}
                        style={{ maxWidth: '300px' }}
                      />
                    </div>
                  </div>

                  <CRow>
                    {/* Organization Name */}
                    <CCol md={6} className="mb-3">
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
                    </CCol>

                    {/* GST Number */}
                    <CCol md={6} className="mb-3">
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
                        required
                      />
                      <small className="text-muted">15-digit GST number</small>
                    </CCol>

                    {/* Category */}
                    <CCol md={6} className="mb-3">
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

                    {/* Number of Users */}
                    <CCol md={6} className="mb-3">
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
                    </CCol>

                    {/* Address */}
                    <CCol md={12} className="mb-4">
                      <CFormLabel htmlFor="address">
                        Address <span className="text-danger">*</span>
                      </CFormLabel>
                      <CFormTextarea
                        id="address"
                        name="address"
                        rows="3"
                        placeholder="Enter complete address"
                        value={formData.address}
                        onChange={handleChange}
                        required
                      />
                    </CCol>
                  </CRow>

                  {/* Submit Button */}
                  <div className="d-grid gap-2">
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