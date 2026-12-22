import React, { useState } from 'react';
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
  CFormCheck,
  CFormLabel,
} from '@coreui/react';
import {getConfig} from "../../config";
const API_BASE_URL = getConfig().API_URL;

const DynamicFieldControl = () => {
    const [error, setError] = useState(null);
    // const [formData, setFormData] = useState({
    // field1: { name: '', value: '', type: '' },
    // field2: { name: '', value: '', type: '' },
    // field3: { name: '', value: '', type: '' },
    // field4: { name: '', value: '', type: '' },
    // field5: { name: '', value: '', type: '' },
    // field6: { name: '', value: '', type: '' },
    // field7: { name: '', value: '', type: '' },
    // field8: { name: '', value: '', type: '' },
    // field9: { name: '', value: '', type: '' },
    // field10: { name: '', value: '', type: '' },
    // });
    const [formData, setFormData] = useState({
    field1: { name: '', type: '' },
    field2: { name: '', type: '' },
    field3: { name: '', type: '' },
    field4: { name: '', type: '' },
    field5: { name: '', type: '' },
    field6: { name: '', type: '' },
    field7: { name: '', type: '' },
    field8: { name: '', type: '' },
    field9: { name: '', type: '' },
    field10: { name: '', type: '' },
    });

  // Update handleChange to handle file input
  const handleChange = (e, fieldName, property) => {
    const { value } = e.target;
  
    // Update the specific field's nested property
    setFormData((prevFormData) => ({
      ...prevFormData,
      [fieldName]: {
        ...prevFormData[fieldName],
        [property]: value,
      },
    }));
  };


const [loading, setLoading] = useState(false);

const handleSubmit = async (e) => {
    e.preventDefault();
  
    // Set loading state to true
    setLoading(true);
  
    try {
      // Make POST request to the backend API using fetch
      // const response = await fetch('http://localhost:4000/api/dynamic/create', {
      // const response = await fetch('http://143.244.137.105:4000/api/dynamic/create', {
      const response = await fetch(`${API_BASE_URL}/api/dynamic/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData), // Send the entire formData object
      });
  
      // Parse the response JSON
      const data = await response.json();
      // console.log(data);
  
      // Handle successful submission
      if (response.ok && data.success) {
        alert('Dynamic fields submitted successfully!');
        // Optionally clear the form
        // setFormData({
        //   field1: { name: '', value: '', type: '' },
        //   field2: { name: '', value: '', type: '' },
        //   field3: { name: '', value: '', type: '' },
        //   field4: { name: '', value: '', type: '' },
        //   field5: { name: '', value: '', type: '' },
        //   field6: { name: '', value: '', type: '' },
        //   field7: { name: '', value: '', type: '' },
        //   field8: { name: '', value: '', type: '' },
        //   field9: { name: '', value: '', type: '' },
        //   field10: { name: '', value: '', type: '' },
        // });
        setFormData({
          field1: { name: '', type: '' },
          field2: { name: '', type: '' },
          field3: { name: '', type: '' },
          field4: { name: '', type: '' },
          field5: { name: '', type: '' },
          field6: { name: '', type: '' },
          field7: { name: '', type: '' },
          field8: { name: '', type: '' },
          field9: { name: '', type: '' },
          field10: { name: '', type: '' },
        });
      } else {
        // If submission fails, show an error message
        setError(data.message || 'Failed to submit dynamic fields');
      }
    } catch (err) {
      // Handle network or unexpected errors
      setError('An error occurred while submitting the form');
    } finally {
      // Set loading state to false
      setLoading(false);
    }
  };

    // State to manage the checkbox value
    const [isChecked, setIsChecked] = useState(false);

    // Handler to update the state when the checkbox is toggled
    const handleCheckboxChange = (event) => {
      setIsChecked(event.target.checked);
    };

  return (
    <div className="bg-body-tertiary d-flex align-items-center">
      <CContainer fluid>
        <CCard className="p-4">
          <CCardBody>
            <CForm onSubmit={handleSubmit}>
              <h1 className="text-center">Dynamic Field Control</h1>
              <p className="text-body-secondary text-center">Set Field Information</p>
              <div>
                <div  style={{display:"flex", alignItems: "center", gap:"20px"}}>
                  <h4>Field 1:</h4>
                  <CFormCheck
                    id="exampleCheckbox"
                    label="Enable"
                    checked={isChecked}
                    onChange={handleCheckboxChange}
                  />
                  {/* <CFormLabel>
                    Checkbox is {isChecked ? 'checked' : 'unchecked'}
                  </CFormLabel> */}
                </div>
                <CRow className="mb-3">
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Name</CInputGroupText>
                        <CFormInput
                        name="name"
                        value={formData.field1.name || ''}
                        onChange={(e) => handleChange(e, 'field1', 'name')}
                        placeholder="Field Name"
                        // required
                        />
                    </CInputGroup>
                    </CCol>
                    {/* <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Value</CInputGroupText>
                        <CFormInput
                        name="value"
                        value={formData.field1.value || ''}
                        onChange={(e) => handleChange(e, 'field1', 'value')}
                        placeholder="Field Value"
                        // required
                        />
                    </CInputGroup>
                    </CCol> */}
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Type</CInputGroupText>
                        <CFormInput
                        name="type"
                        value={formData.field1.type || ''}
                        onChange={(e) => handleChange(e, 'field1', 'type')}
                        placeholder="Field Type"
                        // required
                        />
                    </CInputGroup>
                    </CCol>
                </CRow>
              </div>
              <div>
                <h4>Field 2:</h4>
                <CRow className="mb-3">
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Name</CInputGroupText>
                        <CFormInput
                        name="name"
                        value={formData.field2.name || ''}
                        onChange={(e) => handleChange(e, 'field2', 'name')}
                        placeholder="Field Name"
                        // required
                        />
                    </CInputGroup>
                    </CCol>
                    {/* <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Value</CInputGroupText>
                        <CFormInput
                        name="value"
                        value={formData.field2.value || ''}
                        onChange={(e) => handleChange(e, 'field2', 'value')}
                        placeholder="Field Value"
                        // required
                        />
                    </CInputGroup>
                    </CCol> */}
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Type</CInputGroupText>
                        <CFormInput
                        name="type"
                        value={formData.field2.type || ''}
                        onChange={(e) => handleChange(e, 'field2', 'type')}
                        placeholder="Field Type"
                        // required
                        />
                    </CInputGroup>
                    </CCol>
                </CRow>
              </div>
              <div>
                <h4>Field 3:</h4>
                <CRow className="mb-3">
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Name</CInputGroupText>
                        <CFormInput
                        name="name"
                        value={formData.field3.name || ''}
                        onChange={(e) => handleChange(e, 'field3', 'name')}
                        placeholder="Field Name"
                        // required
                        />
                    </CInputGroup>
                    </CCol>
                    {/* <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Value</CInputGroupText>
                        <CFormInput
                        name="value"
                        value={formData.field3.value || ''}
                        onChange={(e) => handleChange(e, 'field3', 'value')}
                        placeholder="Field Value"
                        // required
                        />
                    </CInputGroup>
                    </CCol> */}
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Type</CInputGroupText>
                        <CFormInput
                        name="type"
                        value={formData.field3.type || ''}
                        onChange={(e) => handleChange(e, 'field3', 'type')}
                        placeholder="Field Type"
                        // required
                        />
                    </CInputGroup>
                    </CCol>
                </CRow>
              </div>
              <div>
                <h4>Field 4:</h4>
                <CRow className="mb-3">
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Name</CInputGroupText>
                        <CFormInput
                        name="name"
                        value={formData.field4.name || ''}
                        onChange={(e) => handleChange(e, 'field4', 'name')}
                        placeholder="Field Name"
                        // required
                        />
                    </CInputGroup>
                    </CCol>
                    {/* <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Value</CInputGroupText>
                        <CFormInput
                        name="value"
                        value={formData.field4.value || ''}
                        onChange={(e) => handleChange(e, 'field4', 'value')}
                        placeholder="Field Value"
                        // required
                        />
                    </CInputGroup>
                    </CCol> */}
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Type</CInputGroupText>
                        <CFormInput
                        name="type"
                        value={formData.field4.type || ''}
                        onChange={(e) => handleChange(e, 'field4', 'type')}
                        placeholder="Field Type"
                        // required
                        />
                    </CInputGroup>
                    </CCol>
                </CRow>
              </div>
              <div>
                <h4>Field 5:</h4>
                <CRow className="mb-3">
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Name</CInputGroupText>
                        <CFormInput
                        name="name"
                        value={formData.field5.name || ''}
                        onChange={(e) => handleChange(e, 'field5', 'name')}
                        placeholder="Field Name"
                        // required
                        />
                    </CInputGroup>
                    </CCol>
                    {/* <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Value</CInputGroupText>
                        <CFormInput
                        name="value"
                        value={formData.field5.value || ''}
                        onChange={(e) => handleChange(e, 'field5', 'value')}
                        placeholder="Field Value"
                        // required
                        />
                    </CInputGroup>
                    </CCol> */}
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Type</CInputGroupText>
                        <CFormInput
                        name="type"
                        value={formData.field5.type || ''}
                        onChange={(e) => handleChange(e, 'field5', 'type')}
                        placeholder="Field Type"
                        // required
                        />
                    </CInputGroup>
                    </CCol>
                </CRow>
              </div>
              <div>
                <h4>Field 6:</h4>
                <CRow className="mb-3">
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Name</CInputGroupText>
                        <CFormInput
                        name="name"
                        value={formData.field6.name || ''}
                        onChange={(e) => handleChange(e, 'field6', 'name')}
                        placeholder="Field Name"
                        // required
                        />
                    </CInputGroup>
                    </CCol>
                    {/* <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Value</CInputGroupText>
                        <CFormInput
                        name="value"
                        value={formData.field6.value || ''}
                        onChange={(e) => handleChange(e, 'field6', 'value')}
                        placeholder="Field Value"
                        // required
                        />
                    </CInputGroup>
                    </CCol> */}
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Type</CInputGroupText>
                        <CFormInput
                        name="type"
                        value={formData.field6.type || ''}
                        onChange={(e) => handleChange(e, 'field6', 'type')}
                        placeholder="Field Type"
                        // required
                        />
                    </CInputGroup>
                    </CCol>
                </CRow>
              </div>
              <div>
                <h4>Field 7:</h4>
                <CRow className="mb-3">
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Name</CInputGroupText>
                        <CFormInput
                        name="name"
                        value={formData.field7.name || ''}
                        onChange={(e) => handleChange(e, 'field7', 'name')}
                        placeholder="Field Name"
                        // required
                        />
                    </CInputGroup>
                    </CCol>
                    {/* <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Value</CInputGroupText>
                        <CFormInput
                        name="value"
                        value={formData.field7.value || ''}
                        onChange={(e) => handleChange(e, 'field7', 'value')}
                        placeholder="Field Value"
                        // required
                        />
                    </CInputGroup>
                    </CCol> */}
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Type</CInputGroupText>
                        <CFormInput
                        name="type"
                        value={formData.field7.type || ''}
                        onChange={(e) => handleChange(e, 'field7', 'type')}
                        placeholder="Field Type"
                        // required
                        />
                    </CInputGroup>
                    </CCol>
                </CRow>
              </div>
              <div>
                <h4>Field 8:</h4>
                <CRow className="mb-3">
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Name</CInputGroupText>
                        <CFormInput
                        name="name"
                        value={formData.field8.name || ''}
                        onChange={(e) => handleChange(e, 'field8', 'name')}
                        placeholder="Field Name"
                        // required
                        />
                    </CInputGroup>
                    </CCol>
                    {/* <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Value</CInputGroupText>
                        <CFormInput
                        name="value"
                        value={formData.field8.value || ''}
                        onChange={(e) => handleChange(e, 'field8', 'value')}
                        placeholder="Field Value"
                        // required
                        />
                    </CInputGroup>
                    </CCol> */}
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Type</CInputGroupText>
                        <CFormInput
                        name="type"
                        value={formData.field8.type || ''}
                        onChange={(e) => handleChange(e, 'field8', 'type')}
                        placeholder="Field Type"
                        // required
                        />
                    </CInputGroup>
                    </CCol>
                </CRow>
              </div>
              <div>
                <h4>Field 9:</h4>
                <CRow className="mb-3">
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Name</CInputGroupText>
                        <CFormInput
                        name="name"
                        value={formData.field9.name || ''}
                        onChange={(e) => handleChange(e, 'field9', 'name')}
                        placeholder="Field Name"
                        // required
                        />
                    </CInputGroup>
                    </CCol>
                    {/* <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Value</CInputGroupText>
                        <CFormInput
                        name="value"
                        value={formData.field9.value || ''}
                        onChange={(e) => handleChange(e, 'field9', 'value')}
                        placeholder="Field Value"
                        // required
                        />
                    </CInputGroup>
                    </CCol> */}
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Type</CInputGroupText>
                        <CFormInput
                        name="type"
                        value={formData.field9.type || ''}
                        onChange={(e) => handleChange(e, 'field9', 'type')}
                        placeholder="Field Type"
                        // required
                        />
                    </CInputGroup>
                    </CCol>
                </CRow>
              </div>
              <div>
                <h4>Field 10:</h4>
                <CRow className="mb-3">
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Name</CInputGroupText>
                        <CFormInput
                        name="name"
                        value={formData.field10.name || ''}
                        onChange={(e) => handleChange(e, 'field10', 'name')}
                        placeholder="Field Name"
                        // required
                        />
                    </CInputGroup>
                    </CCol>
                    {/* <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Value</CInputGroupText>
                        <CFormInput
                        name="value"
                        value={formData.field10.value || ''}
                        onChange={(e) => handleChange(e, 'field10', 'value')}
                        placeholder="Field Value"
                        // required
                        />
                    </CInputGroup>
                    </CCol> */}
                    <CCol md={4}>
                    <CInputGroup>
                        <CInputGroupText>Type</CInputGroupText>
                        <CFormInput
                        name="type"
                        value={formData.field10.type || ''}
                        onChange={(e) => handleChange(e, 'field10', 'type')}
                        placeholder="Field Type"
                        // required
                        />
                    </CInputGroup>
                    </CCol>
                </CRow>
              </div>
              {/* Add additional rows for other fields in a similar manner */}
              
              <CRow>
                <CCol>
                  <div className="text-end">
                  <CRow>
                    <CCol>
                        <div className="text-end">
                        <CButton type="submit" color="success" disabled={loading}>
                            {loading ? 'Submitting...' : 'Submit'}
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

export default DynamicFieldControl;
