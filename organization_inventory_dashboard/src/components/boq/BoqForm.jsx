import React, { useEffect, useState } from "react";

import {
  CRow,
  CCol,
  CCard,
  CCardBody,
  CCardHeader,
  CForm,
} from "@coreui/react";

import BoqProductSelection from "./BoqProductSelection";
import BoqCompanyHeader from "./BoqCompanyHeader";
import BoqFormFields from "./BoqFormFields";
import BoqTotals from "./BoqTotals";
import BoqActions from "./BoqActions";

import { api } from "../../services/api";

import {
  INITIAL_FORM_DATA,
  GST_PERCENT,
} from "./boqConstants";

import {
  calculateSubtotal,
  calculateGST,
  calculateGrandTotal,
} from "./boqUtils";

import { exportQuotationPDF } from "./quotationPdf";


const BoqForm = () => {
  // ============================================
  // STATE
  // ============================================

  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState(
    INITIAL_FORM_DATA
  );

  // ============================================
  // FORM CHANGE
  // ============================================

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // ============================================
  // TOTALS
  // ============================================

  const subtotal = calculateSubtotal(
    products
  );

  const gstAmount = calculateGST(
    subtotal,
    GST_PERCENT
  );

  const grandTotal = calculateGrandTotal(
    subtotal,
    gstAmount
  );

  // ============================================
  // SUBMIT
  // ============================================

  // const handleSubmit = (e) => {
  //   e.preventDefault();

  //   const payload = {
  //     ...formData,

  //     products: products.map((product) => ({
  //       item: product.item,
  //       quantity: product.quantity,
  //       unitPrice: product.unitPrice,
  //       totalPrice: product.totalPrice,
  //     })),

  //     subtotal,
  //     gstPercent: GST_PERCENT,
  //     gstAmount,
  //     grandTotal,
  //   };

  //   console.log(
  //     "Quotation Payload:",
  //     payload
  //   );
  // };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    const payload = {
      ...formData,

      products: products.map((product) => ({
        item: product.item,
        quantity: Number(product.quantity),
        unitPrice: Number(product.unitPrice),
        totalPrice: Number(product.totalPrice),
      })),

      subtotal: Number(subtotal),
      gstPercent: Number(GST_PERCENT),
      gstAmount: Number(gstAmount),
      grandTotal: Number(grandTotal),
    };

    try {
      setIsSubmitting(true);

      const response = await api.createEnquiry(payload);

      // console.log("Enquiry Created:", response);

      alert("Enquiry created successfully!");

      // navigate("/enquiries");

    } catch (error) {
      console.error("Error creating enquiry:", error);

      alert(
        error?.response?.data?.message ||
        error?.message ||
        "Failed to create enquiry"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============================================
  // EXPORT PDF
  // ============================================

  const handleExportPDF = () => {
    exportQuotationPDF({
      formData,
      products,
      items,
      subtotal,
      gstPercent: GST_PERCENT,
      gstAmount,
      grandTotal,
    });
  };

  // ============================================
  // RESET
  // ============================================

  const handleReset = () => {
    setFormData({
      ...INITIAL_FORM_DATA,
    });

    setProducts([]);
  };

  // ============================================
  // LOAD ITEMS
  // ============================================

  useEffect(() => {
    const loadItems = async () => {
      try {
        const data = await api.getItems();

        setItems(data || []);
      } catch (error) {
        console.error(
          "Failed to load items:",
          error
        );
      }
    };

    loadItems();
  }, []);

  // ============================================
  // UI
  // ============================================

  return (
    <CRow className="justify-content-center mb-3">
      <CCol
        xs={12}
        sm={10}
        md={12}
        lg={12}
        xl={12}
      >
        <CCard className="rounded-0">

          <CCardHeader className="bg-white border-0 py-3">
            <small className="text-medium-emphasis">
              Fill all required fields carefully
            </small>
          </CCardHeader>

          <CCardBody className="p-3 p-md-4">

            <BoqCompanyHeader />

            <CForm onSubmit={handleSubmit}>

              <BoqFormFields
                formData={formData}
                handleChange={handleChange}
              />

              <BoqProductSelection
                products={products}
                setProducts={setProducts}
                items={items}
              />

              <BoqTotals
                subtotal={subtotal}
                gstPercent={GST_PERCENT}
                gstAmount={gstAmount}
                grandTotal={grandTotal}
              />

              <BoqActions
                onReset={handleReset}
                onExportPDF={handleExportPDF}
              />

            </CForm>

          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  );
};

export default BoqForm;