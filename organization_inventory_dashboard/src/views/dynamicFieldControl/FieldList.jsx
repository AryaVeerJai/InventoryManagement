import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  CContainer,
  CCard,
  CCardBody,
  CCardHeader,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CButton,
  CSpinner,
  CFormInput,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CForm,
  CFormLabel,
  CFormSelect,
  CFormCheck,
  CToaster,
  CToast,
  CToastHeader,
  CToastBody,
  CRow,
  CCol,
} from "@coreui/react";

import CIcon from "@coreui/icons-react";
import { cilPencil, cilTrash } from "@coreui/icons";

import { api } from "../../services/api";

const FieldList = () => {
  const navigate = useNavigate();
  const [fields, setFields] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [editModal, setEditModal] = useState(false);
  const [currentField, setCurrentField] = useState(null);

  const [toast, setToast] = useState({
    visible: false,
    message: "",
    color: "success",
  });

  useEffect(() => {
    loadFields();
  }, []);

  const loadFields = async () => {
    try {
      setLoading(true);
      const data = await api.getFields();
      setFields(data);
      setFiltered(data);
    } catch (err) {
      showToast("Error loading fields", "danger");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, color = "success") => {
    setToast({ visible: true, message, color });
    setTimeout(() => setToast({ visible: false, message: "", color: "success" }), 3000);
  };

  // 🔎 Search
  const handleSearch = (value) => {
    setSearch(value);

    const filteredData = fields.filter((f) =>
      f.label.toLowerCase().includes(value.toLowerCase())
    );

    setFiltered(filteredData);
  };

  // 🗑️ Delete
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this field?")) return;

    await api.deleteField(id);
    showToast("Field deleted");
    loadFields();
  };

  // ✏️ Open edit modal
  const openEdit = (field) => {
    setCurrentField(field);
    setEditModal(true);
  };

  // ✏️ Save edit
  const handleUpdate = async () => {
    await api.updateField(currentField._id, currentField);
    showToast("Field updated");
    setEditModal(false);
    loadFields();
  };

  if (loading) return <CSpinner />;

  // console.log("Fields:", filtered)

  return (
  <CContainer fluid className="px-2 px-md-3">

    {/* 🔔 Toast */}
    <CToaster placement="top-end">
      <CToast visible={toast.visible} color={toast.color}>
        <CToastHeader closeButton>
          <strong className="me-auto">Notification</strong>
        </CToastHeader>
        <CToastBody>{toast.message}</CToastBody>
      </CToast>
    </CToaster>

      {/* 🔥 Top Actions */}
      <div className="mb-3 d-flex flex-column flex-md-row justify-content-between gap-2">
        <div className="d-flex gap-2">
          {/* <CButton
            color="danger"
            disabled={!selected.length}
            onClick={deleteSelected}
          >
            Delete Selected
          </CButton> */}

          <CButton color="success" onClick={() => navigate("/create-field")}>
            Create Field
          </CButton>
        </div>
      </div>

    <CCard className="shadow-sm">

      {/* 🔥 Header */}
      <CCardHeader>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2">
          
          <strong>Field Management</strong>

          <CFormInput
            placeholder="Search field..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-100 w-md-auto"
            style={{ maxWidth: "300px" }}
          />
        </div>
      </CCardHeader>

      <CCardBody className="p-2 p-md-3">

        {/* 📋 TABLE (Desktop) */}
        <div className="d-none d-md-block">
          <div style={{ overflowX: "auto" }}>
            <CTable bordered hover responsive>
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell>Field Name</CTableHeaderCell>
                  <CTableHeaderCell>Label</CTableHeaderCell>
                  <CTableHeaderCell>Type</CTableHeaderCell>
                  <CTableHeaderCell>Required</CTableHeaderCell>
                  <CTableHeaderCell>Actions</CTableHeaderCell>
                </CTableRow>
              </CTableHead>

              <CTableBody>
                {filtered.map((field) => (
                  <CTableRow key={field._id}>
                    <CTableDataCell>{field.fieldName}</CTableDataCell>
                    <CTableDataCell>{field.label}</CTableDataCell>
                    <CTableDataCell>{field.type}</CTableDataCell>
                    <CTableDataCell>
                      {field.required ? "Yes" : "No"}
                    </CTableDataCell>

                    <CTableDataCell>
                      <div className="d-flex flex-wrap gap-1">
                        <CButton
                          size="sm"
                          color="warning"
                          onClick={() => openEdit(field)}
                        >
                          <CIcon icon={cilPencil} />
                        </CButton>

                        <CButton
                          size="sm"
                          color="danger"
                          onClick={() => handleDelete(field._id)}
                        >
                          <CIcon icon={cilTrash} />
                        </CButton>
                      </div>
                    </CTableDataCell>
                  </CTableRow>
                ))}
              </CTableBody>
            </CTable>
          </div>
        </div>

        {/* 📱 MOBILE VIEW (Cards) */}
        <div className="d-md-none">
          {filtered.map((field) => (
            <CCard key={field._id} className="mb-2 shadow-sm">
              <CCardBody className="p-3">

                <div className="d-flex justify-content-between mb-2">
                  <strong>{field.label}</strong>
                  <span className="text-muted small">{field.type}</span>
                </div>

                <div className="small mb-2">
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Field Name</span>
                    <span>{field.fieldName}</span>
                  </div>

                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Required</span>
                    <span>{field.required ? "Yes" : "No"}</span>
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-2">
                  <CButton
                    size="sm"
                    color="warning"
                    onClick={() => openEdit(field)}
                  >
                    <CIcon icon={cilPencil} />
                  </CButton>

                  <CButton
                    size="sm"
                    color="danger"
                    onClick={() => handleDelete(field._id)}
                  >
                    <CIcon icon={cilTrash} />
                  </CButton>
                </div>

              </CCardBody>
            </CCard>
          ))}
        </div>

      </CCardBody>
    </CCard>

    {/* ✏️ EDIT MODAL */}
    <CModal
      visible={editModal}
      onClose={() => setEditModal(false)}
      alignment="center"
    >
      <CModalHeader>
        <CModalTitle>Edit Field</CModalTitle>
      </CModalHeader>

      {currentField && (
        <CForm>
          <CModalBody>

            <CRow className="g-3">

              <CCol xs={12}>
                <CFormLabel>Field Name</CFormLabel>
                <CFormInput
                  value={currentField.fieldName}
                  onChange={(e) =>
                    setCurrentField({
                      ...currentField,
                      fieldName: e.target.value,
                    })
                  }
                />
              </CCol>

              <CCol xs={12}>
                <CFormLabel>Label</CFormLabel>
                <CFormInput
                  value={currentField.label}
                  onChange={(e) =>
                    setCurrentField({
                      ...currentField,
                      label: e.target.value,
                    })
                  }
                />
              </CCol>

              <CCol xs={12}>
                <CFormLabel>Type</CFormLabel>
                <CFormSelect
                  value={currentField.type}
                  onChange={(e) =>
                    setCurrentField({
                      ...currentField,
                      type: e.target.value,
                    })
                  }
                >
                  <option value="string">Text</option>
                  <option value="number">Number</option>
                  <option value="date">Date</option>
                  <option value="boolean">Boolean</option>
                  <option value="dropdown">Dropdown</option>
                </CFormSelect>
              </CCol>

              <CCol xs={12}>
                <CFormCheck
                  label="Required"
                  checked={currentField.required}
                  onChange={(e) =>
                    setCurrentField({
                      ...currentField,
                      required: e.target.checked,
                    })
                  }
                />
              </CCol>

            </CRow>

          </CModalBody>

          <CModalFooter className="flex-column flex-md-row gap-2">
            <CButton
              color="secondary"
              onClick={() => setEditModal(false)}
              className="w-100 w-md-auto"
            >
              Cancel
            </CButton>

            <CButton
              color="primary"
              onClick={handleUpdate}
              className="w-100 w-md-auto"
            >
              Save Changes
            </CButton>
          </CModalFooter>
        </CForm>
      )}
    </CModal>

  </CContainer>
  );
};

export default FieldList;