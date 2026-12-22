import React, { useState, useEffect } from 'react';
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
  CFormCheck,
  CSpinner,
  CFormSelect,
} from '@coreui/react';
import {getConfig} from "../../config";
const API_BASE_URL = getConfig().API_URL;
// const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;


const DynamicFieldControl = () => {
  const DYNAMIC_PART_MODEL = import.meta.env.VITE_DYNAMIC_PART_MODEL;
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true); // State for initial data fetch

  // Initialize formData with an `enabled` property for each field
  const [formData, setFormData] = useState({
    field1: { name: '', type: '', enabled: false },
    field2: { name: '', type: '', enabled: false },
    field3: { name: '', type: '', enabled: false },
    field4: { name: '', type: '', enabled: false },
    field5: { name: '', type: '', enabled: false },
    field6: { name: '', type: '', enabled: false },
    field7: { name: '', type: '', enabled: false },
    field8: { name: '', type: '', enabled: false },
    field9: { name: '', type: '', enabled: false },
    field10: { name: '', type: '', enabled: false },
  });

  // Fetch saved data from the backend on component mount
  useEffect(() => {
    const fetchSavedData = async () => {
      try {
        // const response = await fetch(`http://localhost:4000/api/dynamic/${DYNAMIC_PART_MODEL}`); // Replace with your API endpoint
        const response = await fetch(`${API_BASE_URL}/api/dynamic/${DYNAMIC_PART_MODEL}`); // Replace with your API endpoint
        // const response = await fetch('http://localhost:4000/api/dynamic/67d92f257b0c9a40f74ffdd8');
        // const response = await fetch('http://143.244.137.105:4000/api/dynamic/67d92f257b0c9a40f74ffdd8'); // Replace with your API endpoint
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
          setFormData(transformedData);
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

  // Handle input changes for name, type, and enabled status
  const handleChange = (e, fieldName, property) => {
    const { value, checked, type } = e.target;
    const newValue = type === 'checkbox' ? checked : value;

    setFormData((prevFormData) => ({
      ...prevFormData,
      [fieldName]: {
        ...prevFormData[fieldName],
        [property]: newValue,
      },
    }));
  };

//   // Handle form submission
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError(null);

//     try {
//       const response = await fetch('http://localhost:4000/api/dynamic/67d92f257b0c9a40f74ffdd8/update-field', {
//         method: 'PUT',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify(formData),
//       });

//       const data = await response.json();
//       console.log(data);

//       if (response.ok && data.success) {
//         alert('Dynamic fields submitted successfully!');
//         // Optionally reset form data
//         setFormData({
//           field1: { name: '', type: '', enabled: false },
//           field2: { name: '', type: '', enabled: false },
//           field3: { name: '', type: '', enabled: false },
//           field4: { name: '', type: '', enabled: false },
//           field5: { name: '', type: '', enabled: false },
//           field6: { name: '', type: '', enabled: false },
//           field7: { name: '', type: '', enabled: false },
//           field8: { name: '', type: '', enabled: false },
//           field9: { name: '', type: '', enabled: false },
//           field10: { name: '', type: '', enabled: false },
//         });
//       } else {
//         setError(data.message || 'Failed to submit dynamic fields');
//       }
//     } catch (err) {
//       setError('An error occurred while submitting the form');
//     } finally {
//       setLoading(false);
//     }
//   };

const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
  
    try {
      // const response = await fetch(`http://localhost:4000/api/dynamic/${DYNAMIC_PART_MODEL}/update-field`, {
      const response = await fetch(`${API_BASE_URL}/api/dynamic/${DYNAMIC_PART_MODEL}/update-field`, {
      // const response = await fetch(`http://localhost:4000/api/dynamic/67d92f257b0c9a40f74ffdd8/update-field`, {
      // const response = await fetch(`http://143.244.137.105:4000/api/dynamic/67d92f257b0c9a40f74ffdd8/update-field`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ formData }), // Send the entire formData object
      });
  
      const data = await response.json();
      // console.log(data);
  
      if (response.ok && data.success) {
        alert('Dynamic fields updated successfully!');
      } else {
        setError(data.message || 'Failed to update dynamic fields');
      }
    } catch (err) {
      setError('An error occurred while updating the form');
    } finally {
      setLoading(false);
    }
  };

  // Reusable component for rendering a field
  const renderField = (fieldName, label) => {
    const field = formData[fieldName];
    return (
      <div key={fieldName}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <h4>{label}:</h4>
          <CFormCheck
            id={`${fieldName}-enabled`}
            label="Enable"
            checked={field.enabled}
            onChange={(e) => handleChange(e, fieldName, 'enabled')}
          />
        </div>
        <CRow className="mb-3">
          <CCol md={4}>
            <CInputGroup>
              <CInputGroupText>Name</CInputGroupText>
              <CFormInput
                name="name"
                value={field.name}
                onChange={(e) => handleChange(e, fieldName, 'name')}
                placeholder="Field Name"
                disabled={!field.enabled}
              />
            </CInputGroup>
          </CCol>
          <CCol md={4}>
            <CInputGroup>
              <CInputGroupText>Type</CInputGroupText>
              {/* <CFormInput
                name="type"
                value={field.type}
                onChange={(e) => handleChange(e, fieldName, 'type')}
                placeholder="Field Type"
                disabled={!field.enabled}
              /> */}
                <CFormSelect
                  name="type"
                  value={field.type}
                  onChange={(e) => handleChange(e, fieldName, 'type')}
                  disabled={!field.enabled}
                  options={[
                    { label: 'Select field type', value: '' }, // Optional placeholder
                    { label: 'String', value: 'string' },
                    { label: 'Number', value: 'number' },
                    // Add more options as needed
                  ]}
                />
            </CInputGroup>
          </CCol>
        </CRow>
      </div>
    );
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
        <CCard className="p-4">
          <CCardBody>
            <CForm onSubmit={handleSubmit}>
              <h1 className="text-center">Dynamic Field Control</h1>
              <p className="text-body-secondary text-center">Set Field Information</p>

              {/* Render fields dynamically */}
              {Object.keys(formData).map((fieldName, index) =>
                renderField(fieldName, `Field ${index + 1}`)
              )}

              {/* Display error message */}
              {error && <div className="text-danger mb-3">{error}</div>}

              {/* Submit button */}
              <CRow>
                <CCol>
                  <div className="text-end">
                    <CButton type="submit" color="success" disabled={loading}>
                      {loading ? (
                        <>
                          <CSpinner size="sm" /> Submitting...
                        </>
                      ) : (
                        'Submit'
                      )}
                    </CButton>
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

export default DynamicFieldControl;