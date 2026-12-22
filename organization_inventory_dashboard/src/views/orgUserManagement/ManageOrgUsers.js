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
  CFormCheck,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CContainer,
  CSpinner,
  CBadge
} from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilArrowRight, cilArrowLeft, cilPencil, cilCloudDownload, cilUser, cilPlus, cilTrash } from '@coreui/icons';
import { useNavigate } from 'react-router-dom';
import { api } from "../../services/api";
import { getConfig } from "../../config";

const ManageOrgUsers = () => {
  const [allData, setAllData] = useState([]);
  const [displayData, setDisplayData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchTerm2, setSearchTerm2] = useState('');
  const [searchTerm3, setSearchTerm3] = useState('');
  const [searchTerm4, setSearchTerm4] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [bulkUploadModal, setBulkUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState('');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [refreshData, setRefreshData] = useState(true);
  const [hasPermission, setHasPermission] = useState(false);
  const [currentUserRole, setCurrentUserRole] = useState('');
  const itemsPerPage = 5;
  const navigate = useNavigate();

  // Authorized roles for managing users
  const authorizedRoles = ['managing-director', 'ceo-director', 'org-admin'];

  // Check if current user has permission
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const role = user?.role || '';
    setCurrentUserRole(role);
    setHasPermission(authorizedRoles.includes(role));
  }, []);

  // Fetch users
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await api.getOrgUsers();
        const users = Array.isArray(result) ? result : result?.data || result?.users || [];
        setAllData(users);
        setDisplayData(users);
      } catch (err) {
        console.error('Error fetching users:', err.message);
        if (err.message.includes('401') || err.message.includes('Unauthorized')) {
          navigate('/login');
        }
        setAllData([]);
        setDisplayData([]);
      } finally {
        setLoading(false);
      }
    };

    if (refreshData) {
      fetchData();
      setRefreshData(false);
    }
  }, [refreshData, navigate]);

  // Apply Search filters
  useEffect(() => {
    let filteredData = [...allData];

    if (searchTerm) {
      filteredData = filteredData.filter(
        (item) =>
          item.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (searchTerm2) {
      filteredData = filteredData.filter(
        (item) =>
          item.email?.toLowerCase().includes(searchTerm2.toLowerCase())
      );
    }
    if (searchTerm3) {
      filteredData = filteredData.filter(
        (item) =>
          item.role?.toLowerCase().includes(searchTerm3.toLowerCase())
      );
    }
    if (searchTerm4) {
      filteredData = filteredData.filter(
        (item) =>
          item.phoneNo?.toString().includes(searchTerm4)
      );
    }
    
    setDisplayData(filteredData);
    setCurrentPage(1);
  }, [searchTerm, searchTerm2, searchTerm3, searchTerm4, allData]);

  // Paginate Data
  const paginatedData = displayData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(displayData.length / itemsPerPage);

  const handlePageChange = (page) => {
    if (page > 0 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const renderPagination = () => {
    const paginationButtons = [];

    if (totalPages <= 1) return null;

    paginationButtons.push(
      <CButton
        key="prev"
        color="secondary"
        className="mx-1"
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        <CIcon icon={cilArrowLeft} />
      </CButton>
    );

    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - 1 && i <= currentPage + 1)
      ) {
        paginationButtons.push(
          <CButton
            key={i}
            color={i === currentPage ? "primary" : "secondary"}
            className="mx-1"
            onClick={() => handlePageChange(i)}
          >
            {i}
          </CButton>
        );
      } else if (i === currentPage - 2 || i === currentPage + 2) {
        paginationButtons.push(
          <span key={`ellipsis-${i}`} className="mx-1">...</span>
        );
      }
    }

    paginationButtons.push(
      <CButton
        key="next"
        color="secondary"
        className="mx-1"
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        <CIcon icon={cilArrowRight} />
      </CButton>
    );

    return paginationButtons;
  };

  // Get initials from name
  const getInitials = (name) => {
    if (!name) return '?';
    const nameParts = name.trim().split(' ');
    if (nameParts.length === 1) {
      return nameParts[0].charAt(0).toUpperCase();
    }
    return (nameParts[0].charAt(0) + nameParts[nameParts.length - 1].charAt(0)).toUpperCase();
  };

  // Get random color based on name
  const getAvatarColor = (name) => {
    if (!name) return '#6c757d';
    
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
      '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
      '#F8C471', '#82E0AA', '#F1948A', '#85929E', '#73C6B6',
      '#E59866', '#AF7AC5', '#5DADE2', '#58D68D', '#F4D03F'
    ];
    
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % colors.length;
    return colors[index];
  };

  // User Avatar Component
  const UserAvatar = ({ name, profilePic, size = 45 }) => {
    const [imageError, setImageError] = useState(false);
    const initials = getInitials(name);
    const backgroundColor = getAvatarColor(name);

    if (profilePic && !imageError) {
      return (
        <img
          src={`${getConfig().API_URL}${profilePic}`}
          alt={name}
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            objectFit: 'cover',
          }}
          onError={() => setImageError(true)}
        />
      );
    }

    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          backgroundColor: backgroundColor,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontWeight: 'bold',
          fontSize: size * 0.45,
          textTransform: 'uppercase',
          userSelect: 'none',
          flexShrink: 0
        }}
      >
        {initials}
      </div>
    );
  };

  const handleEditClick = (userId) => {
    if (!hasPermission) {
      alert('You do not have permission to edit users');
      return;
    }
    navigate(`/org-user-update/${userId}`);
  };

  const handleAddButtonClick = () => {
    if (!hasPermission) {
      alert('You do not have permission to add users');
      return;
    }
    navigate(`/org-user-register`);
  };

  const handleBulkUploadClick = () => {
    if (!hasPermission) {
      alert('You do not have permission to upload users');
      return;
    }
    setBulkUploadModal(true);
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
    setUploadStatus('');
  };

  const handleFileUpload = async () => {
    if (!selectedFile) {
      setUploadStatus('Please select a file.');
      return;
    }

    try {
      await api.uploadOrgUsersCSV(selectedFile);
      setUploadStatus('✅ File uploaded successfully!');
      setSelectedFile(null);
      document.querySelector('input[type="file"]').value = '';
      setRefreshData(true);
      setTimeout(() => closeModal(), 2000);
    } catch (error) {
      console.error('Upload error:', error);
      setUploadStatus(`❌ Upload failed: ${error.message}`);
    }
  };

  const closeModal = () => {
    setBulkUploadModal(false);
    setUploadStatus('');
    setSelectedFile(null);
  };

  const handleCheckboxChange = (id) => {
    if (!hasPermission) {
      alert('You do not have permission to select users for deletion');
      return;
    }
    setSelectedUsers((prevSelected) => {
      if (prevSelected.includes(id)) {
        return prevSelected.filter((userId) => userId !== id);
      } else {
        return [...prevSelected, id];
      }
    });
  };

  const handleSelectAll = () => {
    if (!hasPermission) return;
    
    if (selectedUsers.length === paginatedData.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(paginatedData.map(item => item._id));
    }
  };

  const handleDeleteUser = async () => {
    if (!hasPermission) {
      alert('You do not have permission to delete users');
      return;
    }

    if (selectedUsers.length === 0) {
      alert("Please select users to delete");
      return;
    }

    const confirmDeletion = window.confirm(
      `Are you sure you want to delete ${selectedUsers.length} user(s)?`
    );

    if (!confirmDeletion) {
      return;
    }

    try {
      await api.deleteOrgUsers({ orgUserIds: selectedUsers });
      alert('✅ Users deleted successfully!');
      setSelectedUsers([]);
      setRefreshData(true);
    } catch (error) {
      console.error('Error deleting users:', error.message);
      alert(`❌ Error: ${error.message}`);
    }
  };

  const downloadCSV = () => {
    if (!allData.length) {
      alert('No data available to download');
      return;
    }

    const fieldsToExport = ['name', 'email', 'role', 'phoneNo'];
    const headers = fieldsToExport.filter(field => 
      allData.some(item => item[field] !== undefined && item[field] !== null)
    );

    const csvRows = [];
    csvRows.push(headers.join(','));

    allData.forEach(item => {
      const row = headers.map(header => {
        const value = item[header] !== undefined && item[header] !== null
          ? String(item[header]).replace(/"/g, '""')
          : '';
        return `"${value}"`;
      });
      csvRows.push(row.join(','));
    });

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'org_users_export.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadTemplate = () => {
    const headers = ['name', 'email', 'role', 'phoneNo'];
    const csvContent = headers.join(',');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'org_users_upload_template.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Get role badge color
  const getRoleBadgeColor = (role) => {
    const roleColors = {
      'managing-director': 'danger',
      'ceo-director': 'danger',
      'admin': 'danger',
      'sales-engineer': 'info',
      'sales-manager': 'warning',
      'engineer': 'info',
      'engineering-manager': 'warning',
      'purchase-executive': 'info',
      'purchase-manager': 'warning',
      'store-keeper': 'secondary',
      'stores-manager': 'warning',
      'production-engineer': 'info',
      'production-manager': 'warning',
      'quality-engineer': 'info',
      'quality-manager': 'warning',
      'project-engineer': 'info',
      'project-manager': 'warning',
      'finance-assistant': 'secondary',
      'finance-manager': 'warning',
      'service-engineer': 'info',
      'service-manager': 'warning',
      'hr-representative': 'secondary',
      'hr-manager': 'warning',
      'system-administrator': 'dark',
    };
    return roleColors[role] || 'primary';
  };

  if (loading) {
    return (
      <CContainer fluid>
        <div className="text-center py-5">
          <CSpinner color="primary" />
          <p className="mt-2">Loading users...</p>
        </div>
      </CContainer>
    );
  }

  return (
    <>
      <CContainer fluid>
        <CRow>
          <CCol xs={12}>
            <CCard className="mb-3 shadow-sm">

              <CCardHeader>
                <div className='d-md-flex d-xsm-block justify-content-between text-center align-items-center'>
                  <div>
                    <strong>Manage Organization Users</strong>
                    {currentUserRole && (
                      <CBadge color="secondary" className="ms-2">
                        {currentUserRole}
                      </CBadge>
                    )}
                    <span className="ms-2 text-muted" style={{ fontSize: '14px' }}>
                      Total: {allData.length} users
                    </span>
                  </div>
                  <div className='d-md-flex d-xsm-block justify-content-between text-center align-items-center gap-2'>
                    {hasPermission ? (
                      <>
                        <CButton 
                          color="primary"
                          onClick={handleAddButtonClick}
                          className="mb-2 mb-md-0"
                        >
                          <CIcon icon={cilPlus} className="me-1" />
                          Add User
                        </CButton>
                        <CButton 
                          color="info"
                          onClick={handleBulkUploadClick}
                          className="mb-2 mb-md-0"
                        >
                          Bulk Upload
                        </CButton>
                        <CButton 
                          color="danger"
                          onClick={handleDeleteUser}
                          className="mb-2 mb-md-0"
                          disabled={selectedUsers.length === 0}
                        >
                          <CIcon icon={cilTrash} className="me-1" />
                          Delete ({selectedUsers.length})
                        </CButton>
                        <CButton 
                          color="success"
                          onClick={downloadCSV}
                          className="mb-2 mb-md-0"
                        >
                          <CIcon icon={cilCloudDownload} className="me-1" />
                          Export
                        </CButton>
                      </>
                    ) : (
                      <span className="text-muted">View Only</span>
                    )}
                  </div>
                </div>
                {!hasPermission && (
                  <div className="text-muted text-center mt-2" style={{ fontSize: '14px' }}>
                    <em>You have view-only access. Only Managing Director and CEO Director can manage users.</em>
                  </div>
                )}
              </CCardHeader>

              <CCardBody className="p-2 p-md-3">
                {/* Search Filters */}
                <div className="row mb-3">
                  <div className="col-md-3 col-sm-6 mb-2">
                    <CFormInput
                      placeholder="🔍 Search by Name"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <div className="col-md-3 col-sm-6 mb-2">
                    <CFormInput
                      placeholder="🔍 Search by Email"
                      value={searchTerm2}
                      onChange={(e) => setSearchTerm2(e.target.value)}
                    />
                  </div>
                  <div className="col-md-3 col-sm-6 mb-2">
                    <CFormInput
                      placeholder="🔍 Search by Role"
                      value={searchTerm3}
                      onChange={(e) => setSearchTerm3(e.target.value)}
                    />
                  </div>
                  <div className="col-md-3 col-sm-6 mb-2">
                    <CFormInput
                      placeholder="🔍 Search by Phone"
                      value={searchTerm4}
                      onChange={(e) => setSearchTerm4(e.target.value)}
                    />
                  </div>
                </div>

                {/* Desktop Table View */}
                <div className="d-none d-md-block">
                  <div style={{ overflowX: "auto" }}>
                    <CTable align="middle" hover className="mb-0 border">
                      <CTableHead className="text-nowrap">
                        <CTableRow>
                          <CTableHeaderCell>
                            {hasPermission && (
                              <CFormCheck
                                checked={paginatedData.length > 0 && selectedUsers.length === paginatedData.length}
                                onChange={handleSelectAll}
                              />
                            )}
                          </CTableHeaderCell>
                          <CTableHeaderCell>Profile</CTableHeaderCell>
                          <CTableHeaderCell>Name</CTableHeaderCell>
                          <CTableHeaderCell>Email</CTableHeaderCell>
                          <CTableHeaderCell>Role</CTableHeaderCell>
                          <CTableHeaderCell>Phone</CTableHeaderCell>
                          <CTableHeaderCell>Actions</CTableHeaderCell>
                        </CTableRow>
                      </CTableHead>

                      <CTableBody>
                        {paginatedData.length > 0 ? (
                          paginatedData.map((item) => (
                            <CTableRow key={item._id}>
                              <CTableDataCell>
                                {hasPermission && (
                                  <CFormCheck
                                    checked={selectedUsers.includes(item._id)}
                                    onChange={() => handleCheckboxChange(item._id)}
                                  />
                                )}
                              </CTableDataCell>
                              <CTableDataCell>
                                <UserAvatar 
                                  name={item.name} 
                                  profilePic={item.profilePic}
                                  size={45}
                                />
                              </CTableDataCell>
                              <CTableDataCell><strong>{item.name || 'N/A'}</strong></CTableDataCell>
                              <CTableDataCell>{item.email || 'N/A'}</CTableDataCell>
                              <CTableDataCell>
                                <CBadge color={getRoleBadgeColor(item.role)}>
                                  {item.role || 'N/A'}
                                </CBadge>
                              </CTableDataCell>
                              <CTableDataCell>{item.phoneNo || 'N/A'}</CTableDataCell>

                              <CTableDataCell>
                                {hasPermission ? (
                                  <CButton
                                    size="sm"
                                    color="warning"
                                    onClick={() => handleEditClick(item._id)}
                                  >
                                    <CIcon icon={cilPencil} />
                                  </CButton>
                                ) : (
                                  <span className="text-muted small">View Only</span>
                                )}
                              </CTableDataCell>
                            </CTableRow>
                          ))
                        ) : (
                          <CTableRow>
                            <CTableDataCell colSpan="7" className="text-center py-4">
                              <CIcon icon={cilUser} size="xl" className="text-muted mb-2" />
                              <p className="text-muted mb-0">No users found</p>
                            </CTableDataCell>
                          </CTableRow>
                        )}
                      </CTableBody>
                    </CTable>
                  </div>
                </div>

                {/* Mobile View */}
                <div className="d-md-none">
                  {paginatedData.length > 0 ? (
                    paginatedData.map((item) => (
                      <CCard key={item._id} className="mb-2 shadow-sm">
                        <CCardBody className="p-2">
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <div className="d-flex align-items-center gap-2">
                              {hasPermission && (
                                <CFormCheck
                                  checked={selectedUsers.includes(item._id)}
                                  onChange={() => handleCheckboxChange(item._id)}
                                />
                              )}
                              <UserAvatar 
                                name={item.name} 
                                profilePic={item.profilePic}
                                size={45}
                              />
                            </div>

                            {hasPermission ? (
                              <CButton
                                size="sm"
                                color="warning"
                                onClick={() => handleEditClick(item._id)}
                              >
                                <CIcon icon={cilPencil} />
                              </CButton>
                            ) : (
                              <span className="text-muted small">View Only</span>
                            )}
                          </div>

                          <div className="small">
                            <div><strong>{item.name || 'N/A'}</strong></div>
                            <div className="text-muted">{item.email || 'N/A'}</div>
                            <div>Role: <CBadge color={getRoleBadgeColor(item.role)}>{item.role || 'N/A'}</CBadge></div>
                            <div>Phone: {item.phoneNo || 'N/A'}</div>
                          </div>
                        </CCardBody>
                      </CCard>
                    ))
                  ) : (
                    <CCard className="mb-2">
                      <CCardBody className="text-center py-4">
                        <CIcon icon={cilUser} size="xl" className="text-muted mb-2" />
                        <p className="text-muted mb-0">No users found</p>
                      </CCardBody>
                    </CCard>
                  )}
                </div>

                {/* Results count */}
                <div className="mt-2 text-muted small">
                  Showing {paginatedData.length} of {displayData.length} users
                  {searchTerm || searchTerm2 || searchTerm3 || searchTerm4 ? ' (filtered)' : ''}
                </div>

              </CCardBody>

              {totalPages > 1 && (
                <CCardFooter className="bg-white">
                  <div className="d-flex justify-content-center justify-content-md-end">
                    {renderPagination()}
                  </div>
                </CCardFooter>
              )}

            </CCard>
          </CCol>
        </CRow>

        {/* Bulk Upload Modal */}
        <CModal visible={bulkUploadModal} onClose={closeModal} size="lg">
          <CModalHeader>
            <CModalTitle>Bulk Upload Organization Users</CModalTitle>
          </CModalHeader>
          <CModalBody>
            <div className="mb-3">
              <CButton 
                color="secondary" 
                onClick={downloadTemplate}
                className="mb-2"
              >
                📥 Download Template
              </CButton>
              <p className="text-muted small">Download the template CSV file to see the required format.</p>
            </div>
            
            <CFormInput
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              label="Select a CSV file"
            />
            
            <small className="text-muted d-block mt-2">
              <strong>Required columns:</strong> name, email, role, phoneNo<br/>
              <strong>Allowed roles:</strong> managing-director, ceo-director, sales-engineer, sales-manager, 
              engineer, engineering-manager, purchase-executive, purchase-manager, store-keeper, stores-manager,
              production-engineer, production-manager, quality-engineer, quality-manager, project-engineer,
              project-manager, finance-assistant, finance-manager, service-engineer, service-manager,
              hr-representative, hr-manager, system-administrator
            </small>
            
            {uploadStatus && (
              <p className={`mt-2 ${uploadStatus.includes('✅') ? 'text-success' : 'text-danger'}`}>
                {uploadStatus}
              </p>
            )}
          </CModalBody>
          <CModalFooter>
            <CButton color="secondary" onClick={closeModal}>
              Cancel
            </CButton>
            <CButton color="primary" onClick={handleFileUpload} disabled={!selectedFile}>
              Upload
            </CButton>
          </CModalFooter>
        </CModal>
      </CContainer>
    </>
  );
};

export default ManageOrgUsers;
// import React, { useEffect, useState } from 'react';
// import {
//   CCard,
//   CCardBody,
//   CCardFooter,
//   CCardHeader,
//   CCol,
//   CRow,
//   CTable,
//   CTableBody,
//   CTableDataCell,
//   CTableHead,
//   CTableHeaderCell,
//   CTableRow,
//   CButton,
//   CFormInput,
//   CFormSelect,
//   CFormCheck,
//   CModal,
//   CModalHeader,
//   CModalTitle,
//   CModalBody,
//   CModalFooter,
//   CContainer
// } from '@coreui/react';
// import CIcon from '@coreui/icons-react';
// import { cilPeople, cilArrowRight, cilAlignLeft, cilArrowLeft, cilDelete, cilFile, cilUser, cilPencil  } from '@coreui/icons';
// import PlaceholderImage from '../../assets/images/placeholder.jpg';
// import DeleteIcon from '../../assets/images/delete.png';
// import { useNavigate } from 'react-router-dom';
// import { cilCloudDownload } from '@coreui/icons';
// // const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
// import { api } from "../../services/api";
// import { getConfig } from "../../config";



// const ManageOrgUsers = () => {
//   const [allData, setAllData] = useState([]); // Full dataset
//   // const [allFieldData, setAllFieldData] = useState([]); // Full dataset
//   const [displayData, setDisplayData] = useState([]); // Data after filtering, sorting, and pagination
//   const [searchTerm, setSearchTerm] = useState('');
//   const [searchTerm2, setSearchTerm2] = useState('');
//   const [searchTerm3, setSearchTerm3] = useState('');
//   const [searchTerm4, setSearchTerm4] = useState('');
//   const [searchTerm5, setSearchTerm5] = useState('');
//   const [searchTerm6, setSearchTerm6] = useState('');
//   const [searchTerm7, setSearchTerm7] = useState('');
//   // const [searchTerm8, setSearchTerm8] = useState('');
//   const [sortField, setSortField] = useState('');
//   const [filterAccepted, setFilterAccepted] = useState('');
//   const [currentPage, setCurrentPage] = useState(1);
//   const [bulkUploadModal, setBulkUploadModal] = useState(false);
//   const [selectedFile, setSelectedFile] = useState(null);
//   const [uploadStatus, setUploadStatus] = useState('');
//   const [selectedMaterials, setSelectedMaterials] = useState({ orgUserIds: [] });
//   const [refreshData, setRefreshData] = useState(true);
//   const itemsPerPage = 5;
//   const navigate = useNavigate();

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         // const response = await fetch(`${API_BASE_URL}/users`);
//         // if (!response.ok) {
//         //   throw new Error('Network response was not ok');
//         // }
//         const result = await api.getUsers();
//         setAllData(result || []);
//         setDisplayData(result || []);
//       } catch (err) {
//         console.error(err.message);
//       }
//     };

//     if (refreshData) {
//       fetchData();
//       // fetchFieldData();
//       setRefreshData(false); // Reset the refresh trigger after fetching
//     }
//   }, [refreshData]);

//   // Apply Search, Sort, and Filter
//   useEffect(() => {
//     let filteredData = [...allData];

//     // Apply search filter
//     if (searchTerm) {
//       filteredData = filteredData.filter(
//         (item) =>
//           item.field1?.toLowerCase().includes(searchTerm) 
//         // || item.part_number?.toLowerCase().includes(searchTerm)
//       );
//     }

//     if (searchTerm2) {
//       console.log("SearchTerm2")
//       filteredData = filteredData.filter(
//         (item) =>
//           item.field2?.toLowerCase().includes(searchTerm2) 
//         // || item.part_number?.toLowerCase().includes(searchTerm)
//       );
//     }
//     if (searchTerm3) {
//       filteredData = filteredData.filter(
//         (item) =>
//           item.field3?.toLowerCase().includes(searchTerm3) 
//         // || item.part_number?.toLowerCase().includes(searchTerm)
//       );
//     }
//     if (searchTerm4) {
//       filteredData = filteredData.filter(
//         (item) =>
//           item.field4?.toLowerCase().includes(searchTerm4) 
//         // || item.part_number?.toLowerCase().includes(searchTerm)
//       );
//     }
//     if (searchTerm5) {
//       filteredData = filteredData.filter(
//         (item) =>
//           item.field5?.toLowerCase().includes(searchTerm5) 
//         // || item.part_number?.toLowerCase().includes(searchTerm)
//       );
//     }
//     if (searchTerm6) {
//       filteredData = filteredData.filter(
//         (item) =>
//           item.field6?.toLowerCase().includes(searchTerm6) 
//         // || item.part_number?.toLowerCase().includes(searchTerm)
//       );
//     }
//     if (searchTerm7) {
//       filteredData = filteredData.filter(
//         (item) =>
//           item.field7?.toLowerCase().includes(searchTerm7) 
//         // || item.part_number?.toLowerCase().includes(searchTerm)
//       );
//     }
//     setDisplayData(filteredData);
//     setCurrentPage(1); // Reset to the first page after applying filters/sorts
//   }, [searchTerm, searchTerm2, searchTerm3, searchTerm4, searchTerm5, searchTerm6, searchTerm7, filterAccepted, sortField, allData]);

//   // console.log(displayData)
//   // Paginate Data
//   const paginatedData = displayData.slice(
//     (currentPage - 1) * itemsPerPage,
//     currentPage * itemsPerPage
//   );

//   const handlePageChange = (page) => {
//     if (page > 0 && page <= Math.ceil(displayData.length / itemsPerPage)) {
//       setCurrentPage(page);
//     }
//   };


//   const renderPagination = () => {
//     const totalPages = Math.ceil(displayData.length / itemsPerPage);
//     const paginationButtons = [];
  
//     if (totalPages <= 1) return null; // No pagination if there's only one page
  
//     // First Page Button
//     if (currentPage !== 1) {
//       paginationButtons.push(
//         <CButton
//           key={1}
//           color="secondary"
//           className="mx-1"
//           onClick={() => handlePageChange(1)}
//         >
//           1
//         </CButton>
//       );
//     }
  
//     // Ellipsis before active page
//     if (currentPage > 3) {
//       paginationButtons.push(<span key="left-ellipsis" className="mx-2">...</span>);
//     }
  
//     // Previous Page Button
//     if (currentPage > 1) {
//       paginationButtons.push(
//         <CButton
//           key="prev"
//           color="secondary"
//           className="mx-1"
//           onClick={() => handlePageChange(currentPage - 1)}
//         >
//           <CIcon icon={cilArrowLeft} />
//         </CButton>
//       );
//     }
  
//     // Current Page Button
//     paginationButtons.push(
//       <CButton
//         key={currentPage}
//         color="primary"
//         className="mx-1"
//       >
//         {currentPage}
//       </CButton>
//     );
  
//     // Next Page Button
//     if (currentPage < totalPages) {
//       paginationButtons.push(
//         <CButton
//           key="next"
//           color="secondary"
//           className="mx-1"
//           onClick={() => handlePageChange(currentPage + 1)}
//         >
//           <CIcon icon={cilArrowRight} />
//         </CButton>
//       );
//     }
  
//     // Ellipsis after active page
//     if (currentPage < totalPages - 2) {
//       paginationButtons.push(<span key="right-ellipsis" className="mx-2">...</span>);
//     }
  
//     // Last Page Button
//     if (currentPage !== totalPages) {
//       paginationButtons.push(
//         <CButton
//           key={totalPages}
//           color="secondary"
//           className="mx-1"
//           onClick={() => handlePageChange(totalPages)}
//         >
//           {totalPages}
//         </CButton>
//       );
//     }
  
//     return paginationButtons;
//   };

//   // Handle Row Click
//   // const handleRowClick = (partId) => {
//   //   navigate(`/part/${partId}`);
//   // };

//   const handleEditClick = (orgUserId) => {
//     navigate(`/org-user-update/${orgUserId}`);
//   };

//   // Handle Row Click
//   const handleAddButtonClick = () => {
//     navigate(`/org-user-register`);
//   };

//   const handleBulkUploadClick = () => {
//     setBulkUploadModal(true);
//   };

//   const handleFileChange = (e) => {
//     setSelectedFile(e.target.files[0]);
//   };

//   const handleFileUpload = async () => {
//     if (!selectedFile) {
//       setUploadStatus('Please select a file.');
//       return;
//     }

//     const formData = new FormData();
//     formData.append('file', selectedFile);

//     try {
//       // const response = await fetch(`${API_BASE_URL}/api/v1/material/bulk`, {
//       //   method: 'POST',
//       //   body: formData,
//       // });

//       await api.uploadUsersCSV(selectedFile);

//       setUploadStatus('File uploaded successfully!');
//       setSelectedFile(null);
//       document.querySelector('input[type="file"]').value = '';

//       // if (response.ok) {
//       //   setUploadStatus('File uploaded successfully!');
//       //   setSelectedFile(null);
//       //   document.querySelector('input[type="file"]').value = ''; // Clear the input field
//       // } else {
//       //   setUploadStatus('File upload failed. Please try again.');
//       // }
//     } catch (error) {
//       setUploadStatus('An error occurred while uploading the file.');
//     }
//   };

//   const closeModal = () => {
//     setBulkUploadModal(false);
//     setUploadStatus('');
//     setSelectedFile(null);
//   };

//   const handleCheckboxChange = (id) => {
//     setSelectedMaterials((prevState) => {
//       const newSelected = prevState.orgUserIds.includes(id)
//         ? prevState.orgUserIds.filter((materialId) => materialId !== id)
//         : [...prevState.orgUserIds, id];
//         return { orgUserIds: newSelected };
//       });
//       // console.log(orgUserIds)
//   };

//   // console.log(selectedMaterials)

//   const handleDeleteUser = async () => {

//     if (!selectedMaterials.orgUserIds || selectedMaterials.orgUserIds.length === 0) {
//       alert("Select User to Delete");
//       return;
//     }

//     // Add confirmation
//   const confirmDeletion = window.confirm(
//     "Are you sure you want to delete?"
//   );

//   if (!confirmDeletion) {
//     // If user cancels, exit the function
//     return;
//   }
  
//     try {
//       // const response = await fetch(`${API_BASE_URL}/users/delete`, {
//       //   method: 'Delete',
//       //   headers: {
//       //     'Content-Type': 'application/json',
//       //   },
//       //   body: JSON.stringify(selectedMaterials),
//       // });
//       const data = await api.deleteUsers(selectedMaterials);
//       alert(data.message); // Display success message
//       setRefreshData(true); // Trigger data refresh after deletion  
//       // const data = await response.json();
  
//       // if (response.ok) {
//       //   alert(data.message); // Display success message
//       //   setRefreshData(true);
//       // } else {
//       //   throw new Error(data.message || 'Failed to delete materials');
//       // }
//     } catch (error) {
//       console.error('Error deleting materials:', error.message);
//       alert(`Error: ${error.message}`);
//     }
//   };

//   // console.log(allFieldData)
  

//   const downloadCSV = () => {
//     if (!allData.length) {
//       alert('No data available to download');
//       return;
//     }
  
//     // Get headers from the first object in allData
//     const headers = Object.keys(allData[0]);
    
//     // Create CSV content
//     const csvRows = [];
    
//     // Add headers row
//     csvRows.push(headers.join(','));
    
//     // Add data rows
//     allData.forEach(item => {
//       const row = headers.map(header => {
//         // Escape quotes and handle undefined/null values
//         const value = item[header] !== undefined && item[header] !== null 
//           ? String(item[header]).replace(/"/g, '""') 
//           : '';
//         return `"${value}"`;
//       });
//       csvRows.push(row.join(','));
//     });
  
//     const csvContent = csvRows.join('\n');
    
//     // Create download link
//     const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
//     const url = URL.createObjectURL(blob);
//     const link = document.createElement('a');
//     link.setAttribute('href', url);
//     link.setAttribute('download', 'data_export.csv');
//     link.style.visibility = 'hidden';
    
//     // Trigger download
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//   };


//   const downloadFilteredKeysTemplate = () => {
//     if (!allData.length) {
//       alert('No data available to extract keys');
//       return;
//     }
  
//     // Get keys and exclude _id and __v
//     const keys = Object.keys(allData[0]).filter(
//       key => key !== '_id' && key !== '__v'
//     );
  
//     // Create CSV content
//     const csvContent = keys.join(',');
  
//     // Trigger download
//     const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
//     const url = URL.createObjectURL(blob);
//     const link = document.createElement('a');
//     link.setAttribute('href', url);
//     link.setAttribute('download', 'data_template.csv');
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//   };
//   return (
//     <>
//       <CContainer fluid>
//         <CRow>
//           <CCol xs={12}>
//             <CCard className="mb-3 shadow-sm">

//               {/* 🔥 HEADER */}
//               <CCardHeader>
//                 <div className='d-md-flex d-xsm-block justify-content-between text-center align-items-center'>
//                   <strong>Manage User</strong>
//                   {/* <h3>Manage User</h3> */}
//                   <div className='d-md-flex d-xsm-block justify-content-between text-center align-items-center gap-2'>
//                     <button onClick={handleAddButtonClick} style={{backgroundColor:"#323a49", color:"white", borderRadius:"10px", borderWidth: "1px", paddingInline:"20px"}}>Add User</button>
//                     {/* <CButton 
//                       color="primary" 
//                       onClick={downloadCSV}
//                     >
//                       <CIcon icon={cilCloudDownload} className="me-2" />
//                       Export to CSV
//                     </CButton> */}
//                     <button className='ms-2 mt-md-0 mt-sm-2' onClick={handleDeleteUser} style={{backgroundColor:"#323a49", color:"white", borderRadius:"10px", borderWidth: "1px", paddingInline:"15px"}}><img width="20px" src={DeleteIcon} alt="delete" /></button>
//                   </div>
//                 </div>
//               </CCardHeader>

//               <CCardBody className="p-2 p-md-3">

//                 {/* 📋 TABLE (Desktop) */}
//                 <div className="d-none d-md-block">
//                   <div style={{ overflowX: "auto" }}>
//                     <CTable align="middle" hover className="mb-0 border">

//                       <CTableHead className="text-nowrap">
//                         <CTableRow>
//                           <CTableHeaderCell>Profile</CTableHeaderCell>
//                           <CTableHeaderCell>Name</CTableHeaderCell>
//                           <CTableHeaderCell>Email</CTableHeaderCell>
//                           <CTableHeaderCell>Role</CTableHeaderCell>
//                           <CTableHeaderCell>Phone</CTableHeaderCell>
//                           <CTableHeaderCell>Edit</CTableHeaderCell>
//                         </CTableRow>
//                       </CTableHead>

//                       <CTableBody>
//                         {paginatedData.map((item) => (
//                           <CTableRow key={item._id}>

//                             {/* PROFILE */}
//                             <CTableDataCell>
//                               <div className="d-flex align-items-center gap-2">
//                                 <CFormCheck
//                                   checked={selectedMaterials.orgUserIds.includes(item._id)}
//                                   onChange={() => handleCheckboxChange(item._id)}
//                                 />

//                                 <img
//                                   // src={`${API_BASE_URL}${item?.profilePic}`}
//                                   src={`${getConfig().API_URL}${item?.profilePic}`}
//                                   alt="user"
//                                   style={{
//                                     width: "45px",
//                                     height: "45px",
//                                     borderRadius: "50%",
//                                     objectFit: "cover",
//                                   }}
//                                 />
//                               </div>
//                             </CTableDataCell>

//                             <CTableDataCell>{item.name}</CTableDataCell>
//                             <CTableDataCell>{item.email}</CTableDataCell>
//                             <CTableDataCell>{item.role}</CTableDataCell>
//                             <CTableDataCell>{item.phoneNo}</CTableDataCell>

//                             {/* EDIT */}
//                             <CTableDataCell>
//                               <CButton
//                                 size="sm"
//                                 color="warning"
//                                 onClick={() => handleEditClick(item._id)}
//                               >
//                                 <CIcon icon={cilPencil} />
//                               </CButton>
//                             </CTableDataCell>

//                           </CTableRow>
//                         ))}
//                       </CTableBody>

//                     </CTable>
//                   </div>
//                 </div>

//                 {/* 📱 MOBILE VIEW */}
//                 <div className="d-md-none">
//                   {paginatedData.map((item) => (
//                     <CCard key={item._id} className="mb-2 shadow-sm">
//                       <CCardBody className="p-2">

//                         {/* HEADER */}
//                         <div className="d-flex justify-content-between align-items-center mb-2">
//                           <div className="d-flex align-items-center gap-2">
//                             <CFormCheck
//                               checked={selectedMaterials.orgUserIds.includes(item._id)}
//                               onChange={() => handleCheckboxChange(item._id)}
//                             />

//                             <img
//                               // src={`${API_BASE_URL}${item?.profilePic}`}
//                               src={`${getConfig().API_URL}${item?.profilePic}`}
//                               alt="user"
//                               style={{
//                                 width: "45px",
//                                 height: "45px",
//                                 borderRadius: "50%",
//                                 objectFit: "cover",
//                               }}
//                             />
//                           </div>

//                           <CButton
//                             size="sm"
//                             color="warning"
//                             onClick={() => handleEditClick(item._id)}
//                           >
//                             <CIcon icon={cilPencil} />
//                           </CButton>
//                         </div>

//                         {/* DETAILS */}
//                         <div className="small">
//                           <div><strong>{item.name}</strong></div>
//                           <div className="text-muted">{item.email}</div>
//                           <div>Role: {item.role}</div>
//                           <div>Phone: {item.phoneNo}</div>
//                         </div>

//                       </CCardBody>
//                     </CCard>
//                   ))}
//                 </div>

//               </CCardBody>

//               {/* 📄 PAGINATION */}
//               <CCardFooter className="bg-white">
//                 <div className="d-flex justify-content-center justify-content-md-end">
//                   {renderPagination()}
//                 </div>
//               </CCardFooter>

//             </CCard>
//           </CCol>
//         </CRow>

//         {/* Bulk Upload Modal */}
//         <CModal visible={bulkUploadModal} onClose={closeModal}>
//           <CModalHeader>
//             <CModalTitle>Bulk Upload</CModalTitle>
//           </CModalHeader>
//           <CModalBody>
//             <CFormInput
//               type="file"
//               accept=".csv"
//               onChange={handleFileChange}
//               label="Select a CSV file"
//             />
//             {uploadStatus && <p style={{ marginTop: '10px' }}>{uploadStatus}</p>}
//           </CModalBody>
//           <CModalFooter>
//             <CButton color="secondary" onClick={closeModal}>
//               Cancel
//             </CButton>
//             <CButton color="primary" onClick={handleFileUpload}>
//               Upload
//             </CButton>
//           </CModalFooter>
//         </CModal>
//       </CContainer>
//     </>
//   );
// };

// export default ManageOrgUsers;
