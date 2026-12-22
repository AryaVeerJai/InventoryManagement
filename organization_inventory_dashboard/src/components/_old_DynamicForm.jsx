import React, { useEffect, useState, useRef, useCallback } from "react";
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
import { cilBuilding, cilUser, cilImage } from '@coreui/icons';
import { api } from "../services/api";

const DynamicForm = ({
  initialData = {},
  onSuccess,
  mode = "create", // create | edit
  itemId = null
}) => {
  const [fields, setFields] = useState([]);
  const [formData, setFormData] = useState(initialData);
  const [uin, setUin] = useState("");
  const [name, setName] = useState("");
  const [materialPicPreview, setMaterialPicPreview] = useState(null);
  const [type, setType] = useState("PART");
  const [description, setDescription] = useState("");
  const [vendor, setVendor] = useState("");
  const [currency, setCurrency] = useState("");
  const [costAt1, setCostAt1] = useState("");
  const [costAt10, setCostAt10] = useState("");
  const [costAt100, setCostAt100] = useState("");
  const [costAt1000, setCostAt1000] = useState("");
  const [uom, setUom] = useState("");
  const [invNumber, setInvNumber] = useState("");

  const [vendors, setVendors] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef(null);

  
  const loadVendors = useCallback(async () => {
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
    } catch (err) {
      console.error(err);
      alert("Failed to load vendors: " + err.message);
      setVendors([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch fields and vendors on mount
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        await loadVendors();
        const data = await api.getFields();
        setFields(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();

    // Fetch last numbers only in create mode
    if (mode === "create") {
      const fetchLastNumbers = async () => {
        try {
          const res = await api.getLastNumber(type);
          setInvNumber(res.invNumber);
          const uinres = await api.getLastUin();
          setUin(uinres.uin);
        } catch (err) {
          console.error(err);
        }
      };
      fetchLastNumbers();
    }
  }, [type, mode, loadVendors]); // Note: type changes won't trigger this, but that's intentional

  // Populate form in edit mode
  useEffect(() => {
    if (mode === "edit" && initialData) {
      setFormData(initialData.attributes || {});
      setName(initialData.name || "");
      setInvNumber(initialData.invNumber || "");
      setUin(initialData.uin || "");
      setType(initialData.type || "PART");
      setVendor(initialData.vendor || "");
      setDescription(initialData.description || "");
      setCurrency(initialData.currency || "");
      setUom(initialData.uom || "");
      // Set cost fields
      setCostAt1(initialData.costAt1 || "");
      setCostAt10(initialData.costAt10 || "");
      setCostAt100(initialData.costAt100 || "");
      setCostAt1000(initialData.costAt1000 || "");

      if (initialData.image) {
        setMaterialPicPreview(
          `${import.meta.env.VITE_API_BASE_URL.replace(/\/$/, "")}/${initialData.image.replace(/^\//, "")}`
        );
      }
    }
  }, [initialData, mode]);

  const handleChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const renderInput = (field) => {
    const value = formData[field.fieldName] ?? "";

    if (field.type === "dropdown") {
      return (
        <CFormSelect
          value={value}
          onChange={(e) => handleChange(field.fieldName, e.target.value)}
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

    // Boolean
    if (field.type === "boolean") {
      return (
        <div className="px-2">
          <CFormCheck
            label={field.label}
            checked={value || false}
            onChange={(e) =>
              handleChange(field.fieldName, e.target.checked)
            }
          />
        </div>
      );
    }

    // Default input
    return (
      <CFormInput
        type={mapType(field.type)}
        value={value}
        required={field.required}
        onChange={(e) => handleChange(field.fieldName, e.target.value)}
      />
    );
  };

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();

    if (submitting) return;
    setSubmitting(true);

    try {
      const payload = new FormData();

      // Add all fields to payload
      payload.append("name", name);
      payload.append("type", type);
      payload.append("vendor", vendor);
      payload.append("description", description);
      payload.append("currency", currency);
      payload.append("uom", uom);
      // Add cost fields
      payload.append("costAt1", costAt1);
      payload.append("costAt10", costAt10);
      payload.append("costAt100", costAt100);
      payload.append("costAt1000", costAt1000);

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

      setInvNumber(createdItem.invNumber);
      setUin(createdItem.uin);

      if (mode === "create") {
      // Only reset for create mode
      // Reset form
      setFormData({});
      setName("");
      setType("PART");
      setVendor("");
      setDescription("");
      setCurrency("");
      setUom("");
      setCostAt1("");
      setCostAt10("");
      setCostAt100("");
      setCostAt1000("");
      
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setMaterialPicPreview(null);

      // Fetch new numbers for next item
      // try {
        const invNumberRes = await api.getLastNumber("PART");
        setInvNumber(invNumberRes.invNumber);
        const uinRes = await api.getLastUin();
        setUin(uinRes.uin);
        } else {
          // For edit mode, just update the numbers but keep the data
          setInvNumber(createdItem.invNumber);
          setUin(createdItem.uin);
        }
      // } catch (err) {
      //   console.error(err);
      //   // For edit mode, just update the numbers but keep the data
      //  setInvNumber(createdItem.invNumber);
      //  setUin(createdItem.uin);
      // }

      onSuccess && onSuccess(createdItem);

    } catch (err) {
      console.error(err);
      alert("Error submitting form");
    } finally {
      setSubmitting(false);
    }
  }, [mode, itemId, name, type, vendor, description, currency, uom, costAt1, costAt10, costAt100, costAt1000, formData, onSuccess]);

  const handleProductImageChange = (e) => {
    const { name, value, files } = e.target;
    
    if (name === 'materialPic' && files && files.length > 0) {
      const file = files[0];
      setFormData((prev) => ({
        ...prev,
        materialPic: file,
      }));
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setMaterialPicPreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };


  // if (loading) return <CSpinner />;
  if (loading) return (
  <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
    <CSpinner color="primary" />
    <span className="ms-2">Loading form...</span>
  </div>
);

  return (
    <form onSubmit={handleSubmit}>
      <CRow className="g-4 mt-4">
        
        {/* LEFT: Image Upload */}
        <CCol xs={12} md={3} lg={3} className="mt-0">
          <div className="d-flex flex-column align-items-center">
            <CFormLabel htmlFor="profilePic" className="mb-3 fw-semibold text-center">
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
              style={{
                maxWidth: '260px'
              }}
              className="w-100"
            />

            <small className="text-muted mt-2 text-center">
              Square image, max 5MB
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
                onChange={(e) => setName(e.target.value)}
                required
              />
              </CInputGroup>
            </CCol>

            <CCol xs={12} md={6} lg={6}>
              <CInputGroup>
                <CInputGroupText>Type</CInputGroupText>
              <CFormSelect
                value={type}
                onChange={async (e) => {
                  const selectedType = e.target.value;
                  setType(selectedType);

                  if (mode === "edit") return;

                  try {
                    setInvNumber("Loading...");
                    const invNumberRes = await api.getLastNumber(selectedType);
                    setInvNumber(invNumberRes.invNumber);
                    setUin("Loading...");
                    const uinRes = await api.getLastUin();
                    setUin(uinRes.uin);
                  } catch (err) {
                    console.error(err);
                    setInvNumber("");
                    setUin("");
                  }
                }}
              >
                <option value="PART">Part</option>
                <option value="SUBASSEMBLY">Subassembly</option>
                <option value="ASSEMBLY">Assembly</option>
              </CFormSelect>
              </CInputGroup>
            </CCol>

            <CCol xs={12} md={6} lg={6}>
              <CInputGroup>
                <CInputGroupText>Vendor</CInputGroupText>
                <CFormSelect
                  value={vendor}
                  onChange={async (e) => {
                    const selectedVendor = e.target.value;
                    setVendor(selectedVendor);
                    if (mode === "edit") return;
                  }}
                  required
                >
                  <option value="">Select Vendor</option>
                  {vendors.map((vendor) => (
                    <option key={vendor._id} value={vendor._id}>
                      {vendor.vendorCompanyName}
                    </option>
                  ))}
                </CFormSelect>
              </CInputGroup>
            </CCol>

            <CCol xs={12} md={12} lg={12}>
              <CInputGroup>
                <CInputGroupText>Description</CInputGroupText>
              <CFormInput
                placeholder="Enter Item Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
              </CInputGroup>
            </CCol>

            <CCol xs={12} md={6} lg={6}>
              <CInputGroup>
                <CInputGroupText>Currency</CInputGroupText>
              <CFormInput
                placeholder="Enter Item Currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                required
              />
              </CInputGroup>
            </CCol>

            <CCol xs={12} md={6} lg={6}>
              <CInputGroup>
                <CInputGroupText>UOM</CInputGroupText>
              <CFormInput
                placeholder="Enter Item UOM"
                value={uom}
                onChange={(e) => setUom(e.target.value)}
                required
              />
              </CInputGroup>
            </CCol>

            <CCol xs={12} md={6} lg={6}>
              <CInputGroup>
                <CInputGroupText>Cost @ 1</CInputGroupText>
                <CFormInput
                  placeholder="Cost @ 1"
                  type="number"
                  step="0.01"
                  value={costAt1}
                  onChange={(e) => setCostAt1(e.target.value)}
                  required
                />
              </CInputGroup>
            </CCol>
            <CCol xs={12} md={6} lg={6}>
              <CInputGroup>
                <CInputGroupText>Cost @ 10</CInputGroupText>
                <CFormInput
                  placeholder="Cost @ 10"
                  type="number"
                  step="0.01"
                  value={costAt10}
                  onChange={(e) => setCostAt10(e.target.value)}
                  required
                />
              </CInputGroup>
            </CCol>
            <CCol xs={12} md={6} lg={6}>
              <CInputGroup>
                <CInputGroupText>Cost @ 100</CInputGroupText>
                <CFormInput
                  placeholder="Cost @ 100"
                  type="number"
                  step="0.01"
                  value={costAt100}
                  onChange={(e) => setCostAt100(e.target.value)}
                  required
                />
              </CInputGroup>
            </CCol>
            <CCol xs={12} md={6} lg={6}>
              <CInputGroup>
                <CInputGroupText>Cost @ 1000</CInputGroupText>
                <CFormInput
                  placeholder="Cost @ 1000"
                  type="number"
                  step="0.01"
                  value={costAt1000}
                  onChange={(e) => setCostAt1000(e.target.value)}
                  required
                />
              </CInputGroup>
            </CCol>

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
                  value={`WIN-${uin}`}
                  disabled
                />
              </CInputGroup>
            </CCol>
          </CRow>

          {/* Dynamic Fields */}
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

          {/* Submit */}
          <div className="mt-4">
            <CButton type="submit" color="success" disabled={submitting} className="w-100 w-md-auto">
              {submitting ? "Submitting..." : mode === "edit" ? "Update" : "Submit"}
            </CButton>
          </div>

        </CCol>
      </CRow>
    </form>
  );
};

const mapType = (type) => {
  if (type === "number") return "number";
  if (type === "date") return "date";
  return "text";
};

export default DynamicForm;