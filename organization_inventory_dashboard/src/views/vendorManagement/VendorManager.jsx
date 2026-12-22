// VendorManager.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CContainer,
  CCard,
  CCardHeader,
  CCardBody,
  CRow,
  CCol,
  CFormInput,
  CButton,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CSpinner,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CBadge,
  CAlert,
  CForm,
  CFormCheck,
} from "@coreui/react";
import { api } from "../../services/api";

const VendorManager = () => {
  const navigate = useNavigate();
  const [vendors, setVendors] = useState([]);
  const [filteredVendors, setFilteredVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [visible, setVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [currentUserRole, setCurrentUserRole] = useState('');
  const [hasEditDeletePermission, setHasEditDeletePermission] = useState(false);

  // Bulk upload states
  const [bulkUploadVisible, setBulkUploadVisible] = useState(false);
  const [csvData, setCsvData] = useState([]);
  const [csvErrors, setCsvErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadSummary, setUploadSummary] = useState(null);

  // Roles that have permission to Edit and Delete vendors
  const authorizedRoles = ['managing-director', 'ceo-director', 'org-admin'];

  // Check if current user has edit/delete permission
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const role = user?.role || '';
    setCurrentUserRole(role);
    setHasEditDeletePermission(authorizedRoles.includes(role));
  }, []);

  // Always visible fields (cannot be hidden)
  const alwaysVisibleFields = [
    'uvn',
    'vendorCompanyName',
    'vendorGST',
    // 'vendorEmail',
    // 'vendorPhone',
    'status',
    'actions'
  ];

  // Toggleable fields (can be shown/hidden)
  const toggleableFields = [
    { fieldName: 'vendorContactPerson', label: 'Contact Person' },
    { fieldName: 'vendorCity', label: 'City' },
    { fieldName: 'vendorState', label: 'State' },
    { fieldName: 'vendorCountry', label: 'Country' },
    { fieldName: 'vendorDefaultPaymentTerms', label: 'Payment Terms' },
    { fieldName: 'vendorDefaultPaymentDescription', label: 'Default Payment Description' },
    { fieldName: 'vendorStreetAddress', label: 'Street Address' },
    { fieldName: 'vendorEmail', label: 'Email' },
    { fieldName: 'vendorPhone', label: 'Phone' },
    { fieldName: 'vendorPinCode', label: 'Pin Code' },
    { fieldName: 'vendorBankName', label: 'Bank Name' },
    { fieldName: 'vendorBankAddress', label: 'Bank Address' },
    { fieldName: 'vendorAccountNumber', label: 'Account Number' },
    { fieldName: 'vendorIFSC', label: 'IFSC' },
  ];

  // Helper function to get field labels
  function getFieldLabel(fieldName) {
    const labels = {
      uvn: 'UVN',
      vendorCompanyName: 'Company Name',
      vendorGST: 'GST Number',
      vendorEmail: 'Email',
      vendorBankName: 'Bank Name',
      vendorBankAddress: 'Bank Address',
      vendorAccountNumber: 'Account Number',
      vendorIFSC: 'IFSC',
      vendorPhone: 'Phone',
      vendorContactPerson: 'Contact Person',
      vendorStreetAddress: 'Vendor Street Address',
      vendorCity: 'City',
      vendorState: 'State',
      vendorPinCode: 'Pin Code',
      vendorCountry: 'Country',
      vendorDefaultPaymentTerms: 'Payment Terms',
      vendorDefaultPaymentDescription: 'Payment Description',
      status: 'Status',
      actions: 'Actions',
    };
    return labels[fieldName] || fieldName;
  }

  const [visibleToggleableFields, setVisibleToggleableFields] = useState([]);

  const [form, setForm] = useState({
    vendorGST: "",
    vendorCompanyName: "",
    vendorDefaultPaymentTerms: "",
    vendorDefaultPaymentDescription: "",
    vendorContactPerson: "",
    vendorStreetAddress: "",
    vendorCity: "",
    vendorState: "",
    vendorPinCode: "",
    vendorCountry: "",
    vendorPhone: "",
    vendorEmail: "",
    vendorBankName: "",
    vendorBankAddress: "",
    vendorAccountNumber: "",
    vendorIFSC: "",
  });

  useEffect(() => {
    loadVendors();
  }, []);

  useEffect(() => {
    if (!Array.isArray(vendors)) {
      setFilteredVendors([]);
      return;
    }

    if (!search.trim()) {
      setFilteredVendors(vendors);
      return;
    }

    const searchLower = search.toLowerCase().trim();
    
    const filtered = vendors.filter((v) => {
      const formattedUVN = v.uvn ? `WVN-${String(v.uvn).padStart(1, '0')}` : '';
      const rawUVN = v.uvn ? String(v.uvn) : '';
      
      return (
        rawUVN.includes(search) ||
        formattedUVN.toLowerCase().includes(searchLower) ||
        v.vendorCompanyName?.toLowerCase().includes(searchLower) ||
        v.vendorGST?.toLowerCase().includes(searchLower) ||
        v.vendorEmail?.toLowerCase().includes(searchLower) ||
        v.vendorPhone?.toLowerCase().includes(searchLower) ||
        v.vendorContactPerson?.toLowerCase().includes(searchLower)
      );
    });
    setFilteredVendors(filtered);
  }, [search, vendors]);

  const loadVendors = async () => {
    try {
      setLoading(true);
      const response = await api.getVendors();
      
      let vendorData = [];
      if (response && response.data) {
        vendorData = Array.isArray(response.data) ? response.data : [];
      } else if (Array.isArray(response)) {
        vendorData = response;
      } else if (response && response.success && Array.isArray(response.data)) {
        vendorData = response.data;
      }
      
      setVendors(vendorData);
      setFilteredVendors(vendorData);
    } catch (err) {
      console.error(err);
      alert("Failed to load vendors: " + err.message);
      setVendors([]);
      setFilteredVendors([]);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormErrors({});
    setForm({
      vendorGST: "",
      vendorCompanyName: "",
      vendorDefaultPaymentTerms: "",
      vendorDefaultPaymentDescription: "",
      vendorContactPerson: "",
      vendorStreetAddress: "",
      vendorCity: "",
      vendorState: "",
      vendorPinCode: "",
      vendorCountry: "",
      vendorPhone: "",
      vendorEmail: "",
      vendorBankName: "",
      vendorBankAddress: "",
      vendorAccountNumber: "",
      vendorIFSC: "",
    });
  };

  const openCreateModal = () => {
    resetForm();
    setVisible(true);
  };

  const openEditModal = (vendor) => {
    if (!hasEditDeletePermission) {
      alert('You do not have permission to edit vendors');
      return;
    }
    setEditingId(vendor._id);
    setFormErrors({});
    setForm({
      vendorGST: vendor.vendorGST || "",
      vendorCompanyName: vendor.vendorCompanyName || "",
      vendorDefaultPaymentTerms: vendor.vendorDefaultPaymentTerms || "",
      vendorDefaultPaymentDescription: vendor.vendorDefaultPaymentDescription || "",
      vendorContactPerson: vendor.vendorContactPerson || "",
      vendorStreetAddress: vendor.vendorStreetAddress || "",
      vendorCity: vendor.vendorCity || "",
      vendorState: vendor.vendorState || "",
      vendorPinCode: vendor.vendorPinCode || "",
      vendorCountry: vendor.vendorCountry || "",
      vendorPhone: vendor.vendorPhone || "",
      vendorEmail: vendor.vendorEmail || "",
      vendorBankName: vendor.vendorBankName || "",
      vendorBankAddress: vendor.vendorBankAddress || "",
      vendorAccountNumber: vendor.vendorAccountNumber || "",
      vendorIFSC: vendor.vendorIFSC || "",
    });
    setVisible(true);
  };

  const validateForm = () => {
    const errors = {};

    // Required fields
    if (!form.vendorGST || form.vendorGST.trim() === '') {
      errors.vendorGST = 'Vendor GST is required';
    }

    if (!form.vendorCompanyName || form.vendorCompanyName.trim() === '') {
      errors.vendorCompanyName = 'Vendor Company Name is required';
    }

    if (!form.vendorContactPerson || form.vendorContactPerson.trim() === '') {
      errors.vendorContactPerson = 'Vendor Contact Person is required';
    }

    if (!form.vendorStreetAddress || form.vendorStreetAddress.trim() === '') {
      errors.vendorStreetAddress = 'Vendor Street Address is required';
    }

    if (!form.vendorCity || form.vendorCity.trim() === '') {
      errors.vendorCity = 'Vendor City is required';
    }

    if (!form.vendorState || form.vendorState.trim() === '') {
      errors.vendorState = 'Vendor State is required';
    }

    if (!form.vendorCountry || form.vendorCountry.trim() === '') {
      errors.vendorCountry = 'Vendor Country is required';
    }

    if (!form.vendorPhone || form.vendorPhone.trim() === '') {
      errors.vendorPhone = 'Vendor Phone is required';
    }

    if (!form.vendorEmail || form.vendorEmail.trim() === '') {
      errors.vendorEmail = 'Vendor Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.vendorEmail)) {
      errors.vendorEmail = 'Invalid email format';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      const vendorData = {
        vendorGST: form.vendorGST,
        vendorCompanyName: form.vendorCompanyName,
        vendorDefaultPaymentTerms: form.vendorDefaultPaymentTerms,
        vendorDefaultPaymentDescription: form.vendorDefaultPaymentDescription,
        vendorContactPerson: form.vendorContactPerson,
        vendorStreetAddress: form.vendorStreetAddress,
        vendorCity: form.vendorCity,
        vendorState: form.vendorState,
        vendorPinCode: form.vendorPinCode,
        vendorCountry: form.vendorCountry,
        vendorPhone: form.vendorPhone,
        vendorEmail: form.vendorEmail,
        vendorBankName: form.vendorBankName,
        vendorBankAddress: form.vendorBankAddress,
        vendorAccountNumber: form.vendorAccountNumber,
        vendorIFSC: form.vendorIFSC,
      };

      if (editingId) {
        await api.updateVendor(editingId, vendorData);
        alert("Vendor updated successfully");
      } else {
        await api.createVendor(vendorData);
        alert("Vendor created successfully");
      }

      setVisible(false);
      resetForm();
      loadVendors();
    } catch (err) {
      console.error(err);
      alert(err.message || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    if (!hasEditDeletePermission) {
      alert('You do not have permission to delete vendors');
      return;
    }

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this vendor?"
    );
    if (!confirmDelete) return;

    try {
      await api.deleteVendor(id);
      alert("Vendor deleted successfully");
      loadVendors();
    } catch (err) {
      console.error(err);
      alert(err.message || "Delete failed");
    }
  };

  const isFieldVisible = (fieldName) => {
    if (alwaysVisibleFields.includes(fieldName)) {
      return true;
    }
    return visibleToggleableFields.includes(fieldName);
  };

  const getVisibleFields = () => {
    const visibleToggleable = toggleableFields
      .filter(field => visibleToggleableFields.includes(field.fieldName))
      .map(field => ({ fieldName: field.fieldName, label: field.label }));

    const alwaysVisibleWithoutStatusActions = alwaysVisibleFields
      .filter(f => f !== 'status' && f !== 'actions')
      .map(f => ({ fieldName: f, label: getFieldLabel(f) }));

    const statusField = { fieldName: 'status', label: getFieldLabel('status') };
    const actionsField = { fieldName: 'actions', label: getFieldLabel('actions') };

    return [
      ...alwaysVisibleWithoutStatusActions,
      ...visibleToggleable,
      statusField,
      ...(hasEditDeletePermission ? [actionsField] : [])
      // actionsField
    ];
  };

  const formatUVN = (uvn) => {
    if (!uvn) return '-';
    return `WVN-${String(uvn).padStart(0, '0')}`;
  };

  const renderCellValue = (vendor, fieldName) => {
    switch (fieldName) {
      case 'uvn':
        return formatUVN(vendor.uvn);
      case 'vendorCompanyName':
        return vendor.vendorCompanyName || '-';
      case 'vendorGST':
        return vendor.vendorGST || '-';
      case 'vendorEmail':
        return vendor.vendorEmail || '-';
      case 'vendorPhone':
        return vendor.vendorPhone || '-';
      case 'vendorContactPerson':
        return vendor.vendorContactPerson || '-';
      case 'vendorStreetAddress':
        return vendor.vendorStreetAddress || '-';
      case 'vendorCity':
        return vendor.vendorCity || '-';
      case 'vendorState':
        return vendor.vendorState || '-';
      case 'vendorPinCode':
        return vendor.vendorPinCode || '-';
      case 'vendorCountry':
        return vendor.vendorCountry || '-';
      case 'vendorDefaultPaymentTerms':
        return vendor.vendorDefaultPaymentTerms || '-';
      case 'vendorDefaultPaymentDescription':
        return vendor.vendorDefaultPaymentDescription || '-';
      case 'vendorBankName':
        return vendor.vendorBankName || '-';
      case 'vendorBankAddress':
        return vendor.vendorBankAddress || '-';
      case 'vendorAccountNumber':
        return vendor.vendorAccountNumber || '-';
      case 'vendorIFSC':
        return vendor.vendorIFSC || '-';
      case 'status':
        return <CBadge color="success">ACTIVE</CBadge>;
      case 'actions':
        return (
          <div className="d-flex gap-2">
            <CButton
              size="sm"
              color="info"
              onClick={() => navigate(`/vendor-view/${vendor._id}`)}
            >
              View
            </CButton>
            {hasEditDeletePermission && (
              <>
                <CButton
                  size="sm"
                  color="warning"
                  onClick={() => openEditModal(vendor)}
                >
                  Edit
                </CButton>
                <CButton
                  size="sm"
                  color="danger"
                  onClick={() => handleDelete(vendor._id)}
                >
                  Delete
                </CButton>
              </>
            )}
          </div>
        );
      default:
        return '-';
    }
  };

  // CSV Upload functions
  const validateVendorData = (row, index) => {
    const errors = {};
    
    if (!row["VENDOR GST"]?.trim()) {
      errors.gst = "Vendor GST is required";
    }
    
    if (!row["VENDOR COMPANY NAME"]?.trim()) {
      errors.companyName = "Vendor Company Name is required";
    }

    if (!row["VENDOR CONTACT PERSON"]?.trim()) {
      errors.contactPerson = "Vendor Contact Person is required";
    }

    if (!row["VENDOR EMAIL"]?.trim()) {
      errors.email = "Vendor Email is required";
    } else if (!isValidEmail(row["VENDOR EMAIL"])) {
      errors.email = "Invalid email format";
    }

    if (!row["VENDOR PHONE"]?.trim()) {
      errors.phone = "Vendor Phone is required";
    } else if (!isValidPhone(row["VENDOR PHONE"])) {
      errors.phone = "Invalid phone number";
    }

    return errors;
  };

  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const isValidPhone = (phone) => {
    return /^[0-9]{10,15}$/.test(phone.replace(/[\s\-()]/g, ''));
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const rows = parseCSV(text);
      
      if (rows.length === 0) {
        alert("CSV file is empty or invalid");
        return;
      }

      const errors = {};
      const validatedData = rows.map((row, index) => {
        const rowErrors = validateVendorData(row, index);
        if (Object.keys(rowErrors).length > 0) {
          errors[index] = rowErrors;
        }
        return row;
      });

      setCsvData(validatedData);
      setCsvErrors(errors);
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const parseCSV = (text) => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length === 0) return [];

    const parseRow = (line) => {
      const result = [];
      let current = '';
      let inQuotes = false;
      
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          result.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      result.push(current.trim());
      return result;
    };

    const headerRow = parseRow(lines[0]);
    const headers = headerRow.map(h => h.trim());

    const expectedHeaders = [
      "VENDOR GST",
      "VENDOR COMPANY NAME",
      "VENDOR DEFAULT PAYMENT TERMS",
      "VENDOR DEFAULT PAYMENT DESCRIPTION",
      "VENDOR CONTACT PERSON",
      "VENDOR ADDRESS STREET ADDRESS",
      "VENDOR CITY",
      "VENDOR STATE",
      "VENDOR PIN CODE",
      "VENDOR COUNTRY",
      "VENDOR PHONE",
      "VENDOR EMAIL",
      "VENDOR BANK NAME",
      "VENDOR BANK ADDRESS",
      "VENDOR ACCOUNT NUMBER",
      "VENDOR IFSC"
    ];

    const headerMatch = expectedHeaders.every(h => headers.includes(h));
    if (!headerMatch) {
      alert(`CSV must have these columns:\n${expectedHeaders.join(', ')}`);
      return [];
    }

    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const values = parseRow(lines[i]);
      const row = {};
      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });
      rows.push(row);
    }

    return rows;
  };

  const handleBulkSubmit = async () => {
    if (Object.keys(csvErrors).length > 0) {
      alert("Please fix all errors before submitting");
      return;
    }

    if (csvData.length === 0) {
      alert("No data to upload");
      return;
    }

    setIsSubmitting(true);
    try {
      const vendorsToUpload = csvData.map(row => ({
        vendorGST: row["VENDOR GST"]?.trim() || '',
        vendorCompanyName: row["VENDOR COMPANY NAME"]?.trim() || '',
        vendorDefaultPaymentTerms: row["VENDOR DEFAULT PAYMENT TERMS"]?.trim() || '',
        vendorDefaultPaymentDescription: row["VENDOR DEFAULT PAYMENT DESCRIPTION"]?.trim() || '',
        vendorContactPerson: row["VENDOR CONTACT PERSON"]?.trim() || '',
        vendorStreetAddress: row["VENDOR ADDRESS STREET ADDRESS"]?.trim() || '',
        vendorCity: row["VENDOR CITY"]?.trim() || '',
        vendorState: row["VENDOR STATE"]?.trim() || '',
        vendorPinCode: row["VENDOR PIN CODE"]?.trim() || '',
        vendorCountry: row["VENDOR COUNTRY"]?.trim() || '',
        vendorPhone: row["VENDOR PHONE"]?.trim() || '',
        vendorEmail: row["VENDOR EMAIL"]?.trim() || '',
        vendorBankName: row["VENDOR BANK NAME"]?.trim() || '',
        vendorBankAddress: row["VENDOR BANK ADDRESS"]?.trim() || '',
        vendorAccountNumber: row["VENDOR ACCOUNT NUMBER"]?.trim() || '',
        vendorIFSC: row["VENDOR IFSC"]?.trim() || '',
      }));

      const response = await api.bulkUploadVendors({ vendors: vendorsToUpload });
      
      if (response && response.success) {
        alert(response.message || `Successfully uploaded vendors!`);
        setBulkUploadVisible(false);
        setCsvData([]);
        setCsvErrors({});
        loadVendors();
      } else {
        alert("Upload completed but with warnings. Check console for details.");
      }
    } catch (err) {
      console.error('Bulk upload error:', err);
      alert("Bulk upload failed: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const downloadSampleCSV = () => {
    const headers = [
      "VENDOR GST",
      "VENDOR COMPANY NAME",
      "VENDOR DEFAULT PAYMENT TERMS",
      "VENDOR DEFAULT PAYMENT DESCRIPTION",
      "VENDOR CONTACT PERSON",
      "VENDOR ADDRESS STREET ADDRESS",
      "VENDOR CITY",
      "VENDOR STATE",
      "VENDOR PIN CODE",
      "VENDOR COUNTRY",
      "VENDOR PHONE",
      "VENDOR EMAIL",
      "VENDOR BANK NAME",
      "VENDOR BANK ADDRESS",
      "VENDOR ACCOUNT NUMBER",
      "VENDOR IFSC"
    ];
    
    const sampleData = [
      [
        "GST001",
        "ABC Supplies",
        "Net 30",
        "Payment due within 30 days",
        "John Doe",
        "123 Industrial Area",
        "Mumbai",
        "Maharashtra",
        "400001",
        "India",
        "9876543210",
        "info@abcsupplies.com",
        "HDFC Bank",
        "HDFC Tower, Mumbai",
        "1234567890",
        "HDFC0001234"
      ]
    ];
    
    const csvContent = [
      headers.join(','),
      ...sampleData.map(row => row.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_vendors.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center mt-5">
        <CSpinner />
      </div>
    );
  }

  const visibleFields = getVisibleFields();

  return (
    <CContainer fluid>
      <CCard className="shadow-sm">
        <CCardHeader className="d-flex justify-content-between align-items-center">
          <div>
            <strong>Vendor Management</strong>
            {currentUserRole && (
              <CBadge color="secondary" className="ms-2">
                {currentUserRole}
              </CBadge>
            )}
            <span className="ms-2 text-muted" style={{ fontSize: '14px' }}>
              Total: {vendors.length} vendors
            </span>
          </div>
          <div className="d-flex gap-2">
            <CButton color="success" onClick={() => setBulkUploadVisible(true)}>
              Bulk Upload
            </CButton>
            <CButton color="primary" onClick={openCreateModal}>
              Add Vendor
            </CButton>
          </div>
        </CCardHeader>

        {!hasEditDeletePermission && (
          <div className="px-3 pt-2">
            <CBadge color="info" className="w-100 py-2">
              You have limited permissions. You can add and upload vendors but only Managing Director and CEO Director can edit or delete vendors.
            </CBadge>
          </div>
        )}

        <CCardBody>
          {/* Search */}
          <CRow className="mb-3">
            <CCol md={4}>
              <CFormInput
                placeholder="Search by UVN, Name, GST, Email, Phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <small className="text-muted">
                Try searching by UVN (e.g., 1, 2, 3 or VND-0001)
              </small>
            </CCol>
          </CRow>

          {/* Column Visibility */}
          {hasEditDeletePermission &&
          <CRow className="mb-3">
            <label className="form-label fw-bold">
              Select Additional Columns to Display
              <CBadge color="info" className="ms-2">
                {visibleToggleableFields.length}/{toggleableFields.length} shown
              </CBadge>
            </label>
            <CCol md={12}>
              <div
                className="d-flex flex-wrap column-gap-4 row-gap-2 p-2"
                style={{
                  overflowY: "auto",
                  border: "1px solid #ddd",
                  borderRadius: "6px",
                  minHeight: "50px",
                }}
              >
                {toggleableFields.map((field) => (
                  <CFormCheck
                    key={field.fieldName}
                    label={field.label}
                    checked={visibleToggleableFields.includes(field.fieldName)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setVisibleToggleableFields([
                          ...visibleToggleableFields,
                          field.fieldName,
                        ]);
                      } else {
                        setVisibleToggleableFields(
                          visibleToggleableFields.filter(
                            (f) => f !== field.fieldName
                          )
                        );
                      }
                    }}
                  />
                ))}
              </div>
              {/* <small className="text-muted">
                <CBadge color="secondary" className="me-1">Always visible:</CBadge>
                UVN, Company Name, GST, Email, Phone, Status, Actions
              </small> */}
            </CCol>
            <CCol md={4}>
              <div className="d-flex gap-2 mt-2 flex-wrap">
                <CButton
                  style={{ minWidth: '150px', height: '42px' }}
                  size="sm"
                  color="secondary"
                  onClick={() =>
                    setVisibleToggleableFields(toggleableFields.map((f) => f.fieldName))
                  }
                >
                  Show All Columns
                </CButton>
                <CButton
                  style={{ height: '42px' }}
                  size="sm"
                  color="light"
                  className="ms-2"
                  onClick={() => setVisibleToggleableFields([])}
                >
                  Hide All Additional
                </CButton>
              </div>
            </CCol>
          </CRow>
          }

          {/* Table */}
          <div className="table-responsive">
            <CTable bordered hover>
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell>#</CTableHeaderCell>
                  {visibleFields.map((field) => (
                    <CTableHeaderCell key={field.fieldName}>
                      {field.label}
                    </CTableHeaderCell>
                  ))}
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {filteredVendors && filteredVendors.length > 0 ? (
                  filteredVendors.map((vendor, index) => (
                    <CTableRow key={vendor._id}>
                      <CTableDataCell>{index + 1}</CTableDataCell>
                      {visibleFields.map((field) => (
                        <CTableDataCell key={field.fieldName}>
                          {renderCellValue(vendor, field.fieldName)}
                        </CTableDataCell>
                      ))}
                    </CTableRow>
                  ))
                ) : (
                  <CTableRow>
                    <CTableDataCell 
                      colSpan={visibleFields.length + 1} 
                      className="text-center"
                    >
                      {vendors && vendors.length === 0 ? "No vendors found" : "Loading..."}
                    </CTableDataCell>
                  </CTableRow>
                )}
              </CTableBody>
            </CTable>
          </div>
        </CCardBody>
      </CCard>

      {/* Add/Edit Vendor Modal */}
      <CModal visible={visible} onClose={() => setVisible(false)} size="xl" scrollable>
        <CModalHeader>
          <CModalTitle>
            {editingId ? "Edit Vendor" : "Add Vendor"}
            <CBadge color="danger" className="ms-2">* Required fields</CBadge>
          </CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CRow className="g-3">
            {/* Primary Information */}
            <CCol xs={12}>
              <h6 className="text-primary border-bottom pb-2">Primary Information</h6>
            </CCol>
            
            <CCol md={6}>
              <CFormInput
                label="Vendor GST *"
                value={form.vendorGST}
                onChange={(e) => setForm({ ...form, vendorGST: e.target.value })}
                invalid={!!formErrors.vendorGST}
                feedback={formErrors.vendorGST}
                placeholder="Enter GST Number"
                required
              />
            </CCol>
            
            <CCol md={6}>
              <CFormInput
                label="Vendor Company Name *"
                value={form.vendorCompanyName}
                onChange={(e) => setForm({ ...form, vendorCompanyName: e.target.value })}
                invalid={!!formErrors.vendorCompanyName}
                feedback={formErrors.vendorCompanyName}
                placeholder="Enter Company Name"
                required
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Vendor Contact Person *"
                value={form.vendorContactPerson}
                onChange={(e) => setForm({ ...form, vendorContactPerson: e.target.value })}
                invalid={!!formErrors.vendorContactPerson}
                feedback={formErrors.vendorContactPerson}
                placeholder="Enter Contact Person"
                required
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Vendor Email *"
                type="email"
                value={form.vendorEmail}
                onChange={(e) => setForm({ ...form, vendorEmail: e.target.value })}
                invalid={!!formErrors.vendorEmail}
                feedback={formErrors.vendorEmail}
                placeholder="Enter Email"
                required
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Vendor Phone *"
                value={form.vendorPhone}
                onChange={(e) => setForm({ ...form, vendorPhone: e.target.value })}
                invalid={!!formErrors.vendorPhone}
                feedback={formErrors.vendorPhone}
                placeholder="Enter Phone Number"
                required
              />
            </CCol>

            {/* Address Information */}
            <CCol xs={12}>
              <h6 className="text-primary border-bottom pb-2 mt-3">Address Information</h6>
            </CCol>

            <CCol md={12}>
              <CFormInput
                label="Vendor Street Address *"
                value={form.vendorStreetAddress}
                onChange={(e) => setForm({ ...form, vendorStreetAddress: e.target.value })}
                invalid={!!formErrors.vendorStreetAddress}
                feedback={formErrors.vendorStreetAddress}
                placeholder="Enter Street Address"
                required
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Vendor City *"
                value={form.vendorCity}
                onChange={(e) => setForm({ ...form, vendorCity: e.target.value })}
                invalid={!!formErrors.vendorCity}
                feedback={formErrors.vendorCity}
                placeholder="Enter City"
                required
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Vendor State *"
                value={form.vendorState}
                onChange={(e) => setForm({ ...form, vendorState: e.target.value })}
                invalid={!!formErrors.vendorState}
                feedback={formErrors.vendorState}
                placeholder="Enter State"
                required
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Vendor PIN Code"
                value={form.vendorPinCode}
                onChange={(e) => setForm({ ...form, vendorPinCode: e.target.value })}
                placeholder="Enter PIN Code (Optional)"
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Vendor Country *"
                value={form.vendorCountry}
                onChange={(e) => setForm({ ...form, vendorCountry: e.target.value })}
                invalid={!!formErrors.vendorCountry}
                feedback={formErrors.vendorCountry}
                placeholder="Enter Country"
                required
              />
            </CCol>

            {/* Payment Terms */}
            <CCol xs={12}>
              <h6 className="text-primary border-bottom pb-2 mt-3">Payment Terms</h6>
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Vendor Default Payment Terms"
                value={form.vendorDefaultPaymentTerms}
                onChange={(e) => setForm({ ...form, vendorDefaultPaymentTerms: e.target.value })}
                placeholder="e.g., Net 30, Net 60 (Optional)"
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Vendor Default Payment Description"
                value={form.vendorDefaultPaymentDescription}
                onChange={(e) => setForm({ ...form, vendorDefaultPaymentDescription: e.target.value })}
                placeholder="Enter Payment Description (Optional)"
              />
            </CCol>

            {/* Bank Information */}
            <CCol xs={12}>
              <h6 className="text-primary border-bottom pb-2 mt-3">Bank Information</h6>
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Vendor Bank Name"
                value={form.vendorBankName}
                onChange={(e) => setForm({ ...form, vendorBankName: e.target.value })}
                placeholder="Enter Bank Name (Optional)"
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Vendor Bank Address"
                value={form.vendorBankAddress}
                onChange={(e) => setForm({ ...form, vendorBankAddress: e.target.value })}
                placeholder="Enter Bank Address (Optional)"
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Vendor Account Number"
                value={form.vendorAccountNumber}
                onChange={(e) => setForm({ ...form, vendorAccountNumber: e.target.value })}
                placeholder="Enter Account Number (Optional)"
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Vendor IFSC"
                value={form.vendorIFSC}
                onChange={(e) => setForm({ ...form, vendorIFSC: e.target.value })}
                placeholder="Enter IFSC Code (Optional)"
              />
            </CCol>
          </CRow>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setVisible(false)}>
            Cancel
          </CButton>
          <CButton color="primary" onClick={handleSubmit}>
            {editingId ? "Update Vendor" : "Create Vendor"}
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Bulk Upload Modal */}
      <CModal 
        visible={bulkUploadVisible} 
        onClose={() => {
          if (!isSubmitting) {
            setBulkUploadVisible(false);
            setCsvData([]);
            setCsvErrors({});
            setUploadSummary(null);
          }
        }}
        size="xl"
        scrollable
      >
        <CModalHeader>
          <CModalTitle>Bulk Upload Vendors</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CRow className="mb-3">
            <CCol md={6}>
              <CForm>
                <div className="d-flex gap-2">
                  <CFormInput
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                    disabled={isSubmitting}
                  />
                  <CButton 
                    color="info" 
                    size="sm" 
                    onClick={downloadSampleCSV}
                    disabled={isSubmitting}
                  >
                    Download Sample
                  </CButton>
                </div>
                <small className="text-muted">
                  Upload a CSV file with the specified columns. Required fields: VENDOR GST, VENDOR COMPANY NAME, VENDOR CONTACT PERSON, VENDOR PHONE, VENDOR EMAIL                </small>
              </CForm>
            </CCol>
          </CRow>

          {uploadSummary && (
            <CAlert color="info">
              <strong>Upload Summary:</strong>
              <div>Successfully uploaded: {uploadSummary.success?.length || 0}</div>
              {uploadSummary.failed?.length > 0 && (
                <div>
                  <strong>Failed uploads:</strong>
                  <ul>
                    {uploadSummary.failed.map((fail, idx) => (
                      <li key={idx}>{fail.name}: {fail.error}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CAlert>
          )}

          {csvData.length > 0 && (
            <>
              <CAlert color="warning">
                <strong>Note:</strong> Fields with errors are highlighted in red. 
                Please fix all errors before submitting.
                {Object.keys(csvErrors).length === 0 && 
                  " All data is valid and ready to upload!"
                }
              </CAlert>

              <div className="table-responsive" style={{ maxHeight: '500px', overflowY: 'auto' }}>
                <CTable bordered hover>
                  <CTableHead className="sticky-top bg-white">
                    <CTableRow>
                      <CTableHeaderCell>#</CTableHeaderCell>
                      <CTableHeaderCell>VENDOR GST *</CTableHeaderCell>
                      <CTableHeaderCell>VENDOR COMPANY NAME *</CTableHeaderCell>
                      <CTableHeaderCell>VENDOR EMAIL</CTableHeaderCell>
                      <CTableHeaderCell>VENDOR PHONE</CTableHeaderCell>
                      <CTableHeaderCell>Status</CTableHeaderCell>
                    </CTableRow>
                  </CTableHead>
                  <CTableBody>
                    {csvData.map((row, index) => {
                      const errors = csvErrors[index] || {};
                      const hasErrors = Object.keys(errors).length > 0;
                      return (
                        <CTableRow key={index} className={hasErrors ? 'table-danger' : ''}>
                          <CTableDataCell>{index + 1}</CTableDataCell>
                          <CTableDataCell>
                            {row["VENDOR GST"] || '-'}
                            {errors.gst && (
                              <div className="text-danger small">{errors.gst}</div>
                            )}
                          </CTableDataCell>
                          <CTableDataCell>
                            {row["VENDOR COMPANY NAME"] || '-'}
                            {errors.companyName && (
                              <div className="text-danger small">{errors.companyName}</div>
                            )}
                          </CTableDataCell>
                          <CTableDataCell>
                            {row["VENDOR EMAIL"] || '-'}
                            {errors.email && (
                              <div className="text-danger small">{errors.email}</div>
                            )}
                          </CTableDataCell>
                          <CTableDataCell>
                            {row["VENDOR PHONE"] || '-'}
                            {errors.phone && (
                              <div className="text-danger small">{errors.phone}</div>
                            )}
                          </CTableDataCell>
                          <CTableDataCell>
                            {hasErrors ? (
                              <CBadge color="danger">Has Errors</CBadge>
                            ) : (
                              <CBadge color="success">Valid</CBadge>
                            )}
                          </CTableDataCell>
                        </CTableRow>
                      );
                    })}
                  </CTableBody>
                </CTable>
              </div>
            </>
          )}
        </CModalBody>
        <CModalFooter>
          <CButton 
            color="secondary" 
            onClick={() => {
              setBulkUploadVisible(false);
              setCsvData([]);
              setCsvErrors({});
              setUploadSummary(null);
            }}
            disabled={isSubmitting}
          >
            Cancel
          </CButton>
          <CButton 
            color="primary" 
            onClick={handleBulkSubmit}
            disabled={csvData.length === 0 || Object.keys(csvErrors).length > 0 || isSubmitting}
          >
            {isSubmitting ? (
              <>
                <CSpinner size="sm" className="me-2" />
                Uploading...
              </>
            ) : (
              'Upload All Vendors'
            )}
          </CButton>
        </CModalFooter>
      </CModal>
    </CContainer>
  );
};

export default VendorManager;