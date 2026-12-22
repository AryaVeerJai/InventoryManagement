//organization_inventory_dashboard/src/components/DynamicForm.jsx
import React, { useEffect, useState, useRef, useCallback, useMemo } from "react";
import {
  CRow,
  CCol,
  CInputGroup,
  CInputGroupText,
  CFormInput,
  CFormSelect,
  CFormCheck,
  CButton,
  CSpinner,
  CFormLabel,
} from "@coreui/react";
import CIcon from '@coreui/icons-react';
import { cilImage } from '@coreui/icons';
import { api } from "../services/api";

// Constants
const MATERIAL_TYPES = {
  PART: "PART",
  SUBASSEMBLY: "SUBASSEMBLY",
  ASSEMBLY: "ASSEMBLY"
};

const MATERIAL_TYPE_OPTIONS = [
  { value: MATERIAL_TYPES.PART, label: "Part" },
  { value: MATERIAL_TYPES.SUBASSEMBLY, label: "Subassembly" },
  { value: MATERIAL_TYPES.ASSEMBLY, label: "Assembly" }
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

const DynamicForm = ({
  initialData = {},
  onSuccess,
  mode = "create",
  itemId = null
}) => {
  // State
  const [fields, setFields] = useState([]);
  const [formData, setFormData] = useState({});
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [fetchingNumbers, setFetchingNumbers] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Form fields state
  const [uin, setUin] = useState("");
  const [name, setName] = useState("");
  const [materialPicPreview, setMaterialPicPreview] = useState(null);
  const [type, setType] = useState(MATERIAL_TYPES.PART);
  const [description, setDescription] = useState("");
  const [value, setValue] = useState("");
  const [vendor, setVendor] = useState("");
  const [currency, setCurrency] = useState("");
  const [costAt1, setCostAt1] = useState("");
  const [costAt10, setCostAt10] = useState("");
  const [costAt100, setCostAt100] = useState("");
  const [costAt1000, setCostAt1000] = useState("");
  const [uom, setUom] = useState("");
  const [invNumber, setInvNumber] = useState("");

  const fileInputRef = useRef(null);

  // Load vendors
  const loadVendors = useCallback(async () => {
    try {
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
      return vendorData;
    } catch (err) {
      console.error("Failed to load vendors:", err);
      setVendors([]);
      return [];
    }
  }, []);

  // Fetch last numbers
  const fetchLastNumbers = useCallback(async (materialType) => {
    if (mode === "edit") return;
    
    setFetchingNumbers(true);
    try {
      const [invRes, uinRes] = await Promise.all([
        api.getLastNumber(materialType || type),
        api.getLastUin()
      ]);
      setInvNumber(invRes.invNumber);
      setUin(uinRes.uin);
    } catch (err) {
      console.error("Failed to fetch numbers:", err);
      setInvNumber("");
      setUin("");
    } finally {
      setFetchingNumbers(false);
    }
  }, [type, mode]);

  // Initialize form
  useEffect(() => {
    const initializeForm = async () => {
      setLoading(true);
      try {
        const loadedVendors = await loadVendors();
        
        const fieldsData = await api.getFields();
        setFields(fieldsData);
        
        // If edit mode, populate form data
        if (mode === "edit" && initialData && Object.keys(initialData).length > 0) {
          setFormData(initialData.attributes || {});
          setName(initialData.name || "");
          setInvNumber(initialData.invNumber || "");
          setUin(initialData.uin || "");
          setType(initialData.type || MATERIAL_TYPES.PART);
          setDescription(initialData.description || "");
          setValue(initialData.value || "");
          setCurrency(initialData.currency || "");
          setUom(initialData.uom || "");
          setCostAt1(initialData.costAt1?.toString() || "");
          setCostAt10(initialData.costAt10?.toString() || "");
          setCostAt100(initialData.costAt100?.toString() || "");
          setCostAt1000(initialData.costAt1000?.toString() || "");

          // Set vendor after vendors are loaded
          if (initialData.vendor) {
            const vendorExists = loadedVendors.some(v => v._id === initialData.vendor);
            if (vendorExists) {
              setVendor(initialData.vendor);
            } else {
              // If vendor not in list, try to find by name or set as is
              const vendorByName = loadedVendors.find(v => 
                v.vendorCompanyName === initialData.vendorName || 
                v._id === initialData.vendorId
              );
              setVendor(vendorByName?._id || initialData.vendor);
            }
          }

          if (initialData.image) {
            const baseUrl = import.meta.env.VITE_API_BASE_URL.replace(/\/$/, "");
            const imagePath = initialData.image.replace(/^\//, "");
            setMaterialPicPreview(`${baseUrl}/${imagePath}`);
          }
        } else if (mode === "create") {
          await fetchLastNumbers(type);
        }
      } catch (err) {
        console.error("Failed to initialize form:", err);
      } finally {
        setLoading(false);
        setIsInitialLoad(false);
      }
    };

    initializeForm();
  }, []); // Run only once on mount

  // Handle vendor selection after vendors update (for edit mode)
  useEffect(() => {
    // Skip if still loading or not in edit mode
    if (isInitialLoad || loading || mode !== "edit") return;
    
    // If vendor is already set correctly, don't change it
    if (vendor && vendors.some(v => v._id === vendor)) return;
    
    // Try to set vendor from initialData
    if (initialData?.vendor) {
      const vendorExists = vendors.some(v => v._id === initialData.vendor);
      if (vendorExists) {
        setVendor(initialData.vendor);
      } else {
        // Try to find vendor by name or other fields
        const vendorByName = vendors.find(v => 
          v.vendorCompanyName === initialData.vendorName ||
          v._id === initialData.vendorId
        );
        if (vendorByName) {
          setVendor(vendorByName._id);
        }
      }
    }
  }, [vendors, initialData, mode, isInitialLoad, loading, vendor]);

  // Memoized vendor options
  const vendorOptions = useMemo(() => {
    return vendors.map((vendor) => (
      <option key={vendor._id} value={vendor._id}>
        {vendor.vendorCompanyName}
      </option>
    ));
  }, [vendors]);

  // Handle form field changes
  const handleChange = useCallback((name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear validation error for this field
    setValidationErrors((prev) => ({
      ...prev,
      [name]: undefined
    }));
  }, []);

  // Render dynamic input fields
  const renderInput = useCallback((field) => {
    const value = formData[field.fieldName] ?? "";
    const error = validationErrors[field.fieldName];

    if (field.type === "dropdown") {
      return (
        <CFormSelect
          value={value}
          onChange={(e) => handleChange(field.fieldName, e.target.value)}
          className={error ? "is-invalid" : ""}
        >
          <option value="">Select</option>
          {field.options?.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </CFormSelect>
      );
    }

    if (field.type === "boolean") {
      return (
        <div className="px-2">
          <CFormCheck
            label={field.label}
            checked={value || false}
            onChange={(e) => handleChange(field.fieldName, e.target.checked)}
          />
        </div>
      );
    }

    return (
      <CFormInput
        type={mapType(field.type)}
        value={value}
        required={field.required}
        onChange={(e) => handleChange(field.fieldName, e.target.value)}
        className={error ? "is-invalid" : ""}
      />
    );
  }, [formData, validationErrors, handleChange]);

  // Validate form
  const validateForm = useCallback(() => {
    const errors = {};
    
    if (!name?.trim()) errors.name = "Material name is required";
    if (!vendor) errors.vendor = "Vendor is required";
    if (!description?.trim()) errors.description = "Description is required";
    if (!value?.trim()) errors.value = "Value is required";
    if (!currency?.trim()) errors.currency = "Currency is required";
    if (!uom?.trim()) errors.uom = "UOM is required";
    
    // Validate cost fields
    const costFields = [
      { value: costAt1, label: "Cost @ 1", key: "costAt1" },
      { value: costAt10, label: "Cost @ 10", key: "costAt10" },
      { value: costAt100, label: "Cost @ 100", key: "costAt100" },
      { value: costAt1000, label: "Cost @ 1000", key: "costAt1000" }
    ];
    
    costFields.forEach(({ value, label, key }) => {
      if (value && isNaN(parseFloat(value))) {
        errors[key] = `${label} must be a valid number`;
      }
      if (value && parseFloat(value) < 0) {
        errors[key] = `${label} cannot be negative`;
      }
    });
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [name, vendor, description, value, currency, uom, costAt1, costAt10, costAt100, costAt1000]);

  // Handle form submission
  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();

    if (submitting) return;
    
    // Validate form
    if (!validateForm()) {
      alert("Please fix the validation errors before submitting.");
      return;
    }

    setSubmitting(true);

    try {
      const payload = new FormData();

      // Add all fields to payload
      payload.append("name", name.trim());
      payload.append("type", type);
      payload.append("vendor", vendor);
      payload.append("description", description.trim());
      payload.append("value", value.trim());
      payload.append("currency", currency.trim());
      payload.append("uom", uom.trim());
      
      // Add cost fields as numbers
      payload.append("costAt1", parseFloat(costAt1) || 0);
      payload.append("costAt10", parseFloat(costAt10) || 0);
      payload.append("costAt100", parseFloat(costAt100) || 0);
      payload.append("costAt1000", parseFloat(costAt1000) || 0);

      if (formData.materialPic) {
        payload.append("image", formData.materialPic);
      }

      const { materialPic, ...attributes } = formData;
      payload.append("attributes", JSON.stringify(attributes));

      let res;
      if (mode === "edit") {
        res = await api.updateItem(itemId, payload);
      } else {
        res = await api.createItem(payload);
      }

      const createdItem = res;

      if (mode === "create") {
        // Reset form for create mode
        setFormData({});
        setName("");
        setType(MATERIAL_TYPES.PART);
        setVendor("");
        setDescription("");
        setValue("");
        setCurrency("");
        setUom("");
        setCostAt1("");
        setCostAt10("");
        setCostAt100("");
        setCostAt1000("");
        setMaterialPicPreview(null);
        setValidationErrors({});
        
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

        // Fetch new numbers for next item
        try {
          const [invRes, uinRes] = await Promise.all([
            api.getLastNumber(MATERIAL_TYPES.PART),
            api.getLastUin()
          ]);
          setInvNumber(invRes.invNumber);
          setUin(uinRes.uin);
        } catch (err) {
          console.error("Failed to fetch new numbers:", err);
        }
      } else {
        // For edit mode, update with the returned values
        setInvNumber(createdItem.invNumber);
        setUin(createdItem.uin);
      }

      onSuccess && onSuccess(createdItem);

    } catch (err) {
      console.error("Form submission error:", err);
      alert(`Failed to ${mode === 'edit' ? 'update' : 'create'} item: ${err.message || 'Unknown error'}`);
    } finally {
      setSubmitting(false);
    }
  }, [mode, itemId, name, type, vendor, description, value, currency, uom, 
      costAt1, costAt10, costAt100, costAt1000, formData, onSuccess, 
      submitting, validateForm]);

  // Handle file upload
  const handleProductImageChange = useCallback((e) => {
    const { name, files } = e.target;
    
    if (name === 'materialPic' && files && files.length > 0) {
      const file = files[0];
      
      // Validate file size
      if (file.size > MAX_FILE_SIZE) {
        alert(`File size must be less than ${MAX_FILE_SIZE / (1024 * 1024)}MB`);
        e.target.value = "";
        return;
      }
      
      // Validate file type
      if (!ALLOWED_FILE_TYPES.includes(file.type)) {
        alert("Only JPEG, PNG, GIF, and WebP images are allowed");
        e.target.value = "";
        return;
      }
      
      setFormData((prev) => ({
        ...prev,
        materialPic: file,
      }));
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setMaterialPicPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  // Handle type change
  const handleTypeChange = useCallback(async (selectedType) => {
    setType(selectedType);
    
    if (mode === "edit") return;
    
    setInvNumber("Loading...");
    setUin("Loading...");
    await fetchLastNumbers(selectedType);
  }, [mode, fetchLastNumbers]);

  // Handle vendor change
  const handleVendorChange = useCallback((selectedVendor) => {
    setVendor(selectedVendor);
    setValidationErrors((prev) => ({ ...prev, vendor: undefined }));
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
        <CSpinner color="primary" />
        <span className="ms-2">Loading form...</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <CRow className="g-4 mt-4">
        
        {/* LEFT: Image Upload */}
        <CCol xs={12} md={3} lg={3} className="mt-0">
          <div className="d-flex flex-column align-items-center">
            <CFormLabel htmlFor="materialPic" className="mb-3 fw-semibold text-center">
              Material Image
            </CFormLabel>

            <div
              className="d-flex align-items-center justify-content-center position-relative w-100"
              style={{
                maxWidth: '260px',
                aspectRatio: '2 / 1',
                borderRadius: '12px',
                border: '2px dashed #d8dbe0',
                backgroundColor: '#f8f9fa',
                overflow: 'hidden',
                marginBottom: '24px',
              }}
            >
              {materialPicPreview ? (
                <img
                  src={materialPicPreview}
                  alt="material preview"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                  }}
                />
              ) : (
                <div className="text-center">
                  <CIcon icon={cilImage} size="3xl" className="text-secondary" />
                  <p className="text-muted small mb-0">Upload</p>
                </div>
              )}
            </div>

            <CFormInput
              required={mode === "create"}
              ref={fileInputRef}
              type="file"
              id="materialPic"
              name="materialPic"
              accept="image/*"
              onChange={handleProductImageChange}
              style={{ maxWidth: '260px' }}
              className="w-100"
            />

            <small className="text-muted mt-2 text-center">
              Square image, max 5MB (JPEG, PNG, GIF, WebP)
            </small>
          </div>
        </CCol>

        {/* RIGHT: Form Fields */}
        <CCol xs={12} md={9} lg={9}>
          
          {/* Static Fields */}
          <CRow className="mb-3 g-3">
            <CCol xs={12} md={12} lg={12}>
              <CInputGroup>
                <CInputGroupText>Material Name</CInputGroupText>
                <CFormInput
                  placeholder="Enter Item Name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setValidationErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  required
                  className={validationErrors.name ? "is-invalid" : ""}
                />
                {validationErrors.name && (
                  <div className="invalid-feedback">{validationErrors.name}</div>
                )}
              </CInputGroup>
            </CCol>

            <CCol xs={12} md={6} lg={6}>
              <CInputGroup>
                <CInputGroupText>Type</CInputGroupText>
                <CFormSelect
                  value={type}
                  onChange={(e) => handleTypeChange(e.target.value)}
                  disabled={fetchingNumbers}
                >
                  {MATERIAL_TYPE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </CFormSelect>
                {fetchingNumbers && (
                  <CInputGroupText>
                    <CSpinner size="sm" />
                  </CInputGroupText>
                )}
              </CInputGroup>
            </CCol>

            <CCol xs={12} md={6} lg={6}>
              <CInputGroup>
                <CInputGroupText>Vendor</CInputGroupText>
                <CFormSelect
                  value={vendor}
                  onChange={(e) => handleVendorChange(e.target.value)}
                  required
                  className={validationErrors.vendor ? "is-invalid" : ""}
                >
                  <option value="">Select Vendor</option>
                  {vendorOptions}
                </CFormSelect>
                {validationErrors.vendor && (
                  <div className="invalid-feedback">{validationErrors.vendor}</div>
                )}
              </CInputGroup>
            </CCol>

            <CCol xs={12} md={6} lg={6}>
              <CInputGroup>
                <CInputGroupText>Description</CInputGroupText>
                <CFormInput
                  placeholder="Enter Item Description"
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    setValidationErrors((prev) => ({ ...prev, description: undefined }));
                  }}
                  required
                  className={validationErrors.description ? "is-invalid" : ""}
                />
                {validationErrors.description && (
                  <div className="invalid-feedback">{validationErrors.description}</div>
                )}
              </CInputGroup>
            </CCol>

            <CCol xs={12} md={6} lg={6}>
              <CInputGroup>
                <CInputGroupText>Value</CInputGroupText>
                <CFormInput
                  placeholder="Enter Item Value"
                  value={value}
                  onChange={(e) => {
                    setValue(e.target.value);
                    setValidationErrors((prev) => ({ ...prev, value: undefined }));
                  }}
                  required
                  className={validationErrors.value ? "is-invalid" : ""}
                />
                {validationErrors.value && (
                  <div className="invalid-feedback">{validationErrors.value}</div>
                )}
              </CInputGroup>
            </CCol>

            <CCol xs={12} md={6} lg={6}>
              <CInputGroup>
                <CInputGroupText>Currency</CInputGroupText>
                <CFormInput
                  placeholder="Enter Currency (e.g., USD, EUR)"
                  value={currency}
                  onChange={(e) => {
                    setCurrency(e.target.value);
                    setValidationErrors((prev) => ({ ...prev, currency: undefined }));
                  }}
                  required
                  className={validationErrors.currency ? "is-invalid" : ""}
                />
                {validationErrors.currency && (
                  <div className="invalid-feedback">{validationErrors.currency}</div>
                )}
              </CInputGroup>
            </CCol>

            <CCol xs={12} md={6} lg={6}>
              <CInputGroup>
                <CInputGroupText>UOM</CInputGroupText>
                <CFormInput
                  placeholder="Enter Unit of Measure"
                  value={uom}
                  onChange={(e) => {
                    setUom(e.target.value);
                    setValidationErrors((prev) => ({ ...prev, uom: undefined }));
                  }}
                  required
                  className={validationErrors.uom ? "is-invalid" : ""}
                />
                {validationErrors.uom && (
                  <div className="invalid-feedback">{validationErrors.uom}</div>
                )}
              </CInputGroup>
            </CCol>

            {/* Cost Fields */}
            {[
              { label: "Cost @ 1", value: costAt1, setter: setCostAt1, key: "costAt1" },
              { label: "Cost @ 10", value: costAt10, setter: setCostAt10, key: "costAt10" },
              { label: "Cost @ 100", value: costAt100, setter: setCostAt100, key: "costAt100" },
              { label: "Cost @ 1000", value: costAt1000, setter: setCostAt1000, key: "costAt1000" }
            ].map(({ label, value, setter, key }) => (
              <CCol xs={12} md={6} lg={6} key={key}>
                <CInputGroup>
                  <CInputGroupText>{label}</CInputGroupText>
                  <CFormInput
                    placeholder={label}
                    type="number"
                    step="0.01"
                    min="0"
                    value={value}
                    onChange={(e) => {
                      setter(e.target.value);
                      setValidationErrors((prev) => ({ ...prev, [key]: undefined }));
                    }}
                    required
                    className={validationErrors[key] ? "is-invalid" : ""}
                  />
                  {validationErrors[key] && (
                    <div className="invalid-feedback">{validationErrors[key]}</div>
                  )}
                </CInputGroup>
              </CCol>
            ))}

            <CCol xs={12} md={6} lg={6}>
              <CInputGroup>
                <CInputGroupText>IN</CInputGroupText>
                <CFormInput
                  placeholder="Inventory Number"
                  value={invNumber}
                  disabled
                />
              </CInputGroup>
            </CCol>

            <CCol xs={12} md={6} lg={6}>
              <CInputGroup>
                <CInputGroupText>UIN</CInputGroupText>
                <CFormInput
                  placeholder="Unique Item Number"
                  value={uin && uin !== "Loading..." ? `WIN-${uin}` : uin || ""}
                  disabled
                />
              </CInputGroup>
            </CCol>
          </CRow>

          {/* Dynamic Fields */}
          {fields.length > 0 && (
            <CRow className="g-3">
              {fields.map((field) => (
                <CCol xs={12} sm={6} lg={4} key={field.fieldName}>
                  <CInputGroup>
                    {field.type !== "boolean" && (
                      <CInputGroupText>{field.label}</CInputGroupText>
                    )}
                    {renderInput(field)}
                  </CInputGroup>
                </CCol>
              ))}
            </CRow>
          )}

          {/* Submit Button */}
          <div className="mt-4">
            <CButton 
              type="submit" 
              color="success" 
              disabled={submitting || fetchingNumbers} 
              className="w-100 w-md-auto"
            >
              {submitting ? (
                <>
                  <CSpinner size="sm" className="me-2" />
                  {mode === "edit" ? "Updating..." : "Submitting..."}
                </>
              ) : (
                mode === "edit" ? "Update" : "Submit"
              )}
            </CButton>
          </div>

        </CCol>
      </CRow>
    </form>
  );
};

// Helper function to map field types to input types
const mapType = (type) => {
  if (type === "number") return "number";
  if (type === "date") return "date";
  if (type === "email") return "email";
  if (type === "tel") return "tel";
  return "text";
};

export default DynamicForm;