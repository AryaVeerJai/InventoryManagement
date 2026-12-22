import React, { useEffect, useState } from 'react';
import { uploadFile } from '../../utils/uploadFile';
import {
  CButton,
  CCard,
  CCardBody,
  CCol,
  CContainer,
  CForm,
  CFormInput,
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

const RegisterOrganization = () => {
      const [error, setError] = useState(null);
      const [loading, setLoading] = useState(false);
      const [fetching, setFetching] = useState(true); // State for initial data fetch
      const [dynamicField, setDynamicField] = useState()
      const [formData, setFormData] = useState({});
      const [toast, setToast] = useState({
        visible: false,
        message: '',
        color: 'success', // or 'danger' for errors
      });

    // Update handleChange to handle file input
    const handleChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'image' && files.length > 0) {
            setFormData({ ...formData, image: files[0] }); // Temporarily store the file
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };
  
    const showToast = (message, color = 'success') => {
      setToast({ visible: true, message, color });
      setTimeout(() => setToast({ ...toast, visible: false }), 3000);
    };

  const handleSubmit = async(e) => {
    e.preventDefault();
    // console.log('Form data submitted:', formData);
    // Add logic for API call to submit the data

      // Prepare payload - only the user-entered values
  const payload = {};
  Object.keys(formData).forEach(field => {
    if (formData[field] !== '') { // Only include non-empty fields
      payload[field] = formData[field];
    }
  });

  try {
    // console.log(payload)
    // const response = await fetch('http://localhost:4000/api/dynamicpart/create', {
    const response = await fetch('http://143.244.137.105:4000/api/dynamicpart/create', {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'application/json'
      }
    });
    console.log(response)
    // Clear form data after successful submission
    if (response.ok) {
      // Create a new empty formData object with all possible fields set to empty string
      const resetFormData = {};
      for (let i = 1; i <= 10; i++) {
        resetFormData[`field${i}`] = '';
      }
      setFormData(resetFormData);
      showToast('Data submitted successfully!');
    } else {
      const errorData = await response.json();
      showToast(errorData.message || 'Submission failed', 'danger');
    }
    // Handle response...
  } catch (err) {
    // Handle error
  }
  };

    // Display a loading spinner while fetching data
    if (fetching) {
      return (
        <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
          <CSpinner color="primary" />
        </div>
      );
    }

  return (
    <div className="bg-body-tertiary d-flex align-items-center">
      <CContainer fluid>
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
        <CCard className="p-4">
          <CCardBody>
            <CForm onSubmit={handleSubmit}>
              <h1 className="text-center">Register Organization</h1>
              <p className="text-body-secondary text-center">Enter orgnization details</p>
            </CForm>
          </CCardBody>
        </CCard>
      </CContainer>
    </div>
  );
};

export default RegisterOrganization;
