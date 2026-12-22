import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  CContainer,
  CRow,
  CCol,
  CCard,
  CCardBody,
  CCardHeader,
  CSpinner,
  CButton,
  CToaster,
  CToast,
  CToastHeader,
  CToastBody,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilArrowLeft, cilSave } from "@coreui/icons";

import DynamicForm from "../../components/DynamicForm";
import { api } from "../../services/api";

const EditItem = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  const [toast, setToast] = useState({
    visible: false,
    message: "",
    color: "success",
  });

  useEffect(() => {
    fetchItem();
  }, [id]);

  const fetchItem = async () => {
    try {
      setLoading(true);
      const data = await api.getItemById(id); // ✅ FIXED (no full fetch)
      // console.log("Fetched item for edit:", data); // Debug log
      setItem(data);
    } catch (err) {
      showToast("Failed to load item", "danger");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, color = "success") => {
    setToast({ visible: true, message, color });
    setTimeout(() => setToast({ visible: false, message: "", color: "success" }), 3000);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <CSpinner />
      </div>
    );
  }

  if (!item) {
    return <div className="text-center mt-5">Item not found</div>;
  }

  // console.log("Rendering edit form with item:", item); // Debug log

  return (
    <CContainer>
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
        <CCol lg={12}>
          {/* Header */}
          <CCard className="mb-3 shadow-sm">
            <CCardBody className="d-flex justify-content-between align-items-center">
              <div>
                <h4 className="mb-1">Edit Item</h4>
                <small className="text-muted">{item?.name}</small>
              </div>

              {/* <CButton
                color="light"
                className="border"
                onClick={() => navigate("/item-list")}
              >
                <CIcon icon={cilArrowLeft} className="me-1" />
                Back
              </CButton> */}
            </CCardBody>
          </CCard>

          {/* Form */}
          <CCard className="shadow-sm">
            <CCardHeader>
              <strong>Update Item Details</strong>
            </CCardHeader>

            <CCardBody>
              <DynamicForm
                mode="edit"
                itemId={id}
                initialData={item}
                onSuccess={() => {
                  showToast("Item updated successfully");
                  // setTimeout(() => navigate(`/item-view/${id}`), 1000);
                  setTimeout(() => navigate(`/item-list`), 1000);
                }}
              />
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </CContainer>
  );
};

export default EditItem;