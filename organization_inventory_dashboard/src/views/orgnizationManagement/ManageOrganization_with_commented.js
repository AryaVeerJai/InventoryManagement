import React, { useEffect, useState } from 'react';
import {
  CCard,
  CCardBody,
  CCardFooter,
  CCardHeader,
  CCol,
  CRow,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CButton,
  CFormInput,
  CFormSelect,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter
} from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilPeople, cilArrowRight, cilAlignLeft, cilArrowLeft, cilDelete, cilFile  } from '@coreui/icons';
import PlaceholderImage from '../../assets/images/placeholder.jpg';
import DeleteIcon from '../../assets/images/delete.png';
import { useNavigate } from 'react-router-dom';
import { cilCloudDownload } from '@coreui/icons';



const ManageOrganization = () => {
  const [allData, setAllData] = useState([]); // Full dataset
  const [allFieldData, setAllFieldData] = useState([]); // Full dataset
  const [displayData, setDisplayData] = useState([]); // Data after filtering, sorting, and pagination
  const [searchTerm, setSearchTerm] = useState('');
  const [searchTerm2, setSearchTerm2] = useState('');
  const [searchTerm3, setSearchTerm3] = useState('');
  const [searchTerm4, setSearchTerm4] = useState('');
  const [searchTerm5, setSearchTerm5] = useState('');
  const [searchTerm6, setSearchTerm6] = useState('');
  const [searchTerm7, setSearchTerm7] = useState('');
  // const [searchTerm8, setSearchTerm8] = useState('');
  const [sortField, setSortField] = useState('');
  const [filterAccepted, setFilterAccepted] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [bulkUploadModal, setBulkUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState('');
  const [selectedMaterials, setSelectedMaterials] = useState({ organizationIds: [] });
  const [refreshData, setRefreshData] = useState(true);
  const itemsPerPage = 5;
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('http://localhost:4000/api/organizations');
        // const response = await fetch('http://143.244.137.105:4000/api/dynamicpart');
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const result = await response.json();
        setAllData(result || []);
        setDisplayData(result || []);
      } catch (err) {
        console.error(err.message);
      }
    };

    const fetchFieldData = async () => {
      try {
        // const response = await fetch('http://localhost:4000/api/dynamic/67d92f257b0c9a40f74ffdd8');
        const response = await fetch('http://143.244.137.105:4000/api/dynamic/67d92f257b0c9a40f74ffdd8');
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const result = await response.json();
        // console.log(result)
        setAllFieldData(result || []);
        // setDisplayData(result || []);
      } catch (err) {
        console.error(err.message);
      }
    };

    if (refreshData) {
      fetchData();
      fetchFieldData();
      setRefreshData(false); // Reset the refresh trigger after fetching
    }
  }, [refreshData]);

  // Apply Search, Sort, and Filter
  useEffect(() => {
    let filteredData = [...allData];

    // Apply search filter
    if (searchTerm) {
      filteredData = filteredData.filter(
        (item) =>
          item.field1?.toLowerCase().includes(searchTerm) 
        // || item.part_number?.toLowerCase().includes(searchTerm)
      );
    }

    if (searchTerm2) {
      console.log("SearchTerm2")
      filteredData = filteredData.filter(
        (item) =>
          item.field2?.toLowerCase().includes(searchTerm2) 
        // || item.part_number?.toLowerCase().includes(searchTerm)
      );
    }
    if (searchTerm3) {
      filteredData = filteredData.filter(
        (item) =>
          item.field3?.toLowerCase().includes(searchTerm3) 
        // || item.part_number?.toLowerCase().includes(searchTerm)
      );
    }
    if (searchTerm4) {
      filteredData = filteredData.filter(
        (item) =>
          item.field4?.toLowerCase().includes(searchTerm4) 
        // || item.part_number?.toLowerCase().includes(searchTerm)
      );
    }
    if (searchTerm5) {
      filteredData = filteredData.filter(
        (item) =>
          item.field5?.toLowerCase().includes(searchTerm5) 
        // || item.part_number?.toLowerCase().includes(searchTerm)
      );
    }
    if (searchTerm6) {
      filteredData = filteredData.filter(
        (item) =>
          item.field6?.toLowerCase().includes(searchTerm6) 
        // || item.part_number?.toLowerCase().includes(searchTerm)
      );
    }
    if (searchTerm7) {
      filteredData = filteredData.filter(
        (item) =>
          item.field7?.toLowerCase().includes(searchTerm7) 
        // || item.part_number?.toLowerCase().includes(searchTerm)
      );
    }
    
    // Apply Generic Accepted filter
    // if (filterAccepted) {
    //   filteredData = filteredData.filter((item) => item.generic_accepted === filterAccepted);
    // }

    // Apply sorting
    // if (sortField) {
    //   filteredData.sort((a, b) => {
    //     const fieldA = a[sortField]?.toLowerCase();
    //     const fieldB = b[sortField]?.toLowerCase();
    //     return fieldA > fieldB ? 1 : -1;
    //   });
    // }

    // console.log(filteredData)
    setDisplayData(filteredData);
    setCurrentPage(1); // Reset to the first page after applying filters/sorts
  }, [searchTerm, searchTerm2, searchTerm3, searchTerm4, searchTerm5, searchTerm6, searchTerm7, filterAccepted, sortField, allData]);

  // console.log(displayData)
  // Paginate Data
  const paginatedData = displayData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePageChange = (page) => {
    if (page > 0 && page <= Math.ceil(displayData.length / itemsPerPage)) {
      setCurrentPage(page);
    }
  };


  const renderPagination = () => {
    const totalPages = Math.ceil(displayData.length / itemsPerPage);
    const paginationButtons = [];
  
    if (totalPages <= 1) return null; // No pagination if there's only one page
  
    // First Page Button
    if (currentPage !== 1) {
      paginationButtons.push(
        <CButton
          key={1}
          color="secondary"
          className="mx-1"
          onClick={() => handlePageChange(1)}
        >
          1
        </CButton>
      );
    }
  
    // Ellipsis before active page
    if (currentPage > 3) {
      paginationButtons.push(<span key="left-ellipsis" className="mx-2">...</span>);
    }
  
    // Previous Page Button
    if (currentPage > 1) {
      paginationButtons.push(
        <CButton
          key="prev"
          color="secondary"
          className="mx-1"
          onClick={() => handlePageChange(currentPage - 1)}
        >
          <CIcon icon={cilArrowLeft} />
        </CButton>
      );
    }
  
    // Current Page Button
    paginationButtons.push(
      <CButton
        key={currentPage}
        color="primary"
        className="mx-1"
      >
        {currentPage}
      </CButton>
    );
  
    // Next Page Button
    if (currentPage < totalPages) {
      paginationButtons.push(
        <CButton
          key="next"
          color="secondary"
          className="mx-1"
          onClick={() => handlePageChange(currentPage + 1)}
        >
          <CIcon icon={cilArrowRight} />
        </CButton>
      );
    }
  
    // Ellipsis after active page
    if (currentPage < totalPages - 2) {
      paginationButtons.push(<span key="right-ellipsis" className="mx-2">...</span>);
    }
  
    // Last Page Button
    if (currentPage !== totalPages) {
      paginationButtons.push(
        <CButton
          key={totalPages}
          color="secondary"
          className="mx-1"
          onClick={() => handlePageChange(totalPages)}
        >
          {totalPages}
        </CButton>
      );
    }
  
    return paginationButtons;
  };

  // Handle Row Click
  const handleRowClick = (partId) => {
    navigate(`/part/${partId}`);
  };

  // Handle Row Click
  const handleAddButtonClick = () => {
    navigate(`/orgnization-register`);
  };

  const handleBulkUploadClick = () => {
    setBulkUploadModal(true);
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleFileUpload = async () => {
    if (!selectedFile) {
      setUploadStatus('Please select a file.');
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      // const response = await fetch('http://localhost:4000/api/v1/material/bulk', {
      const response = await fetch('http://143.244.137.105:4000/api/v1/material/bulk', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        setUploadStatus('File uploaded successfully!');
        setSelectedFile(null);
        document.querySelector('input[type="file"]').value = ''; // Clear the input field
      } else {
        setUploadStatus('File upload failed. Please try again.');
      }
    } catch (error) {
      setUploadStatus('An error occurred while uploading the file.');
    }
  };

  const closeModal = () => {
    setBulkUploadModal(false);
    setUploadStatus('');
    setSelectedFile(null);
  };

  const handleCheckboxChange = (id) => {
    setSelectedMaterials((prevState) => {
      const newSelected = prevState.organizationIds.includes(id)
        ? prevState.organizationIds.filter((materialId) => materialId !== id)
        : [...prevState.organizationIds, id];
        return { organizationIds: newSelected };
      });
      // console.log(organizationIds)
  };

  // console.log(selectedMaterials)

  const handleDeleteMaterials = async () => {

    if (!selectedMaterials.organizationIds || selectedMaterials.organizationIds.length === 0) {
      alert("Select Materials to Delete");
      return;
    }

    // Add confirmation
  const confirmDeletion = window.confirm(
    "Are you sure you want to delete?"
  );

  if (!confirmDeletion) {
    // If user cancels, exit the function
    return;
  }
  
    try {
      const response = await fetch('http://localhost:4000/api/organizations/delete', {
      // const response = await fetch('http://143.244.137.105:4000/api/organizations/delete', {
        method: 'Delete',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(selectedMaterials),
      });
  
      const data = await response.json();
  
      if (response.ok) {
        alert(data.message); // Display success message
        setRefreshData(true);
      } else {
        throw new Error(data.message || 'Failed to delete materials');
      }
    } catch (error) {
      console.error('Error deleting materials:', error.message);
      alert(`Error: ${error.message}`);
    }
  };

  // console.log(allFieldData)
  

  const downloadCSV = () => {
    if (!allData.length) {
      alert('No data available to download');
      return;
    }
  
    // Get headers from the first object in allData
    const headers = Object.keys(allData[0]);
    
    // Create CSV content
    const csvRows = [];
    
    // Add headers row
    csvRows.push(headers.join(','));
    
    // Add data rows
    allData.forEach(item => {
      const row = headers.map(header => {
        // Escape quotes and handle undefined/null values
        const value = item[header] !== undefined && item[header] !== null 
          ? String(item[header]).replace(/"/g, '""') 
          : '';
        return `"${value}"`;
      });
      csvRows.push(row.join(','));
    });
  
    const csvContent = csvRows.join('\n');
    
    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'data_export.csv');
    link.style.visibility = 'hidden';
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // const downloadTemplateCSV = () => {
  //   if (!allFieldData) {
  //     alert('Field configuration not loaded yet');
  //     return;
  //   }
  
  //   // Get enabled fields from allFieldData
  //   const enabledFields = Object.entries(allFieldData)
  //     .filter(([_, field]) => field?.enabled)
  //     .map(([fieldName, field]) => ({
  //       key: fieldName,
  //       name: field.key || fieldName // Use display name if available
  //     }));
  
  //   if (!enabledFields.length) {
  //     alert('No fields enabled for template');
  //     return;
  //   }
  
  //   // Create CSV content with only headers
  //   const csvHeaders = enabledFields.map(f => f.name).join(',');
  //   const csvContent = csvHeaders; // No data rows needed
  
  //   // Trigger download
  //   const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  //   const url = URL.createObjectURL(blob);
  //   const link = document.createElement('a');
  //   link.setAttribute('href', url);
  //   link.setAttribute('download', 'upload_template.csv');
  //   link.style.visibility = 'hidden';
    
  //   document.body.appendChild(link);
  //   link.click();
  //   document.body.removeChild(link);
  // };


  const downloadFilteredKeysTemplate = () => {
    if (!allData.length) {
      alert('No data available to extract keys');
      return;
    }
  
    // Get keys and exclude _id and __v
    const keys = Object.keys(allData[0]).filter(
      key => key !== '_id' && key !== '__v'
    );
  
    // Create CSV content
    const csvContent = keys.join(',');
  
    // Trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'data_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  

  return (
    <>
      <CRow>
        <CCol xs>
          <CCard className="mb-4">
            <CCardHeader>
              <div style={{display:"flex", justifyContent: "space-between"}}>
                <h3>Manage Orgnazition</h3>
                <div style={{width: "70%", display: "flex", justifyContent: "end", gap:"20px"}}>
                  <button onClick={handleAddButtonClick} style={{backgroundColor:"#323a49", color:"white", borderRadius:"10px", borderWidth: "1px", paddingInline:"20px"}}>Add Orgnazition</button>
                  {/* <button
                    onClick={handleBulkUploadClick}
                    style={{
                      backgroundColor: '#323a49',
                      color: 'white',
                      borderRadius: '10px',
                      borderWidth: '1px',
                      paddingInline: '20px',
                    }}
                  >
                    Bulk Upload
                  </button> */}
                  {/* <CButton 
                    color="primary" 
                    onClick={downloadCSV}
                  >
                    <CIcon icon={cilCloudDownload} className="me-2" />
                    Export to CSV
                  </CButton> */}

                  {/* <CButton 
                    color="secondary" 
                    onClick={downloadFilteredKeysTemplate}
                  >
                    <CIcon icon={cilFile} className="me-2" />
                    Download Template
                  </CButton> */}
                  <button onClick={handleDeleteMaterials} style={{backgroundColor:"#323a49", color:"white", borderRadius:"10px", borderWidth: "1px", paddingInline:"15px"}}><img width="25px" src={DeleteIcon} alt="delete" /></button>
                </div>
              </div>
            </CCardHeader>
            <CCardBody>
              {/* <div className="d-flex mb-3">
                <CFormInput
                  placeholder="Search by Name or Part Number"
                  className="me-3"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
                />
                <CFormSelect className="me-3" onChange={(e) => setSortField(e.target.value)}>
                  <option value="">Sort By</option>
                  <option value="part_name">Name</option>
                  <option value="distributor">Distributor</option>
                </CFormSelect>
                <CFormSelect onChange={(e) => setFilterAccepted(e.target.value)}>
                  <option value="">Filter Generic Accepted</option>
                  <option value="Y">Yes</option>
                  <option value="N">No</option>
                </CFormSelect>
              </div> */}
              <CTable align="middle" className="mb-0 border" hover responsive>
                <CTableHead className="text-nowrap">
                  <CTableRow>
                    <CTableHeaderCell className="bg-body-tertiary"> Logo
                      {/* <CIcon icon={cilPeople} /> */}
                    </CTableHeaderCell>
                        <CTableHeaderCell className="bg-body-tertiary"> Name
                            {/* <CFormInput
                            placeholder={`Search by Name`}
                            className="me-3"
                            // value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
                            width={"20px"}
                          /> */}
                        </CTableHeaderCell>
                        <CTableHeaderCell className="bg-body-tertiary"> GST
                            {/* <CFormInput
                            placeholder={`Search by Name`}
                            className="me-3"
                            // value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
                            width={"20px"}
                          /> */}
                        </CTableHeaderCell>
                        <CTableHeaderCell className="bg-body-tertiary"> Category
                            {/* <CFormInput
                            placeholder={`Search by Name`}
                            className="me-3"
                            // value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
                            width={"20px"}
                          /> */}
                        </CTableHeaderCell>
                        <CTableHeaderCell className="bg-body-tertiary"> Address
                            {/* <CFormInput
                            placeholder={`Search by Name`}
                            className="me-3"
                            // value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
                            width={"20px"}
                          /> */}
                        </CTableHeaderCell>
                        <CTableHeaderCell className="bg-body-tertiary"> Users
                            {/* <CFormInput
                            placeholder={`Search by Name`}
                            className="me-3"
                            // value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
                            width={"20px"}
                          /> */}
                        </CTableHeaderCell>
                          {/* { allFieldData?.field1?.enabled &&
                            <CTableHeaderCell className="bg-body-tertiary">{allFieldData?.field1?.name}
                            <CFormInput
                            placeholder={`Search by ${allFieldData?.field1?.name}`}
                            className="me-3"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
                            width={"20px"}
                          />
                            </CTableHeaderCell>
                          }

                          { 
                          allFieldData?.field2?.enabled &&
                          <CTableHeaderCell className="bg-body-tertiary">{allFieldData?.field2?.name}
                          <CFormInput
                            placeholder={`Search by ${allFieldData?.field2?.name}`}
                            className="me-3"
                            value={searchTerm2}
                            onChange={(e) => setSearchTerm2(e.target.value.toLowerCase())}
                            width={"20px"}
                          />
                          </CTableHeaderCell>
                          }
                          
                          { 
                          allFieldData?.field3?.enabled &&
                            <CTableHeaderCell className="bg-body-tertiary">{allFieldData?.field3?.name}
                            <CFormInput
                            placeholder={`Search by ${allFieldData?.field3?.name}`}
                            className="me-3"
                            value={searchTerm3}
                            onChange={(e) => setSearchTerm3(e.target.value.toLowerCase())}
                            width={"20px"}
                          />
                            </CTableHeaderCell>
                          }
                          
                          { 
                          allFieldData?.field4?.enabled &&
                          <CTableHeaderCell className="bg-body-tertiary">{allFieldData?.field4?.name}
                          <CFormInput
                            placeholder={`Search by ${allFieldData?.field4?.name}`}
                            className="me-3"
                            value={searchTerm4}
                            onChange={(e) => setSearchTerm4(e.target.value.toLowerCase())}
                            width={"20px"}
                          />
                          </CTableHeaderCell>
                          }
                          
                          { 
                          allFieldData?.field5?.enabled &&
                          <CTableHeaderCell className="bg-body-tertiary">{allFieldData?.field5?.name}
                          <CFormInput
                            placeholder={`Search by ${allFieldData?.field5?.name}`}
                            className="me-3"
                            value={searchTerm5}
                            onChange={(e) => setSearchTerm5(e.target.value.toLowerCase())}
                            width={"20px"}
                          />
                          </CTableHeaderCell>
                          }
                          
                          { 
                          allFieldData?.field6?.enabled &&
                          <CTableHeaderCell className="bg-body-tertiary">{allFieldData?.field6?.name}
                          <CFormInput
                            placeholder={`Search by ${allFieldData?.field6?.name}`}
                            className="me-3"
                            value={searchTerm6}
                            onChange={(e) => setSearchTerm6(e.target.value.toLowerCase())}
                            width={"20px"}
                          />
                          </CTableHeaderCell>
                          }
                          
                          { 
                          allFieldData?.field7?.enabled &&
                          <CTableHeaderCell className="bg-body-tertiary">{allFieldData?.field7?.name}
                          <CFormInput
                            placeholder={`Search by ${allFieldData?.field7?.name}`}
                            className="me-3"
                            value={searchTerm7}
                            onChange={(e) => setSearchTerm7(e.target.value.toLowerCase())}
                            width={"20px"}
                          />
                          </CTableHeaderCell>
                          } */}
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {paginatedData.map((item, index) => (
                    <CTableRow 
                    key={index}
                    // onClick={() => handleRowClick(item._id)} // Pass the part_id
                    onClick={(e) => {
                      // Only trigger row click if the target is not the checkbox
                      if (e.target.type !== 'checkbox') {
                        handleRowClick(item._id);
                      }
                    }}
                    style={{ cursor: 'pointer' }} // Add hover effect
                    >
                      {/* <CTableDataCell className="text-center">
                        <img width="50px" src={PlaceholderImage} alt="placeholder" />
                      </CTableDataCell> */}
                      <CTableDataCell style={{alignItems:"center"}} className="text-center align-center">
                        <div style={{alignItems:"center"}} className='d-flex'>
                          <input
                            style={{width: '20px', height: '20px'}}
                            type="checkbox"
                            checked={selectedMaterials.organizationIds.includes(item._id)}
                            onChange={() => handleCheckboxChange(item._id)}
                          />
                          {/* <img width="50px" src={PlaceholderImage} alt="placeholder" /> */}
                          <img width="50px" src={`http://localhost:4000${item?.logo}`} alt="placeholder" />
                        </div>
                      </CTableDataCell>
                      {
                        <CTableDataCell>{item.name && item.name}</CTableDataCell>
                      }
                      {
                        // allFieldData?.field2?.enabled &&
                        <CTableDataCell>{item.gst && item.gst}</CTableDataCell>
                      }
                      {
                        // allFieldData?.field3?.enabled &&
                        <CTableDataCell>{item.category && item.category}</CTableDataCell>
                      }
                      {
                        // allFieldData?.field4?.enabled &&
                        <CTableDataCell>{item.address && item.address}</CTableDataCell>
                      }
                      {
                        // allFieldData?.field5?.enabled &&
                        <CTableDataCell>{item.noOfUsers && item.noOfUsers}</CTableDataCell>
                      }
                      {/* {
                        allFieldData?.field6?.enabled &&
                        <CTableDataCell style={{maxWidth:"250px"}}>{item.field6 && item.field6}</CTableDataCell>
                      }

                      {
                        allFieldData?.field7?.enabled &&
                        <CTableDataCell>{item.field7 && item.field7}</CTableDataCell>
                      }

                      {
                        allFieldData?.field8?.enabled &&
                        <CTableDataCell>{item.field8 && item.field8}</CTableDataCell>
                      }

                      {
                        allFieldData?.field9?.enabled &&
                        <CTableDataCell>{item.field9 && item.field9}</CTableDataCell>
                      }
                      {
                        allFieldData?.field10?.enabled &&
                        <CTableDataCell>{item.field10 && item.field10}</CTableDataCell>
                      } */}
                    </CTableRow>
                  ))}
                </CTableBody>
              </CTable>
            </CCardBody>
            <CCardFooter>
              {/* <div className="d-flex justify-content-end">
                {[...Array(Math.ceil(displayData.length / itemsPerPage)).keys()].map((i) => (
                  <CButton
                    key={i + 1}
                    color={i + 1 === currentPage ? 'primary' : 'secondary'}
                    className="mx-1"
                    onClick={() => handlePageChange(i + 1)}
                  >
                    {i + 1}
                  </CButton>
                ))}
              </div> */}
            </CCardFooter>
            <CCardFooter>
              <div className="d-flex justify-content-end">
                {renderPagination()}
              </div>
            </CCardFooter>
          </CCard>
        </CCol>
      </CRow>

      {/* Bulk Upload Modal */}
      <CModal visible={bulkUploadModal} onClose={closeModal}>
        <CModalHeader>
          <CModalTitle>Bulk Upload</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CFormInput
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            label="Select a CSV file"
          />
          {uploadStatus && <p style={{ marginTop: '10px' }}>{uploadStatus}</p>}
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={closeModal}>
            Cancel
          </CButton>
          <CButton color="primary" onClick={handleFileUpload}>
            Upload
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  );
};

export default ManageOrganization;
