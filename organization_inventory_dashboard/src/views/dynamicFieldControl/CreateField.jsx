import React, { useState } from "react";
import {
  CContainer,
  CRow,
  CCol,
  CCard,
  CCardBody,
  CCardHeader,
  CForm,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CFormCheck,
  CButton,
  CSpinner,
  CToaster,
  CToast,
  CToastHeader,
  CToastBody,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilSave } from "@coreui/icons";

import { api } from "../../services/api";
import FieldList from "./FieldList";

const CreateField = () => {
  const [form, setForm] = useState({
    fieldName: "",
    label: "",
    type: "string",
    required: false,
  });

  const [loading, setLoading] = useState(false);

  const [toast, setToast] = useState({
    visible: false,
    message: "",
    color: "success",
  });

  const showToast = (message, color = "success") => {
    setToast({ visible: true, message, color });
    setTimeout(() => setToast({ visible: false, message: "", color: "success" }), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.fieldName || !form.label) {
      showToast("Field Name and Label are required", "danger");
      return;
    }

    try {
      setLoading(true);

      await api.createField(form);

      showToast("Field created successfully");

      // Reset form
      setForm({
        fieldName: "",
        label: "",
        type: "string",
        required: false,
      });
    } catch (err) {
      console.error(err);
      showToast("Error creating field", "danger");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    <CContainer fluid className="px-2 px-md-3">
      {/* Toast */}
      <CToaster placement="top-end">
        <CToast visible={toast.visible} color={toast.color}>
          <CToastHeader closeButton>
            <strong className="me-auto">Notification</strong>
          </CToastHeader>
          <CToastBody>{toast.message}</CToastBody>
        </CToast>
      </CToaster>

      <CRow className="justify-content-center">
        <CCol md={12} lg={12}>
          <CCard className="shadow-sm">
            <CCardHeader>
              <strong>Create Dynamic Field</strong>
            </CCardHeader>

            <CCardBody>
              <CForm onSubmit={handleSubmit}>
                {/* Field Name */}
                <div className="mb-3">
                  <CFormLabel>
                    Field Name <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    placeholder="e.g. Enter Field Name"
                    value={form.fieldName}
                    onChange={(e) =>
                      setForm({ ...form, fieldName: e.target.value })
                    }
                  />
                </div>

                {/* Label */}
                <div className="mb-3">
                  <CFormLabel>
                    Label <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    placeholder="e.g. Serial Number"
                    value={form.label}
                    onChange={(e) =>
                      setForm({ ...form, label: e.target.value })
                    }
                  />
                </div>

                {/* Type */}
                <div className="mb-3">
                  <CFormLabel>Field Type</CFormLabel>
                  <CFormSelect
                    value={form.type}
                    onChange={(e) =>
                      setForm({ ...form, type: e.target.value })
                    }
                  >
                    <option value="string">Text</option>
                    <option value="number">Number</option>
                    <option value="date">Date</option>
                    <option value="boolean">Boolean</option>
                    <option value="dropdown">Dropdown</option>
                  </CFormSelect>
                </div>

                {/* Required */}
                <div className="mb-3">
                  <CFormCheck
                    label="Required Field"
                    checked={form.required}
                    onChange={(e) =>
                      setForm({ ...form, required: e.target.checked })
                    }
                  />
                </div>

                {/* Submit */}
                <div className="text-end">
                  <CButton type="submit" color="success" disabled={loading}>
                    {loading ? (
                      <>
                        <CSpinner size="sm" className="me-2" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <CIcon icon={cilSave} className="me-1" />
                        Create Field
                      </>
                    )}
                  </CButton>
                </div>
              </CForm>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </CContainer>
    {/* <div className="mt-4">
      <FieldList />
    </div> */}
    </>
  );
};

export default CreateField;