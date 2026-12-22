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
import { cilPeople, cilArrowRight, cilAlignLeft, cilArrowLeft, cilDelete } from '@coreui/icons';
import PlaceholderImage from '../../assets/images/placeholder.jpg';
import DeleteIcon from '../../assets/images/delete.png';
import { useNavigate } from 'react-router-dom';



const DynamicMaterialList = () => {
  const [allData, setAllData] = useState([]); // Full dataset
  const [displayData, setDisplayData] = useState([]); // Data after filtering, sorting, and pagination
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('');
  const [filterAccepted, setFilterAccepted] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [bulkUploadModal, setBulkUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState('');
  const [selectedMaterials, setSelectedMaterials] = useState({ materialIds: [] });
  const [refreshData, setRefreshData] = useState(true);
  const itemsPerPage = 5;
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    const fetchData = async () => {
      try {
        // const response = await fetch('http://localhost:4000/api/dynamicpart');
        // const response = await fetch('http://143.244.137.105:4000/api/dynamicpart');
        const response = await fetch(`${API_BASE_URL}/api/dynamicpart`);
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const result = await response.json();
        setAllData(result || []);
        setDisplayData(result.material || []);
      } catch (err) {
        console.error(err.message);
      }
    };

    if (refreshData) {
      fetchData();
      setRefreshData(false); // Reset the refresh trigger after fetching
    }
  }, [refreshData]);

  // // Apply Search, Sort, and Filter
  // useEffect(() => {
  //   let filteredData = [...allData];

  //   // Apply search filter
  //   if (searchTerm) {
  //     filteredData = filteredData.filter(
  //       (item) =>
  //         item.part_name?.toLowerCase().includes(searchTerm) ||
  //         item.part_number?.toLowerCase().includes(searchTerm)
  //     );
  //   }

  //   // Apply Generic Accepted filter
  //   if (filterAccepted) {
  //     filteredData = filteredData.filter((item) => item.generic_accepted === filterAccepted);
  //   }

  //   // Apply sorting
  //   if (sortField) {
  //     filteredData.sort((a, b) => {
  //       const fieldA = a[sortField]?.toLowerCase();
  //       const fieldB = b[sortField]?.toLowerCase();
  //       return fieldA > fieldB ? 1 : -1;
  //     });
  //   }

  //   setDisplayData(filteredData);
  //   setCurrentPage(1); // Reset to the first page after applying filters/sorts
  // }, [searchTerm, filterAccepted, sortField, allData]);

  // // Paginate Data
  // const paginatedData = displayData.slice(
  //   (currentPage - 1) * itemsPerPage,
  //   currentPage * itemsPerPage
  // );

  // const handlePageChange = (page) => {
  //   if (page > 0 && page <= Math.ceil(displayData.length / itemsPerPage)) {
  //     setCurrentPage(page);
  //   }
  // };


  // const renderPagination = () => {
  //   const totalPages = Math.ceil(displayData.length / itemsPerPage);
  //   const paginationButtons = [];
  
  //   if (totalPages <= 1) return null; // No pagination if there's only one page
  
  //   // First Page Button
  //   if (currentPage !== 1) {
  //     paginationButtons.push(
  //       <CButton
  //         key={1}
  //         color="secondary"
  //         className="mx-1"
  //         onClick={() => handlePageChange(1)}
  //       >
  //         1
  //       </CButton>
  //     );
  //   }
  
  //   // Ellipsis before active page
  //   if (currentPage > 3) {
  //     paginationButtons.push(<span key="left-ellipsis" className="mx-2">...</span>);
  //   }
  
  //   // Previous Page Button
  //   if (currentPage > 1) {
  //     paginationButtons.push(
  //       <CButton
  //         key="prev"
  //         color="secondary"
  //         className="mx-1"
  //         onClick={() => handlePageChange(currentPage - 1)}
  //       >
  //         <CIcon icon={cilArrowLeft} />
  //       </CButton>
  //     );
  //   }
  
  //   // Current Page Button
  //   paginationButtons.push(
  //     <CButton
  //       key={currentPage}
  //       color="primary"
  //       className="mx-1"
  //     >
  //       {currentPage}
  //     </CButton>
  //   );
  
  //   // Next Page Button
  //   if (currentPage < totalPages) {
  //     paginationButtons.push(
  //       <CButton
  //         key="next"
  //         color="secondary"
  //         className="mx-1"
  //         onClick={() => handlePageChange(currentPage + 1)}
  //       >
  //         <CIcon icon={cilArrowRight} />
  //       </CButton>
  //     );
  //   }
  
  //   // Ellipsis after active page
  //   if (currentPage < totalPages - 2) {
  //     paginationButtons.push(<span key="right-ellipsis" className="mx-2">...</span>);
  //   }
  
  //   // Last Page Button
  //   if (currentPage !== totalPages) {
  //     paginationButtons.push(
  //       <CButton
  //         key={totalPages}
  //         color="secondary"
  //         className="mx-1"
  //         onClick={() => handlePageChange(totalPages)}
  //       >
  //         {totalPages}
  //       </CButton>
  //     );
  //   }
  
  //   return paginationButtons;
  // };

  // // Handle Row Click
  // const handleRowClick = (partId) => {
  //   navigate(`/part/${partId}`);
  // };

  // // Handle Row Click
  // const handleAddButtonClick = () => {
  //   navigate(`/add-single-material`);
  // };

  // const handleBulkUploadClick = () => {
  //   setBulkUploadModal(true);
  // };

  // const handleFileChange = (e) => {
  //   setSelectedFile(e.target.files[0]);
  // };

  // const handleFileUpload = async () => {
  //   if (!selectedFile) {
  //     setUploadStatus('Please select a file.');
  //     return;
  //   }

  //   const formData = new FormData();
  //   formData.append('file', selectedFile);

  //   try {
  //     const response = await fetch('http://localhost:4000/api/v1/material/bulk', {
  //       method: 'POST',
  //       body: formData,
  //     });

  //     if (response.ok) {
  //       setUploadStatus('File uploaded successfully!');
  //       setSelectedFile(null);
  //       document.querySelector('input[type="file"]').value = ''; // Clear the input field
  //     } else {
  //       setUploadStatus('File upload failed. Please try again.');
  //     }
  //   } catch (error) {
  //     setUploadStatus('An error occurred while uploading the file.');
  //   }
  // };

  // const closeModal = () => {
  //   setBulkUploadModal(false);
  //   setUploadStatus('');
  //   setSelectedFile(null);
  // };

  // const handleCheckboxChange = (id) => {
  //   setSelectedMaterials((prevState) => {
  //     const newSelected = prevState.materialIds.includes(id)
  //       ? prevState.materialIds.filter((materialId) => materialId !== id)
  //       : [...prevState.materialIds, id];
  //       return { materialIds: newSelected };
  //     });
  //     // console.log(materialIds)
  // };

  // console.log(selectedMaterials)

  // const handleDeleteMaterials = async () => {

  //   if (!selectedMaterials.materialIds || selectedMaterials.materialIds.length === 0) {
  //     alert("Select Materials to Delete");
  //     return;
  //   }

  //   // Add confirmation
  // const confirmDeletion = window.confirm(
  //   "Are you sure you want to delete?"
  // );

  // if (!confirmDeletion) {
  //   // If user cancels, exit the function
  //   return;
  // }
  
  //   try {
  //     const response = await fetch('http://localhost:4000/api/v1/delete-materials', {
  //       method: 'Delete',
  //       headers: {
  //         'Content-Type': 'application/json',
  //       },
  //       body: JSON.stringify(selectedMaterials),
  //     });
  
  //     const data = await response.json();
  
  //     if (response.ok) {
  //       alert(data.message); // Display success message
  //       setRefreshData(true);
  //     } else {
  //       throw new Error(data.message || 'Failed to delete materials');
  //     }
  //   } catch (error) {
  //     console.error('Error deleting materials:', error.message);
  //     alert(`Error: ${error.message}`);
  //   }
  // };
  

  

  return (
    <>
      <CRow>
        <CCol xs>
          <CCard className="mb-4">
            <CCardHeader>
              <div style={{display:"flex", justifyContent: "space-between"}}>
                <h3>Materials List</h3>
                <div style={{width: "50%", display: "flex", justifyContent: "end", gap:"20px"}}>
                  {/* <button onClick={handleAddButtonClick} style={{backgroundColor:"#323a49", color:"white", borderRadius:"10px", borderWidth: "1px", paddingInline:"20px"}}>Add Single Material</button>
                  <button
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
                  </button>
                  <button onClick={handleDeleteMaterials} style={{backgroundColor:"#323a49", color:"white", borderRadius:"10px", borderWidth: "1px", paddingInline:"15px"}}><img width="25px" src={DeleteIcon} alt="delete" /></button> */}
                </div>
              </div>
            </CCardHeader>
            <CCardBody>
              <div className="d-flex mb-3">
                {/* <CFormInput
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
                </CFormSelect> */}
              </div>
              <CTable align="middle" className="mb-0 border" hover responsive>
                <CTableHead className="text-nowrap">
                  <CTableRow>
                    <CTableHeaderCell className="bg-body-tertiary text-center">
                      <CIcon icon={cilPeople} />
                    </CTableHeaderCell>
                    <CTableHeaderCell className="bg-body-tertiary">Field1</CTableHeaderCell>
                    <CTableHeaderCell className="bg-body-tertiary">Field2</CTableHeaderCell>
                    <CTableHeaderCell className="bg-body-tertiary">Field3</CTableHeaderCell>
                    <CTableHeaderCell className="bg-body-tertiary">Field4</CTableHeaderCell>
                    <CTableHeaderCell className="bg-body-tertiary">Field5</CTableHeaderCell>
                    {/* <CTableHeaderCell className="bg-body-tertiary">Generic Part Number</CTableHeaderCell>
                    <CTableHeaderCell className="bg-body-tertiary">Distributor</CTableHeaderCell> */}
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {allData.map((item, index) => (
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
                            // checked={selectedMaterials.materialIds.includes(item._id)}
                            // onChange={() => handleCheckboxChange(item._id)}
                          />
                          <img width="50px" src={PlaceholderImage} alt="placeholder" />
                        </div>
                      </CTableDataCell>
                      <CTableDataCell className="text-center">{item.field1}</CTableDataCell>
                      <CTableDataCell>{item?.field2}</CTableDataCell>
                      <CTableDataCell>{item?.field3}</CTableDataCell>
                      <CTableDataCell>{item?.field4}</CTableDataCell>
                      <CTableDataCell>{item?.field5}</CTableDataCell>
                      {/* <CTableDataCell style={{maxWidth:"250px"}}>{item?.field1}</CTableDataCell>
                      <CTableDataCell>{item?.field1}</CTableDataCell> */}
                    </CTableRow>
                  ))}
                </CTableBody>
              </CTable>
            </CCardBody>
            {/* <CCardFooter>
              <div className="d-flex justify-content-end">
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
              </div>
            </CCardFooter> */}
            <CCardFooter>
              {/* <div className="d-flex justify-content-end">
                {renderPagination()}
              </div> */}
            </CCardFooter>
          </CCard>
        </CCol>
      </CRow>

      {/* Bulk Upload Modal */}
      <CModal 
      // visible={bulkUploadModal} 
      // onClose={closeModal}
      >
        <CModalHeader>
          <CModalTitle>Bulk Upload</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CFormInput
            type="file"
            accept=".csv"
            // onChange={handleFileChange}
            label="Select a CSV file"
          />
          {/* {uploadStatus && <p style={{ marginTop: '10px' }}>{uploadStatus}</p>} */}
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" 
          // onClick={closeModal}
          >
            Cancel
          </CButton>
          <CButton color="primary" 
          // onClick={handleFileUpload}
          >
            Upload
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  );
};

export default DynamicMaterialList;
