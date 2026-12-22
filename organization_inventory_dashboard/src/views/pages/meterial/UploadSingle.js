import React, { useState } from 'react';
import { uploadFile } from '../../../utils/uploadFile';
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
} from '@coreui/react';
import {getConfig} from "../../../config";
const API_BASE_URL = getConfig().API_URL;
// const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const UploadSingle = () => {
  const [formData, setFormData] = useState({
    win: '',
    part_number: '',
    manufacturer_name: '',
    part_name: '',
    value: '',
    package_case: '',
    image: '',
    description: '',
    price_1_inr: '',
    price_10_inr: '',
    price_100_inr: '',
    footprint_details: '',
    height: '',
    distributor_part_sku: '',
    distributor: '',
    generic_accepted: '',
    generic_manufacturing_part_number: '',
    part_url: '',
    datasheet: '',
    notes: '',
  });

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData({ ...formData, [name]: value });
//   };

    // Update handleChange to handle file input
    const handleChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'image' && files.length > 0) {
            setFormData({ ...formData, image: files[0] }); // Temporarily store the file
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     console.log('Form data submitted:', formData);
//     // Add logic for API call to submit the data
//   };

const [loading, setLoading] = useState(false);

const handleSubmit = async (e) => {
    e.preventDefault();
  
    // Set loading state to true
    setLoading(true);
  
    try {

        // let imageUrl = '';
        // if (formData.image instanceof File) {
        //     imageUrl = await uploadFile(formData.image); // Upload the image and get the URL
        // }

        let imageUrl = '';
        if (formData.image instanceof File) {
            imageUrl = await uploadFile(formData.image, formData.part_number); // Use part_number as the new file name
        }

      const updatedFormData = { ...formData, image: imageUrl };
      // Make POST request to the backend API using fetch
      // const response = await fetch('http://localhost:4000/api/v1/materials/add-single', {
      // const response = await fetch('http://143.244.137.105:4000/api/v1/materials/add-single', {
      const response = await fetch(`${API_BASE_URL}/materials/add-single`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        // body: JSON.stringify(formData),
        body: JSON.stringify(updatedFormData)
      });
  
      // Parse the response JSON
      const data = await response.json();
      // console.log(data);
  
      // Handle successful submission
      if (response.ok && data.success) {
        // Show a success message or perform additional actions
        alert('Material details submitted successfully!');
        // Optionally clear the form
        // setFormData({
        //   win: '',
        //   part_number: '',
        //   manufacturer_name: '',
        //   part_name: '',
        //   value: '',
        //   package_case: '',
        //   image: '',
        //   description: '',
        //   price_1_inr: '',
        //   price_10_inr: '',
        //   price_100_inr: '',
        //   footprint_details: '',
        //   height: '',
        //   distributor_part_sku: '',
        //   distributor: '',
        //   generic_accepted: '',
        //   generic_manufacturing_part_number: '',
        //   part_url: '',
        //   datasheet: '',
        //   notes: '',
        // });
      } else {
        // If submission fails, show an error message
        setError(data.message || 'Failed to submit material details');
      }
    } catch (err) {
      // Handle network or unexpected errors
      setError('An error occurred while submitting the form');
    } finally {
      // Set loading state to false
      setLoading(false);
    }
  };

  return (
    <div className="bg-body-tertiary d-flex align-items-center">
      <CContainer fluid>
        <CCard className="p-4">
          <CCardBody>
            <CForm onSubmit={handleSubmit}>
              <h1 className="text-center">Material Form</h1>
              <p className="text-body-secondary text-center">Enter material details</p>

              <CRow className="mb-3">
                <CCol md={4}>
                  <CInputGroup>
                    <CInputGroupText>WIN</CInputGroupText>
                    <CFormInput
                      name="win"
                      value={formData.win}
                      onChange={handleChange}
                      placeholder="WIN"
                      required
                    />
                  </CInputGroup>
                </CCol>
                <CCol md={4}>
                  <CInputGroup>
                    <CInputGroupText>Part Number</CInputGroupText>
                    <CFormInput
                      name="part_number"
                      value={formData.part_number}
                      onChange={handleChange}
                      placeholder="Part Number"
                      required
                    />
                  </CInputGroup>
                </CCol>
                <CCol md={4}>
                  <CInputGroup>
                    <CInputGroupText>Manufacturer Name</CInputGroupText>
                    <CFormInput
                      name="manufacturer_name"
                      value={formData.manufacturer_name}
                      onChange={handleChange}
                      placeholder="Manufacturer Name"
                      required
                    />
                  </CInputGroup>
                </CCol>
              </CRow>

              <CRow className="mb-3">
                <CCol md={4}>
                  <CInputGroup>
                    <CInputGroupText>Part Name</CInputGroupText>
                    <CFormInput
                      name="part_name"
                      value={formData.part_name}
                      onChange={handleChange}
                      placeholder="Part Name"
                      required
                    />
                  </CInputGroup>
                </CCol>
                <CCol md={4}>
                  <CInputGroup>
                    <CInputGroupText>Value</CInputGroupText>
                    <CFormInput
                      name="value"
                      value={formData.value}
                      onChange={handleChange}
                      placeholder="Value"
                    />
                  </CInputGroup>
                </CCol>
                <CCol md={4}>
                  <CInputGroup>
                    <CInputGroupText>Package Case</CInputGroupText>
                    <CFormInput
                      name="package_case"
                      value={formData.package_case}
                      onChange={handleChange}
                      placeholder="Package Case"
                    />
                  </CInputGroup>
                </CCol>
              </CRow>

              <CRow className="mb-3">
                <CCol md={4}>
                <CInputGroup>
                    {/* <CInputGroupText>Upload Image</CInputGroupText> */}
                    <CFormInput
                        type="file"
                        name="image"
                        onChange={handleChange}
                        placeholder="Upload Image"
                    />
                </CInputGroup>
                </CCol>
                <CCol md={4}>
                  <CInputGroup>
                    <CInputGroupText>Price 1 INR</CInputGroupText>
                    <CFormInput
                      name="price_1_inr"
                      type="number"
                      value={formData.price_1_inr}
                      onChange={handleChange}
                      placeholder="Price for 1 unit"
                    />
                  </CInputGroup>
                </CCol>
                <CCol md={4}>
                  <CInputGroup>
                    <CInputGroupText>Price 10 INR</CInputGroupText>
                    <CFormInput
                      name="price_10_inr"
                      type="number"
                      value={formData.price_10_inr}
                      onChange={handleChange}
                      placeholder="Price for 10 units"
                    />
                  </CInputGroup>
                </CCol>
              </CRow>

              <CRow className="mb-3">
                <CCol md={4}>
                  <CInputGroup>
                    <CInputGroupText>Footprint Details</CInputGroupText>
                    <CFormInput
                      name="footprint_details"
                      value={formData.footprint_details}
                      onChange={handleChange}
                      placeholder="Footprint Details"
                    />
                  </CInputGroup>
                </CCol>
                <CCol md={4}>
                  <CInputGroup>
                    <CInputGroupText>Height</CInputGroupText>
                    <CFormInput
                      name="height"
                      type="number"
                      value={formData.height}
                      onChange={handleChange}
                      placeholder="Height"
                    />
                  </CInputGroup>
                </CCol>
                <CCol md={4}>
                  <CInputGroup>
                    <CInputGroupText>Distributor SKU</CInputGroupText>
                    <CFormInput
                      name="distributor_part_sku"
                      value={formData.distributor_part_sku}
                      onChange={handleChange}
                      placeholder="Distributor SKU"
                    />
                  </CInputGroup>
                </CCol>
              </CRow>

              <CRow className="mb-3">
                <CCol md={4}>
                  <CInputGroup>
                    <CInputGroupText>Distributor</CInputGroupText>
                    <CFormInput
                      name="distributor"
                      value={formData.distributor}
                      onChange={handleChange}
                      placeholder="Distributor Name"
                    />
                  </CInputGroup>
                </CCol>
                <CCol md={4}>
                  <CInputGroup>
                    <CInputGroupText>Generic Accepted</CInputGroupText>
                    <CFormInput
                      name="generic_accepted"
                      value={formData.generic_accepted}
                      onChange={handleChange}
                      placeholder="Generic Accepted"
                    />
                  </CInputGroup>
                </CCol>
                <CCol md={4}>
                  <CInputGroup>
                    <CInputGroupText>Generic Manufacturing Part Number</CInputGroupText>
                    <CFormInput
                      name="generic_manufacturing_part_number"
                      value={formData.generic_manufacturing_part_number}
                      onChange={handleChange}
                      placeholder="Generic Manufacturing Part Number"
                    />
                  </CInputGroup>
                </CCol>
              </CRow>

              <CRow className="mb-3">
                <CCol md={4}>
                  <CInputGroup>
                    <CInputGroupText>Part Url</CInputGroupText>
                    <CFormInput
                      name="part_url"
                      value={formData.part_url}
                      onChange={handleChange}
                      placeholder="Part URL"
                    />
                  </CInputGroup>
                </CCol>
                <CCol md={4}>
                  <CInputGroup>
                    <CInputGroupText>Datasheet</CInputGroupText>
                    <CFormInput
                      name="datasheet"
                      value={formData.datasheet}
                      onChange={handleChange}
                      placeholder="Datasheet"
                    />
                  </CInputGroup>
                </CCol>
                <CCol md={4}>
                  <CInputGroup>
                    <CInputGroupText>Notes</CInputGroupText>
                    <CFormInput
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      placeholder="Notes"
                    />
                  </CInputGroup>
                </CCol>
              </CRow>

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

export default UploadSingle;
