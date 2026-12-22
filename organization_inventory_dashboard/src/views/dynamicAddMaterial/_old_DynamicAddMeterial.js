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
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const DynamicAddMeterial = () => {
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

    // Fetch saved data from the backend on component mount
    useEffect(() => {
      const fetchSavedData = async () => {
        try {
          // const response = await fetch('http://localhost:4000/api/dynamic/67d92f257b0c9a40f74ffdd8'); // Replace with your API endpoint
          // const response = await fetch('http://143.244.137.105:4000/api/dynamic/67d92f257b0c9a40f74ffdd8'); // Replace with your API endpoint
          const response = await fetch(`${API_BASE_URL}/api/dynamic/67d92f257b0c9a40f74ffdd8`); // Replace with your API endpoint
          const data = await response.json();
  
          if (response.ok) {
            // Dynamically transform the backend data to match the formData structure
            const transformedData = {};
            for (let i = 1; i <= 10; i++) {
              const fieldKey = `field${i}`;
              transformedData[fieldKey] = {
                name: data[fieldKey]?.name || '',
                type: data[fieldKey]?.type || '',
                enabled: data[fieldKey]?.enabled || false,
              };
            }
  
            // Update formData with the transformed data
            setDynamicField(transformedData);
          } else {
            setError(data.message || 'Failed to fetch saved data');
          }
        } catch (err) {
          setError('An error occurred while fetching saved data');
        } finally {
          setFetching(false); // Set fetching to false after the data is fetched
        }
      };
  
      fetchSavedData();

    }, []); // Empty dependency array ensures this runs only once on mount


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
    // const response = await fetch('http://143.244.137.105:4000/api/dynamicpart/create', {
    const response = await fetch(`${API_BASE_URL}/api/dynamicpart/create`, {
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


  // console.log(dynamicField)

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
              <h1 className="text-center">Dynamic Material Form</h1>
              <p className="text-body-secondary text-center">Enter material details</p>

              <CRow className="mb-3">
                {
                    dynamicField?.field1?.enabled && 
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>{dynamicField?.field1?.name}</CInputGroupText>
                        <CFormInput
                        name="field1"
                        value={formData.field1}
                        type={dynamicField?.field1?.type}
                        onChange={handleChange}
                        // placeholder="WIN"
                        required
                        />
                    </CInputGroup>
                    </CCol>
                }
                {
                    dynamicField?.field2?.enabled &&
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>{dynamicField?.field2?.name}</CInputGroupText>
                        <CFormInput
                        name="field2"
                        value={formData.field2}
                        type={dynamicField?.field2?.type}
                        onChange={handleChange}
                        // placeholder="Part Number"
                        required
                        />
                    </CInputGroup>
                    </CCol>
                }
                {
                    dynamicField?.field3?.enabled &&
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>{dynamicField?.field3?.name}</CInputGroupText>
                        <CFormInput
                        name="field3"
                        value={formData.field3}
                        type={dynamicField?.field3?.type}
                        onChange={handleChange}
                        // placeholder="Manufacturer Name"
                        required
                        />
                    </CInputGroup>
                    </CCol>
                }
              </CRow>

              <CRow className="mb-3">
                {
                    dynamicField?.field4?.enabled &&
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>{dynamicField?.field4?.name}</CInputGroupText>
                        <CFormInput
                        name="field4"
                        value={formData.field4}
                        type={dynamicField?.field4?.type}
                        onChange={handleChange}
                        // placeholder="Part Name"
                        required
                        />
                    </CInputGroup>
                    </CCol>
                }
                {
                    dynamicField?.field5?.enabled &&
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>{dynamicField?.field5?.name}</CInputGroupText>
                        <CFormInput
                        name="field5"
                        value={formData.field5}
                        type={dynamicField?.field5?.type}
                        onChange={handleChange}
                        // placeholder="Value"
                        />
                    </CInputGroup>
                    </CCol>
                }
                {
                    dynamicField?.field6?.enabled &&
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>{dynamicField?.field6?.name}</CInputGroupText>
                        <CFormInput
                        name="field6"
                        value={formData.field6}
                        type={dynamicField?.field6?.type}
                        onChange={handleChange}
                        // placeholder="Package Case"
                        />
                    </CInputGroup>
                    </CCol>
                }
              </CRow>

              <CRow className="mb-3">
                { dynamicField?.field7?.enabled &&
                <CCol md={4}>
                <CInputGroup>
                    <CInputGroupText>Upload Image</CInputGroupText>
                    <CFormInput
                      name="field7"
                      value={formData.field7}
                      type={dynamicField?.field7?.type}
                      onChange={handleChange}
                    //   placeholder="Price for 1 unit"
                    />
                    {/* <CFormInput
                        type="file"
                        name="image"
                        onChange={handleChange}
                        // placeholder="Upload Image"
                    /> */}
                </CInputGroup>
                </CCol>}
                { dynamicField?.field8?.enabled &&
                <CCol md={4}>
                  <CInputGroup>
                    <CInputGroupText>Price 1 INR</CInputGroupText>
                    <CFormInput
                      name="field8"
                      value={formData.field8}
                      type={dynamicField?.field8?.type}
                      onChange={handleChange}
                    //   placeholder="Price for 1 unit"
                    />
                  </CInputGroup>
                </CCol>}
                { dynamicField?.field9?.enabled &&
                <CCol md={4}>
                  <CInputGroup>
                    <CInputGroupText>{dynamicField?.field9?.name}</CInputGroupText>
                    <CFormInput
                      name="field9"
                      value={formData.field9}
                      type={dynamicField?.field9?.type}
                      onChange={handleChange}
                    //   placeholder="Price for 10 units"
                    />
                  </CInputGroup>
                </CCol>}
              </CRow>

              <CRow className="mb-3">
                {
                    dynamicField?.field10?.enabled &&
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Footprint Details</CInputGroupText>
                        <CFormInput
                        name="field10"
                        value={formData.field10}
                        onChange={handleChange}
                        // placeholder="Footprint Details"
                        />
                    </CInputGroup>
                    </CCol>
                }
              </CRow>
              {/* Add additional rows for other fields in a similar manner */}
              <CRow>
                <CCol>
                  <div className="text-end">
                  <CRow>
                    <CCol>
                        <div className="text-end">
                        <CButton type="submit" color="success" disabled={fetching}>
                            {fetching ? 'Submitting...' : 'Submit'}
                        </CButton>
                        </div>
                    </CCol>
                    </CRow>
                  </div>
                </CCol>
              </CRow>
            </CForm>
          </CCardBody>
        </CCard>
      </CContainer>
    </div>
  );
};

export default DynamicAddMeterial;
