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
  CFormLabel,
} from "@coreui/react";
import { api } from "../../services/api";

const CustomerManager = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [visible, setVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [hasPermission, setHasPermission] = useState(false);
  const [currentUserRole, setCurrentUserRole] = useState('');

  // Bulk upload states
  const [bulkUploadVisible, setBulkUploadVisible] = useState(false);
  const [csvData, setCsvData] = useState([]);
  const [csvErrors, setCsvErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadSummary, setUploadSummary] = useState(null);

  // Authorized roles for managing customers
  const authorizedRoles = ['managing-director', 'ceo-director', 'org-admin'];

  // Check if current user has permission
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const role = user?.role || '';
    setCurrentUserRole(role);
    setHasPermission(authorizedRoles.includes(role));
  }, []);

  // Always visible fields (cannot be hidden)
  const alwaysVisibleFields = [
    'ucn',
    'customerLegalName',
    'customerGST',
    // 'billingEmail',
    // 'billingPhoneNumber',
    'status',
    // 'actions'
  ];

  // Toggleable fields (can be shown/hidden)
  const toggleableFields = [
    { fieldName: 'billingDept', label: 'Billing Department' },
    { fieldName: 'billingStreetAddress', label: 'Billing Street Address' },
    { fieldName: 'billingCity', label: 'Billing City' },
    { fieldName: 'billingState', label: 'Billing State' },
    { fieldName: 'billingCountry', label: 'Billing Country' },
    { fieldName: 'billingEmail', label: 'Billing Email' },
    { fieldName: 'billingPhoneNumber', label: 'Billing Phone Number' },
    { fieldName: 'billingPinCode', label: 'Billing Pin' },
    { fieldName: 'billingGST', label: 'Billing GST' },
    { fieldName: 'billingContactName', label: 'Billing Contact Name' },

    { fieldName: 'deliveryCompany', label: 'Delivery Company' },
    { fieldName: 'deliveryDept', label: 'Delivery Department' },
    { fieldName: 'deliveryStreetAddress', label: 'Delivery Street Address' },
    { fieldName: 'deliveryCity', label: 'Delivery City' },
    { fieldName: 'deliveryState', label: 'Delivery State' },
    { fieldName: 'deliveryCountry', label: 'Delivery Country' },
    { fieldName: 'deliveryPin', label: 'Delivery Pin' },
    { fieldName: 'deliveryEmail', label: 'Delivery Email' },
    { fieldName: 'deliveryPhoneNumber', label: 'Delivery Phone' },
    { fieldName: 'deliveryGST', label: 'Delivery GST' },
    { fieldName: 'deliveryContactName', label: 'Delivery Contact Name' },
  ];

  // Helper function to get field labels
  function getFieldLabel(fieldName) {
    const labels = {
      ucn: 'UCN',
      customerLegalName: 'Legal Name',
      customerGST: 'GST Number',
      status: 'Status',
      actions: 'Actions',

      billingDept: 'Billing Department',
      billingStreetAddress: 'Billing Street Address',
      billingCity: 'Billing City',
      billingState: 'Billing State',
      billingPinCode: 'Billing Pin',
      billingCountry: 'Billing Country',
      billingPhoneNumber: 'Billing Phone Number',
      billingEmail: 'Billing Email',
      billingGST: 'Billing GST',
      billingContactName: 'Billing Contact Name',

      deliveryCompany: 'Delivery Company',
      deliveryDept: 'Delivery Department',
      deliveryStreetAddress: 'Delivery Street Address',
      deliveryCity: 'Delivery City',
      deliveryState: 'Delivery State',
      deliveryPin: 'Delivery Pin',
      deliveryCountry: 'Delivery Country',
      deliveryPhoneNumber: 'Delivery Phone',
      deliveryEmail: 'Delivery Email',
      deliveryGST: 'Delivery Phone',
      deliveryContactName: 'Delivery Phone',
    };
    return labels[fieldName] || fieldName;
  }

  // Column visibility states - Start with ALL toggleable fields HIDDEN
  const [visibleToggleableFields, setVisibleToggleableFields] = useState([]);

  const [form, setForm] = useState({
    // Primary fields
    customerGST: "",
    customerLegalName: "",
    
    // Billing information
    billingDept: "",
    billingStreetAddress: "",
    billingCity: "",
    billingState: "",
    billingPinCode: "",
    billingCountry: "",
    billingPhoneNumber: "",
    billingEmail: "",
    billingGST: "",
    billingContactName: "",
    
    // Delivery information
    deliveryCompany: "",
    deliveryDept: "",
    deliveryStreetAddress: "",
    deliveryCity: "",
    deliveryState: "",
    deliveryPin: "",
    deliveryCountry: "",
    deliveryPhoneNumber: "",
    deliveryEmail: "",
    deliveryGST: "",
    deliveryContactName: "",
  });

  useEffect(() => {
    loadCustomers();
  }, []);

  useEffect(() => {
    if (!Array.isArray(customers)) {
      setFilteredCustomers([]);
      return;
    }

    const filtered = customers.filter((v) => {
      const formattedUCN = v.ucn ? `UCN-${String(v.ucn).padStart(1, '0')}` : '';
      const searchLower = search.toLowerCase();
      
      return (
        v.ucn?.toString().includes(search) ||
        formattedUCN.toLowerCase().includes(searchLower) ||
        v.customerLegalName?.toLowerCase().includes(searchLower) ||
        v.customerGST?.toLowerCase().includes(searchLower) ||
        v.billingEmail?.toLowerCase().includes(searchLower) ||
        v.billingPhoneNumber?.toLowerCase().includes(searchLower)
      );
    });
    setFilteredCustomers(filtered);
  }, [search, customers]);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const response = await api.getCustomers();
      
      let customerData = [];
      if (response && response.data) {
        customerData = Array.isArray(response.data) ? response.data : [];
      } else if (Array.isArray(response)) {
        customerData = response;
      } else if (response && response.success && Array.isArray(response.data)) {
        customerData = response.data;
      }
      
      setCustomers(customerData);
      setFilteredCustomers(customerData);
    } catch (err) {
      console.error(err);
      alert("Failed to load customers: " + err.message);
      setCustomers([]);
      setFilteredCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormErrors({});
    setForm({
      customerGST: "",
      customerLegalName: "",

      billingDept: "",
      billingStreetAddress: "",
      billingCity: "",
      billingState: "",
      billingPinCode: "",
      billingCountry: "",
      billingPhoneNumber: "",
      billingEmail: "",
      billingGST: "",
      billingContactName: "",

      deliveryCompany: "",
      deliveryDept: "",
      deliveryStreetAddress: "",
      deliveryCity: "",
      deliveryState: "",
      deliveryPin: "",
      deliveryCountry: "",
      deliveryPhoneNumber: "",
      deliveryEmail: "",
      deliveryGST: "",
      deliveryContactName: "",
    });
  };

  const openCreateModal = () => {
    // if (!hasPermission) {
    //   alert('You do not have permission to create customers');
    //   return;
    // }
    resetForm();
    setVisible(true);
  };

  const openEditModal = (customer) => {
    // if (!hasPermission) {
    //   alert('You do not have permission to edit customers');
    //   return;
    // }
    setEditingId(customer._id);
    setFormErrors({});
    setForm({
      customerGST: customer.customerGST || "",
      customerLegalName: customer.customerLegalName || "",

      billingDept: customer.billingDept || "",
      billingStreetAddress: customer.billingStreetAddress || "",
      billingCity: customer.billingCity || "",
      billingState: customer.billingState || "",
      billingPinCode: customer.billingPinCode || "",
      billingCountry: customer.billingCountry || "",
      billingPhoneNumber: customer.billingPhoneNumber || "",
      billingEmail: customer.billingEmail || "",
      billingGST: customer.billingGST || "",
      billingContactName: customer.billingContactName || "",
      
      deliveryCompany: customer.deliveryCompany || "",
      deliveryDept: customer.deliveryDept || "",
      deliveryStreetAddress: customer.deliveryStreetAddress || "",
      deliveryCity: customer.deliveryCity || "",
      deliveryState: customer.deliveryState || "",
      deliveryPin: customer.deliveryPin || "",
      deliveryCountry: customer.deliveryCountry || "",
      deliveryPhoneNumber: customer.deliveryPhoneNumber || "",
      deliveryEmail: customer.deliveryEmail || "",
      deliveryGST: customer.deliveryGST || "",
      deliveryContactName: customer.deliveryContactName || "",
    });
    setVisible(true);
  };

  const validateForm = () => {
    const errors = {};

    if (!form.customerGST || form.customerGST.trim() === '') {
      errors.customerGST = 'Customer GST is required';
    }

    if (!form.customerLegalName || form.customerLegalName.trim() === '') {
      errors.customerLegalName = 'Customer Legal Name is required';
    }

    if (!form.billingEmail || form.billingEmail.trim() === '') {
      errors.billingEmail = 'Billing Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.billingEmail)) {
      errors.billingEmail = 'Invalid email format';
    }

    if (!form.billingPhoneNumber || form.billingPhoneNumber.trim() === '') {
      errors.billingPhoneNumber = 'Billing Phone Number is required';
    }

    if (!form.billingContactName || form.billingContactName.trim() === '') {
      errors.billingContactName = 'Billing Contact Name is required';
    }

    if (!form.billingStreetAddress || form.billingStreetAddress.trim() === '') {
      errors.billingStreetAddress = 'Billing Street Address is required';
    }

    if (!form.billingCity || form.billingCity.trim() === '') {
      errors.billingCity = 'Billing City is required';
    }

    if (!form.billingState || form.billingState.trim() === '') {
      errors.billingState = 'Billing State is required';
    }

    if (!form.billingCountry || form.billingCountry.trim() === '') {
      errors.billingCountry = 'Billing Country is required';
    }

    if (!form.deliveryCompany || form.deliveryCompany.trim() === '') {
      errors.deliveryCompany = 'Delivery Company is required';
    }

    if (!form.deliveryStreetAddress || form.deliveryStreetAddress.trim() === '') {
      errors.deliveryStreetAddress = 'Delivery Street Address is required';
    }

    if (!form.deliveryCity || form.deliveryCity.trim() === '') {
      errors.deliveryCity = 'Delivery City is required';
    }

    if (!form.deliveryState || form.deliveryState.trim() === '') {
      errors.deliveryState = 'Delivery State is required';
    }

    if (!form.deliveryCountry || form.deliveryCountry.trim() === '') {
      errors.deliveryCountry = 'Delivery Country is required';
    }

    if (!form.deliveryContactName || form.deliveryContactName.trim() === '') {
      errors.deliveryContactName = 'Delivery Contact Name is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    // if (!hasPermission) {
    //   alert('You do not have permission to perform this action');
    //   return;
    // }

    if (!validateForm()) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      const customerData = {
        customerGST: form.customerGST,
        customerLegalName: form.customerLegalName,

        billingDept: form.billingDept,
        billingStreetAddress: form.billingStreetAddress,
        billingCity: form.billingCity,
        billingState: form.billingState,
        billingPinCode: form.billingPinCode,
        billingCountry: form.billingCountry,
        billingPhoneNumber: form.billingPhoneNumber,
        billingEmail: form.billingEmail,
        billingGST: form.billingGST,
        billingContactName: form.billingContactName,

        deliveryCompany: form.deliveryCompany,
        deliveryDept: form.deliveryDept,
        deliveryStreetAddress: form.deliveryStreetAddress,
        deliveryCity: form.deliveryCity,
        deliveryState: form.deliveryState,
        deliveryPin: form.deliveryPin,
        deliveryCountry: form.deliveryCountry,
        deliveryPhoneNumber: form.deliveryPhoneNumber,
        deliveryEmail: form.deliveryEmail,
        deliveryGST: form.deliveryGST,
        deliveryContactName: form.deliveryContactName,
      };

      if (editingId) {
        await api.updateCustomer(editingId, customerData);
        alert("Customer updated successfully");
      } else {
        await api.createCustomer(customerData);
        alert("Customer created successfully");
      }

      setVisible(false);
      resetForm();
      loadCustomers();
    } catch (err) {
      console.error(err);
      alert(err.message || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    if (!hasPermission) {
      alert('You do not have permission to delete customers');
      return;
    }

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this customer?"
    );
    if (!confirmDelete) return;

    try {
      await api.deleteCustomer(id);
      alert("Customer deleted successfully");
      loadCustomers();
    } catch (err) {
      console.error(err);
      alert(err.message || "Delete failed");
    }
  };

  // Check if a field should be visible
  const isFieldVisible = (fieldName) => {
    if (alwaysVisibleFields.includes(fieldName)) {
      return true;
    }
    return visibleToggleableFields.includes(fieldName);
  };

  // Get visible fields in correct order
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
      ...(hasPermission ? [actionsField] : [])
    ];
  };

  // Render cell value based on column
  const renderCellValue = (customer, fieldName) => {
    switch (fieldName) {
      case 'ucn':
        return customer.ucn ? `UCN-${String(customer.ucn).padStart(1, '0')}` : '-';
      case 'customerLegalName':
        return customer.customerLegalName || '-';
      case 'customerGST':
        return customer.customerGST || '-';

      case 'billingDept':
        return customer.billingDept || '-';
      case 'billingStreetAddress':
        return customer.billingStreetAddress || '-';
      case 'billingCity':
        return customer.billingCity || '-';
      case 'billingState':
        return customer.billingState || '-';
      case 'billingPinCode':
        return customer.billingPinCode || '-';
      case 'billingCountry':
        return customer.billingCountry || '-';
      case 'billingPhoneNumber':
        return customer.billingPhoneNumber || '-';
      case 'billingEmail':
        return customer.billingEmail || '-';
      case 'billingGST':
        return customer.billingGST || '-';
      case 'billingContactName':
        return customer.billingContactName || '-';
                
      case 'deliveryCompany':
        return customer.deliveryCompany || '-';
      case 'deliveryDept':
        return customer.deliveryDept || '-';
      case 'deliveryStreetAddress':
        return customer.deliveryStreetAddress || '-';
      case 'deliveryCity':
        return customer.deliveryCity || '-';
      case 'deliveryState':
        return customer.deliveryState || '-';
      case 'deliveryPin':
        return customer.deliveryPin || '-';
      case 'deliveryCountry':
        return customer.deliveryCountry || '-';
      case 'deliveryPhoneNumber':
        return customer.deliveryPhoneNumber || '-';
      case 'deliveryEmail':
        return customer.deliveryEmail || '-';
      case 'deliveryGST':
        return customer.deliveryGST || '-';
      case 'deliveryContactName':
        return customer.deliveryContactName || '-';
      case 'status':
        return <CBadge color="success">ACTIVE</CBadge>;
      case 'actions':
        return (
          <div className="d-flex gap-2">
            {hasPermission && (
              <>
              <CButton
                size="sm"
                color="info"
                onClick={() => navigate(`/customer-view/${customer._id}`)}
              >
                View
              </CButton>
                <CButton
                  size="sm"
                  color="warning"
                  onClick={() => openEditModal(customer)}
                >
                  Edit
                </CButton>
                <CButton
                  size="sm"
                  color="danger"
                  onClick={() => handleDelete(customer._id)}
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

  // Bulk upload functions
  const validateCustomerData = (row, index) => {
    const errors = {};
    
    if (!row["CUSTOMER GST"]?.trim()) {
      errors.gst = "Customer GST is required";
    }
    
    if (!row["CUSTOMER LEGAL NAME"]?.trim()) {
      errors.legalName = "Customer legal name is required";
    }

    if (row["BILLING EMAIL"] && !isValidEmail(row["BILLING EMAIL"])) {
      errors.billingEmail = "Invalid billing email format";
    }

    if (row["BILLING PHONE NUMBER"] && !isValidPhone(row["BILLING PHONE NUMBER"])) {
      errors.billingPhone = "Invalid billing phone number";
    }

    if (row["DELIVERY EMAIL"] && !isValidEmail(row["DELIVERY EMAIL"])) {
      errors.deliveryEmail = "Invalid delivery email format";
    }

    if (row["DELIVERY PHONE NUMBER"] && !isValidPhone(row["DELIVERY PHONE NUMBER"])) {
      errors.deliveryPhone = "Invalid delivery phone number";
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
    // if (!hasPermission) {
    //   alert('You do not have permission to upload customers');
    //   return;
    // }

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
        const rowErrors = validateCustomerData(row, index);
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
      "CUSTOMER GST",
      "CUSTOMER LEGAL NAME",
      "BILLING DEPT.",
      "BILLING STREET ADDRESS",
      "BILLING CITY",
      "BILLING STATE",
      "BILLING PIN CODE",
      "BILLING COUNTRY",
      "BILLING PHONE NUMBER",
      "BILLING EMAIL",
      "BILLING GST",
      "BILLING CONTACT NAME",
      "Delivery Company",
      "DELIVERY DEPT.",
      "DELIVERY STREET ADDRESS",
      "DELIVERY CITY",
      "DELIVERY STATE",
      "DELIVERY PIN",
      "DELIVERY COUNTRY",
      "DELIVERY PHONE NUMBER",
      "DELIVERY EMAIL",
      "DELIVERY GST",
      "DELIVERY CONTACT NAME"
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
    // if (!hasPermission) {
    //   alert('You do not have permission to upload customers');
    //   return;
    // }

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
      const customersToUpload = csvData.map(row => ({
        customerGST: row["CUSTOMER GST"]?.trim() || '',
        customerLegalName: row["CUSTOMER LEGAL NAME"]?.trim() || '',

        billingDept: row["BILLING DEPT."]?.trim() || '',
        billingStreetAddress: row["BILLING STREET ADDRESS"]?.trim() || '',
        billingCity: row["BILLING CITY"]?.trim() || '',
        billingState: row["BILLING STATE"]?.trim() || '',
        billingPinCode: row["BILLING PIN CODE"]?.trim() || '',
        billingCountry: row["BILLING COUNTRY"]?.trim() || '',
        billingPhoneNumber: row["BILLING PHONE NUMBER"]?.trim() || '',
        billingEmail: row["BILLING EMAIL"]?.trim() || '',
        billingGST: row["BILLING GST"]?.trim() || '',
        billingContactName: row["BILLING CONTACT NAME"]?.trim() || '',

        deliveryCompany: row["Delivery Company"]?.trim() || '',
        deliveryDept: row["DELIVERY DEPT."]?.trim() || '',
        deliveryStreetAddress: row["DELIVERY STREET ADDRESS"]?.trim() || '',
        deliveryCity: row["DELIVERY CITY"]?.trim() || '',
        deliveryState: row["DELIVERY STATE"]?.trim() || '',
        deliveryPin: row["DELIVERY PIN"]?.trim() || '',
        deliveryCountry: row["DELIVERY COUNTRY"]?.trim() || '',
        deliveryPhoneNumber: row["DELIVERY PHONE NUMBER"]?.trim() || '',
        deliveryEmail: row["DELIVERY EMAIL"]?.trim() || '',
        deliveryGST: row["DELIVERY GST"]?.trim() || '',
        deliveryContactName: row["DELIVERY CONTACT NAME"]?.trim() || '',
      }));

      const response = await api.bulkUploadCustomers({ customers: customersToUpload });
      
      if (response && response.success) {
        alert(response.message || `Successfully uploaded customers!`);
        setBulkUploadVisible(false);
        setCsvData([]);
        setCsvErrors({});
        loadCustomers();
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
      "CUSTOMER GST",
      "CUSTOMER LEGAL NAME",

      "BILLING DEPT.",
      "BILLING STREET ADDRESS",
      "BILLING CITY",
      "BILLING STATE",
      "BILLING PIN CODE",
      "BILLING COUNTRY",
      "BILLING PHONE NUMBER",
      "BILLING EMAIL",
      "BILLING GST",
      "BILLING CONTACT NAME",

      "Delivery Company",
      "DELIVERY DEPT.",
      "DELIVERY STREET ADDRESS",
      "DELIVERY CITY",
      "DELIVERY STATE",
      "DELIVERY PIN",
      "DELIVERY COUNTRY",
      "DELIVERY PHONE NUMBER",
      "DELIVERY EMAIL",
      "DELIVERY GST",
      "DELIVERY CONTACT NAME"
    ];
    
    const sampleData = [
      [
        "29ABCDE1234F1Z5",
        "ABC Corporation",
        "Sales",
        "123 Business Park",
        "Mumbai",
        "Maharashtra",
        "400001",
        "India",
        "9876543210",
        "billing@abccorp.com",
        "29ABCDE1234F1Z5",
        "Rajesh Kumar",
        "ABC Logistics",
        "Warehouse",
        "456 Industrial Area",
        "Mumbai",
        "Maharashtra",
        "400002",
        "India",
        "9876543211",
        "delivery@abccorp.com",
        "29ABCDE1234F1Z5",
        "Suresh Singh"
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
    a.download = 'sample_customers.csv';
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

  // Get visible fields for rendering
  const visibleFields = getVisibleFields();

  const formatRole = (role) => {
  return role
    .split("-")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
  };

  return (
    <CContainer fluid>
      <CCard className="shadow-sm">
        <CCardHeader className="d-flex justify-content-between align-items-center">
          <div>
            <strong>Customer Management</strong>
            {currentUserRole && (
              <CBadge color="secondary" className="ms-2 text-capitalize">
                {formatRole(currentUserRole)}
              </CBadge>
            )}
            <span className="ms-2 text-muted" style={{ fontSize: '14px' }}>
              Total: {customers.length} customers
            </span>
          </div>
          <div className="d-flex gap-2">
            {/* {hasPermission ? ( */}
              <>
                <CButton color="success" onClick={() => setBulkUploadVisible(true)}>
                  Bulk Upload
                </CButton>
                <CButton color="primary" onClick={openCreateModal}>
                  Add Customer
                </CButton>
              </>
            {/* ) : ( */}
              {/* <span className="text-muted">View Only</span> */}
            {/* )} */}
          </div>
        </CCardHeader>

        {!hasPermission && (
          <div className="px-3 pt-2">
            <CBadge color="info" className="w-100 py-2">
              You have view-only access. Only Managing Director and CEO Director can manage customers.
            </CBadge>
          </div>
        )}

        <CCardBody>
          {/* Search */}
          <CRow className="mb-3">
            <CCol md={4}>
              <CFormInput
                placeholder="Search Customer..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </CCol>
          </CRow>

          {/* Column Visibility Checkboxes */}
          {
            hasPermission &&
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
                  UCN, Name, GST Number, Email, Phone, Status, Actions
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
                {filteredCustomers && filteredCustomers.length > 0 ? (
                  filteredCustomers.map((customer, index) => (
                    <CTableRow key={customer._id}>
                      <CTableDataCell>{index + 1}</CTableDataCell>
                      {visibleFields.map((field) => (
                        <CTableDataCell key={field.fieldName}>
                          {renderCellValue(customer, field.fieldName)}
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
                      {customers && customers.length === 0 ? "No customers found" : "Loading..."}
                    </CTableDataCell>
                  </CTableRow>
                )}
              </CTableBody>
            </CTable>
          </div>
        </CCardBody>
      </CCard>

      {/* Add/Edit Customer Modal */}
      <CModal visible={visible} onClose={() => setVisible(false)} size="xl" scrollable>
        <CModalHeader>
          <CModalTitle>
            {editingId ? "Edit Customer" : "Add Customer"}
            <CBadge color="danger" className="ms-2">* Required fields</CBadge>
          </CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CRow className="g-3">
            {/* Primary Information Section */}
            <CCol xs={12}>
              <h6 className="text-primary border-bottom pb-2">Primary Information</h6>
            </CCol>
            
            <CCol md={6}>
              <CFormInput
                label="Customer GST *"
                value={form.customerGST}
                onChange={(e) => setForm({ ...form, customerGST: e.target.value })}
                invalid={!!formErrors.customerGST}
                feedback={formErrors.customerGST}
                placeholder="Enter GST Number"
                required
                // disabled={!hasPermission}
              />
            </CCol>
            
            <CCol md={6}>
              <CFormInput
                label="Customer Legal Name *"
                value={form.customerLegalName}
                onChange={(e) => setForm({ ...form, customerLegalName: e.target.value })}
                invalid={!!formErrors.customerLegalName}
                feedback={formErrors.customerLegalName}
                placeholder="Enter Legal Name"
                required
                // disabled={!hasPermission}
              />
            </CCol>

            {/* Billing Information Section */}
            <CCol xs={12}>
              <h6 className="text-primary border-bottom pb-2 mt-3">Billing Information</h6>
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Billing Contact Name *"
                value={form.billingContactName}
                onChange={(e) => setForm({ ...form, billingContactName: e.target.value })}
                invalid={!!formErrors.billingContactName}
                feedback={formErrors.billingContactName}
                placeholder="Enter Billing Contact Name"
                required
                // disabled={!hasPermission}
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Billing Email *"
                type="email"
                value={form.billingEmail}
                onChange={(e) => setForm({ ...form, billingEmail: e.target.value })}
                invalid={!!formErrors.billingEmail}
                feedback={formErrors.billingEmail}
                placeholder="Enter Billing Email"
                required
                // disabled={!hasPermission}
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Billing Phone Number *"
                value={form.billingPhoneNumber}
                onChange={(e) => setForm({ ...form, billingPhoneNumber: e.target.value })}
                invalid={!!formErrors.billingPhoneNumber}
                feedback={formErrors.billingPhoneNumber}
                placeholder="Enter Billing Phone Number"
                required
                // disabled={!hasPermission}
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Billing Department"
                value={form.billingDept}
                onChange={(e) => setForm({ ...form, billingDept: e.target.value })}
                placeholder="Enter Billing Department (Optional)"
                // disabled={!hasPermission}
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Billing Street Address *"
                value={form.billingStreetAddress}
                onChange={(e) => setForm({ ...form, billingStreetAddress: e.target.value })}
                invalid={!!formErrors.billingStreetAddress}
                feedback={formErrors.billingStreetAddress}
                placeholder="Enter Billing Street Address"
                required
                // disabled={!hasPermission}
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Billing City *"
                value={form.billingCity}
                onChange={(e) => setForm({ ...form, billingCity: e.target.value })}
                invalid={!!formErrors.billingCity}
                feedback={formErrors.billingCity}
                placeholder="Enter Billing City"
                required
                // disabled={!hasPermission}
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Billing State *"
                value={form.billingState}
                onChange={(e) => setForm({ ...form, billingState: e.target.value })}
                invalid={!!formErrors.billingState}
                feedback={formErrors.billingState}
                placeholder="Enter Billing State"
                required
                // disabled={!hasPermission}
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Billing PIN Code"
                value={form.billingPinCode}
                onChange={(e) => setForm({ ...form, billingPinCode: e.target.value })}
                placeholder="Enter Billing PIN Code (Optional)"
                // disabled={!hasPermission}
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Billing Country *"
                value={form.billingCountry}
                onChange={(e) => setForm({ ...form, billingCountry: e.target.value })}
                invalid={!!formErrors.billingCountry}
                feedback={formErrors.billingCountry}
                placeholder="Enter Billing Country"
                required
                // disabled={!hasPermission}
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Billing GST"
                value={form.billingGST}
                onChange={(e) => setForm({ ...form, billingGST: e.target.value })}
                placeholder="Enter Billing GST (Optional)"
                // disabled={!hasPermission}
              />
            </CCol>

            {/* Delivery Information Section */}
            <CCol xs={12}>
              <h6 className="text-primary border-bottom pb-2 mt-3">Delivery Information</h6>
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Delivery Company *"
                value={form.deliveryCompany}
                onChange={(e) => setForm({ ...form, deliveryCompany: e.target.value })}
                invalid={!!formErrors.deliveryCompany}
                feedback={formErrors.deliveryCompany}
                placeholder="Enter Delivery Company"
                required
                // disabled={!hasPermission}
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Delivery Contact Name *"
                value={form.deliveryContactName}
                onChange={(e) => setForm({ ...form, deliveryContactName: e.target.value })}
                invalid={!!formErrors.deliveryContactName}
                feedback={formErrors.deliveryContactName}
                placeholder="Enter Delivery Contact Name"
                required
                // disabled={!hasPermission}
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Delivery Department"
                value={form.deliveryDept}
                onChange={(e) => setForm({ ...form, deliveryDept: e.target.value })}
                placeholder="Enter Delivery Department (Optional)"
                // disabled={!hasPermission}
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Delivery Email"
                type="email"
                value={form.deliveryEmail}
                onChange={(e) => setForm({ ...form, deliveryEmail: e.target.value })}
                placeholder="Enter Delivery Email (Optional)"
                // disabled={!hasPermission}
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Delivery Phone Number"
                value={form.deliveryPhoneNumber}
                onChange={(e) => setForm({ ...form, deliveryPhoneNumber: e.target.value })}
                placeholder="Enter Delivery Phone Number (Optional)"
                // disabled={!hasPermission}
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Delivery Street Address *"
                value={form.deliveryStreetAddress}
                onChange={(e) => setForm({ ...form, deliveryStreetAddress: e.target.value })}
                invalid={!!formErrors.deliveryStreetAddress}
                feedback={formErrors.deliveryStreetAddress}
                placeholder="Enter Delivery Street Address"
                required
                // disabled={!hasPermission}
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Delivery City *"
                value={form.deliveryCity}
                onChange={(e) => setForm({ ...form, deliveryCity: e.target.value })}
                invalid={!!formErrors.deliveryCity}
                feedback={formErrors.deliveryCity}
                placeholder="Enter Delivery City"
                required
                // disabled={!hasPermission}
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Delivery State *"
                value={form.deliveryState}
                onChange={(e) => setForm({ ...form, deliveryState: e.target.value })}
                invalid={!!formErrors.deliveryState}
                feedback={formErrors.deliveryState}
                placeholder="Enter Delivery State"
                required
                // disabled={!hasPermission}
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Delivery PIN Code"
                value={form.deliveryPin}
                onChange={(e) => setForm({ ...form, deliveryPin: e.target.value })}
                placeholder="Enter Delivery PIN Code (Optional)"
                // disabled={!hasPermission}
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Delivery Country *"
                value={form.deliveryCountry}
                onChange={(e) => setForm({ ...form, deliveryCountry: e.target.value })}
                invalid={!!formErrors.deliveryCountry}
                feedback={formErrors.deliveryCountry}
                placeholder="Enter Delivery Country"
                required
                // disabled={!hasPermission}
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                label="Delivery GST"
                value={form.deliveryGST}
                onChange={(e) => setForm({ ...form, deliveryGST: e.target.value })}
                placeholder="Enter Delivery GST (Optional)"
                // disabled={!hasPermission}
              />
            </CCol>
          </CRow>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setVisible(false)}>
            Cancel
          </CButton>
          {/* {hasPermission && ( */}
            <CButton color="primary" onClick={handleSubmit}>
              {editingId ? "Update Customer" : "Create Customer"}
            </CButton>
          {/* )} */}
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
          <CModalTitle>Bulk Upload Customers</CModalTitle>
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
                    // disabled={!hasPermission || isSubmitting}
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
                  Upload a CSV file with the specified columns. Required fields: CUSTOMER GST, CUSTOMER LEGAL NAME
                </small>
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
                      <CTableHeaderCell>CUSTOMER GST *</CTableHeaderCell>
                      <CTableHeaderCell>CUSTOMER LEGAL NAME *</CTableHeaderCell>
                      <CTableHeaderCell>BILLING EMAIL</CTableHeaderCell>
                      <CTableHeaderCell>BILLING PHONE</CTableHeaderCell>
                      <CTableHeaderCell>DELIVERY EMAIL</CTableHeaderCell>
                      <CTableHeaderCell>DELIVERY PHONE</CTableHeaderCell>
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
                            {row["CUSTOMER GST"] || '-'}
                            {errors.gst && (
                              <div className="text-danger small">{errors.gst}</div>
                            )}
                          </CTableDataCell>
                          <CTableDataCell>
                            {row["CUSTOMER LEGAL NAME"] || '-'}
                            {errors.legalName && (
                              <div className="text-danger small">{errors.legalName}</div>
                            )}
                          </CTableDataCell>
                          <CTableDataCell>
                            {row["BILLING EMAIL"] || '-'}
                            {errors.billingEmail && (
                              <div className="text-danger small">{errors.billingEmail}</div>
                            )}
                          </CTableDataCell>
                          <CTableDataCell>
                            {row["BILLING PHONE NUMBER"] || '-'}
                            {errors.billingPhone && (
                              <div className="text-danger small">{errors.billingPhone}</div>
                            )}
                          </CTableDataCell>
                          <CTableDataCell>
                            {row["DELIVERY EMAIL"] || '-'}
                            {errors.deliveryEmail && (
                              <div className="text-danger small">{errors.deliveryEmail}</div>
                            )}
                          </CTableDataCell>
                          <CTableDataCell>
                            {row["DELIVERY PHONE NUMBER"] || '-'}
                            {errors.deliveryPhone && (
                              <div className="text-danger small">{errors.deliveryPhone}</div>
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
          {/* {hasPermission && ( */}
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
                'Upload All Customers'
              )}
            </CButton>
          {/* )} */}
        </CModalFooter>
      </CModal>
    </CContainer>
  );
};

export default CustomerManager;