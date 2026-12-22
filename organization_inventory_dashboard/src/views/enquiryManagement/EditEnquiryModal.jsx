import React from "react";

import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CForm,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CFormTextarea,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CRow,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
} from "@coreui/react";

import {
  getProductName,
  getProductInventoryNumber,
} from "./enquiryUtils";


// ============================================================
// EDIT ENQUIRY MODAL
// ============================================================

const EditEnquiryModal = ({
  visible,
  onClose,
  onSubmit,

  editForm,
  setEditForm,

  customers = [],
  products = [],
}) => {

  // ==========================================================
  // INPUT CHANGE
  // ==========================================================

  const handleInputChange = (e) => {
    const {
      name,
      value,
    } = e.target;

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };


  // ==========================================================
  // CUSTOMER CHANGE
  // ==========================================================

  const handleCustomerChange = (e) => {
    const customerId =
      e.target.value;

    const selectedCustomer =
      customers.find(
        (customer) =>
          customer._id === customerId
      );

    if (!selectedCustomer) {
      setEditForm((prev) => ({
        ...prev,
        customerId,
      }));

      return;
    }


    // --------------------------------------------------------
    // Build address from customer billing information
    // --------------------------------------------------------

    const address = [
      selectedCustomer.billingStreetAddress,
      selectedCustomer.billingCity,
      selectedCustomer.billingState,
      selectedCustomer.billingPinCode,
      selectedCustomer.billingCountry,
    ]
      .filter(Boolean)
      .join(", ");


    setEditForm((prev) => ({
      ...prev,

      customerId,

      brandName:
        selectedCustomer.customerLegalName ||
        selectedCustomer.brandName ||
        "",

      contactName:
        selectedCustomer.billingContactName ||
        "",

      email:
        selectedCustomer.billingEmail ||
        "",

      phone:
        selectedCustomer.billingPhoneNumber ||
        "",

      address,

      gstNumber:
        selectedCustomer.customerGST ||
        selectedCustomer.billingGST ||
        "",
    }));
  };


  // ==========================================================
  // PRODUCT CHANGE
  // ==========================================================

  const handleProductChange = (
    index,
    field,
    value
  ) => {
    setEditForm((prev) => {
      const updatedProducts = [
        ...prev.products,
      ];

      const currentProduct =
        updatedProducts[index];

      if (!currentProduct) {
        return prev;
      }


      // ------------------------------------------------------
      // PRODUCT ITEM
      // ------------------------------------------------------

      if (field === "item") {
        const selectedProduct =
          products.find(
            (product) =>
              product._id === value
          );

        updatedProducts[index] = {
          ...currentProduct,

          item:
            selectedProduct || value,
        };

        return {
          ...prev,
          products: updatedProducts,
        };
      }


      // ------------------------------------------------------
      // QUANTITY / UNIT PRICE
      // ------------------------------------------------------

      if (
        field === "quantity" ||
        field === "unitPrice"
      ) {
        const numericValue =
          Number(value || 0);

        const quantity =
          field === "quantity"
            ? numericValue
            : Number(
                currentProduct.quantity || 0
              );

        const unitPrice =
          field === "unitPrice"
            ? numericValue
            : Number(
                currentProduct.unitPrice || 0
              );

        updatedProducts[index] = {
          ...currentProduct,

          [field]: numericValue,

          totalPrice:
            quantity * unitPrice,
        };

        return {
          ...prev,
          products: updatedProducts,
        };
      }


      return prev;
    });
  };


  // ==========================================================
  // ADD PRODUCT
  // ==========================================================

  const handleAddProduct = () => {
    setEditForm((prev) => ({
      ...prev,

      products: [
        ...prev.products,

        {
          item: "",
          quantity: 1,
          unitPrice: 0,
          totalPrice: 0,
        },
      ],
    }));
  };


  // ==========================================================
  // REMOVE PRODUCT
  // ==========================================================

  const handleRemoveProduct = (
    index
  ) => {
    setEditForm((prev) => ({
      ...prev,

      products:
        prev.products.filter(
          (_, productIndex) =>
            productIndex !== index
        ),
    }));
  };


  // ==========================================================
  // CHANGE GST
  // ==========================================================

  const handleGSTChange = (e) => {
    const gstPercent =
      Number(e.target.value || 0);

    setEditForm((prev) => ({
      ...prev,
      gstPercent,
    }));
  };


  // ==========================================================
  // PRODUCT ITEM VALUE
  // ==========================================================

  const getProductSelectValue = (
    item
  ) => {
    if (!item) {
      return "";
    }

    if (typeof item === "object") {
      return item?._id || "";
    }

    return item;
  };


  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <CModal
      visible={visible}
      onClose={onClose}
      size="xl"
      backdrop="static"
      scrollable
    >
      <CModalHeader>
        <CModalTitle>
          Edit Enquiry
          {editForm.enquiryNumber
            ? ` - ${editForm.enquiryNumber}`
            : ""}
        </CModalTitle>
      </CModalHeader>


      <CForm onSubmit={onSubmit}>

        <CModalBody>

          {/* ==================================================
              ENQUIRY INFORMATION
          =================================================== */}

          <CCard className="mb-3">

            <CCardHeader>
              <strong>
                Enquiry Information
              </strong>
            </CCardHeader>

            <CCardBody>

              <CRow>

                {/* Enquiry Number */}

                <CCol
                  md={4}
                  className="mb-3"
                >
                  <CFormLabel>
                    Enquiry Number
                  </CFormLabel>

                  <CFormInput
                    name="enquiryNumber"
                    value={
                      editForm.enquiryNumber
                    }
                    onChange={
                      handleInputChange
                    }
                  />
                </CCol>


                {/* Offer Number */}

                <CCol
                  md={4}
                  className="mb-3"
                >
                  <CFormLabel>
                    Offer Number
                  </CFormLabel>

                  <CFormInput
                    name="offerNumber"
                    value={
                      editForm.offerNumber
                    }
                    onChange={
                      handleInputChange
                    }
                  />
                </CCol>


                {/* Revision */}

                <CCol
                  md={4}
                  className="mb-3"
                >
                  <CFormLabel>
                    Revision
                  </CFormLabel>

                  <CFormInput
                    name="rev"
                    value={
                      editForm.rev
                    }
                    onChange={
                      handleInputChange
                    }
                  />
                </CCol>


                {/* Incoming Date */}

                <CCol
                  md={4}
                  className="mb-3"
                >
                  <CFormLabel>
                    Enquiry Incoming Date
                  </CFormLabel>

                  <CFormInput
                    type="date"
                    name="enquiryIncomingDate"
                    value={
                      editForm.enquiryIncomingDate
                    }
                    onChange={
                      handleInputChange
                    }
                  />
                </CCol>


                {/* Tender Close Date */}

                <CCol
                  md={4}
                  className="mb-3"
                >
                  <CFormLabel>
                    Tender Close Date
                  </CFormLabel>

                  <CFormInput
                    type="date"
                    name="enquiryTenderCloseDate"
                    value={
                      editForm.enquiryTenderCloseDate
                    }
                    onChange={
                      handleInputChange
                    }
                  />
                </CCol>


                {/* Offer Sent Date */}

                <CCol
                  md={4}
                  className="mb-3"
                >
                  <CFormLabel>
                    Offer Sent Date
                  </CFormLabel>

                  <CFormInput
                    type="date"
                    name="offerSentDate"
                    value={
                      editForm.offerSentDate
                    }
                    onChange={
                      handleInputChange
                    }
                  />
                </CCol>

              </CRow>

            </CCardBody>

          </CCard>


          {/* ==================================================
              CUSTOMER INFORMATION
          =================================================== */}

          <CCard className="mb-3">

            <CCardHeader>
              <strong>
                Customer Information
              </strong>
            </CCardHeader>

            <CCardBody>

              <CRow>

                {/* Customer */}

                <CCol
                  md={6}
                  className="mb-3"
                >
                  <CFormLabel>
                    Customer
                  </CFormLabel>

                  <CFormSelect
                    value={
                      editForm.customerId || ""
                    }
                    onChange={
                      handleCustomerChange
                    }
                  >
                    <option value="">
                      Select Customer
                    </option>

                    {customers.map(
                      (customer) => (
                        <option
                          key={
                            customer._id
                          }
                          value={
                            customer._id
                          }
                        >
                          {customer.customerLegalName ||
                            customer.brandName ||
                            customer._id}
                        </option>
                      )
                    )}

                  </CFormSelect>

                </CCol>


                {/* Brand Name */}

                <CCol
                  md={6}
                  className="mb-3"
                >
                  <CFormLabel>
                    Brand Name
                  </CFormLabel>

                  <CFormInput
                    name="brandName"
                    value={
                      editForm.brandName
                    }
                    onChange={
                      handleInputChange
                    }
                  />
                </CCol>


                {/* Contact Name */}

                <CCol
                  md={6}
                  className="mb-3"
                >
                  <CFormLabel>
                    Contact Name
                  </CFormLabel>

                  <CFormInput
                    name="contactName"
                    value={
                      editForm.contactName
                    }
                    onChange={
                      handleInputChange
                    }
                  />
                </CCol>


                {/* Email */}

                <CCol
                  md={6}
                  className="mb-3"
                >
                  <CFormLabel>
                    Email
                  </CFormLabel>

                  <CFormInput
                    type="email"
                    name="email"
                    value={
                      editForm.email
                    }
                    onChange={
                      handleInputChange
                    }
                  />
                </CCol>


                {/* Phone */}

                <CCol
                  md={6}
                  className="mb-3"
                >
                  <CFormLabel>
                    Phone
                  </CFormLabel>

                  <CFormInput
                    name="phone"
                    value={
                      editForm.phone
                    }
                    onChange={
                      handleInputChange
                    }
                  />
                </CCol>


                {/* GST */}

                <CCol
                  md={6}
                  className="mb-3"
                >
                  <CFormLabel>
                    GST Number
                  </CFormLabel>

                  <CFormInput
                    name="gstNumber"
                    value={
                      editForm.gstNumber
                    }
                    onChange={
                      handleInputChange
                    }
                  />
                </CCol>


                {/* Address */}

                <CCol
                  xs={12}
                  className="mb-3"
                >
                  <CFormLabel>
                    Address
                  </CFormLabel>

                  <CFormTextarea
                    name="address"
                    rows={2}
                    value={
                      editForm.address
                    }
                    onChange={
                      handleInputChange
                    }
                  />
                </CCol>

              </CRow>

            </CCardBody>

          </CCard>


          {/* ==================================================
              PROJECT INFORMATION
          =================================================== */}

          <CCard className="mb-3">

            <CCardHeader>
              <strong>
                Project & Responsibility
              </strong>
            </CCardHeader>

            <CCardBody>

              <CRow>

                <CCol
                  md={6}
                  className="mb-3"
                >
                  <CFormLabel>
                    System Required
                  </CFormLabel>

                  <CFormInput
                    name="systemRequired"
                    value={
                      editForm.systemRequired
                    }
                    onChange={
                      handleInputChange
                    }
                  />
                </CCol>


                <CCol
                  md={6}
                  className="mb-3"
                >
                  <CFormLabel>
                    Project Name
                  </CFormLabel>

                  <CFormInput
                    name="projectName"
                    value={
                      editForm.projectName
                    }
                    onChange={
                      handleInputChange
                    }
                  />
                </CCol>


                <CCol
                  md={6}
                  className="mb-3"
                >
                  <CFormLabel>
                    Make
                  </CFormLabel>

                  <CFormInput
                    name="make"
                    value={
                      editForm.make
                    }
                    onChange={
                      handleInputChange
                    }
                  />
                </CCol>


                <CCol
                  md={6}
                  className="mb-3"
                >
                  <CFormLabel>
                    Consultant
                  </CFormLabel>

                  <CFormInput
                    name="consultant"
                    value={
                      editForm.consultant
                    }
                    onChange={
                      handleInputChange
                    }
                  />
                </CCol>


                <CCol
                  md={6}
                  className="mb-3"
                >
                  <CFormLabel>
                    Enquiry Generated By
                  </CFormLabel>

                  <CFormInput
                    name="enquiryGeneratedBy"
                    value={
                      editForm.enquiryGeneratedBy
                    }
                    onChange={
                      handleInputChange
                    }
                  />
                </CCol>


                <CCol
                  md={6}
                  className="mb-3"
                >
                  <CFormLabel>
                    Responsible
                  </CFormLabel>

                  <CFormInput
                    name="responsible"
                    value={
                      editForm.responsible
                    }
                    onChange={
                      handleInputChange
                    }
                  />
                </CCol>


                <CCol
                  md={6}
                  className="mb-3"
                >
                  <CFormLabel>
                    No. of Times Contacted
                  </CFormLabel>

                  <CFormInput
                    type="number"
                    min="0"
                    name="nooftimesContactedCustomer"
                    value={
                      editForm.nooftimesContactedCustomer
                    }
                    onChange={
                      handleInputChange
                    }
                  />
                </CCol>


                <CCol
                  md={6}
                  className="mb-3"
                >
                  <CFormLabel>
                    Probability of Conversion
                  </CFormLabel>

                  <CFormSelect
                    name="probabilityOfConversion"
                    value={
                      editForm.probabilityOfConversion
                    }
                    onChange={
                      handleInputChange
                    }
                  >
                    <option value="">
                      Select Probability
                    </option>

                    <option value="Low">
                      Low
                    </option>

                    <option value="Medium">
                      Medium
                    </option>

                    <option value="High">
                      High
                    </option>

                  </CFormSelect>

                </CCol>

              </CRow>

            </CCardBody>

          </CCard>


          {/* ==================================================
              PRODUCTS / BOQ
          =================================================== */}

          <CCard className="mb-3">

            <CCardHeader className="d-flex justify-content-between align-items-center">

              <strong>
                Products / BOQ
              </strong>

              <CButton
                type="button"
                color="primary"
                size="sm"
                onClick={
                  handleAddProduct
                }
              >
                + Add Product
              </CButton>

            </CCardHeader>


            <CCardBody>

              {editForm.products.length === 0 ? (

                <div className="text-center text-muted py-3">
                  No products added.
                </div>

              ) : (

                <CTable
                  bordered
                  responsive
                  hover
                  align="middle"
                >

                  <CTableHead>

                    <CTableRow>

                      <CTableHeaderCell>
                        Product
                      </CTableHeaderCell>

                      <CTableHeaderCell>
                        Inventory No.
                      </CTableHeaderCell>

                      <CTableHeaderCell>
                        Quantity
                      </CTableHeaderCell>

                      <CTableHeaderCell>
                        Unit Price
                      </CTableHeaderCell>

                      <CTableHeaderCell>
                        Total
                      </CTableHeaderCell>

                      <CTableHeaderCell>
                        Action
                      </CTableHeaderCell>

                    </CTableRow>

                  </CTableHead>


                  <CTableBody>

                    {editForm.products.map(
                      (
                        product,
                        index
                      ) => {

                        const item =
                          product?.item;

                        const itemId =
                          getProductSelectValue(
                            item
                          );

                        const populatedItem =
                          typeof item ===
                          "object"
                            ? item
                            : null;

                        return (

                          <CTableRow
                            key={`${itemId || "new"}-${index}`}
                          >

                            {/* PRODUCT */}

                            <CTableDataCell
                              style={{
                                minWidth:
                                  "220px",
                              }}
                            >

                              {populatedItem ? (

                                <div>
                                  <div className="fw-semibold">
                                    {getProductName(
                                      populatedItem
                                    )}
                                  </div>

                                  {populatedItem.description && (
                                    <small className="text-muted">
                                      {populatedItem.description}
                                    </small>
                                  )}
                                </div>

                              ) : (

                                <CFormSelect
                                  value={
                                    itemId
                                  }
                                  onChange={(
                                    e
                                  ) =>
                                    handleProductChange(
                                      index,
                                      "item",
                                      e.target.value
                                    )
                                  }
                                >

                                  <option value="">
                                    Select Product
                                  </option>

                                  {products.map(
                                    (
                                      availableProduct
                                    ) => (

                                      <option
                                        key={
                                          availableProduct._id
                                        }
                                        value={
                                          availableProduct._id
                                        }
                                      >
                                        {
                                          availableProduct.name
                                        }

                                        {availableProduct.invNumber
                                          ? ` (${availableProduct.invNumber})`
                                          : ""}
                                      </option>

                                    )
                                  )}

                                </CFormSelect>

                              )}

                            </CTableDataCell>


                            {/* INVENTORY NUMBER */}

                            <CTableDataCell>
                              {getProductInventoryNumber(
                                populatedItem
                              )}
                            </CTableDataCell>


                            {/* QUANTITY */}

                            <CTableDataCell
                              style={{
                                width:
                                  "120px",
                              }}
                            >

                              <CFormInput
                                type="number"
                                min="0"
                                value={
                                  product.quantity
                                }
                                onChange={(
                                  e
                                ) =>
                                  handleProductChange(
                                    index,
                                    "quantity",
                                    e.target.value
                                  )
                                }
                              />

                            </CTableDataCell>


                            {/* UNIT PRICE */}

                            <CTableDataCell
                              style={{
                                width:
                                  "160px",
                              }}
                            >

                              <CFormInput
                                type="number"
                                min="0"
                                step="0.01"
                                value={
                                  product.unitPrice
                                }
                                onChange={(
                                  e
                                ) =>
                                  handleProductChange(
                                    index,
                                    "unitPrice",
                                    e.target.value
                                  )
                                }
                              />

                            </CTableDataCell>


                            {/* TOTAL */}

                            <CTableDataCell>

                              ₹
                              {Number(
                                product.totalPrice ||
                                  0
                              ).toLocaleString(
                                "en-IN",
                                {
                                  minimumFractionDigits:
                                    2,

                                  maximumFractionDigits:
                                    2,
                                }
                              )}

                            </CTableDataCell>


                            {/* REMOVE */}

                            <CTableDataCell>

                              <CButton
                                type="button"
                                color="danger"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  handleRemoveProduct(
                                    index
                                  )
                                }
                              >
                                Remove
                              </CButton>

                            </CTableDataCell>

                          </CTableRow>

                        );
                      }
                    )}

                  </CTableBody>

                </CTable>

              )}

            </CCardBody>

          </CCard>


          {/* ==================================================
              COMMERCIAL SUMMARY
          =================================================== */}

          <CCard>

            <CCardHeader>
              <strong>
                Commercial Summary
              </strong>
            </CCardHeader>

            <CCardBody>

              <CRow>

                {/* SUBTOTAL */}

                <CCol
                  md={4}
                  className="mb-3"
                >
                  <CFormLabel>
                    Subtotal
                  </CFormLabel>

                  <CFormInput
                    type="number"
                    value={
                      editForm.subtotal
                    }
                    readOnly
                  />
                </CCol>


                {/* GST */}

                <CCol
                  md={4}
                  className="mb-3"
                >
                  <CFormLabel>
                    GST %
                  </CFormLabel>

                  <CFormInput
                    type="number"
                    min="0"
                    step="0.01"
                    value={
                      editForm.gstPercent
                    }
                    onChange={
                      handleGSTChange
                    }
                  />
                </CCol>


                {/* GST AMOUNT */}

                <CCol
                  md={4}
                  className="mb-3"
                >
                  <CFormLabel>
                    GST Amount
                  </CFormLabel>

                  <CFormInput
                    type="number"
                    value={
                      editForm.gstAmount
                    }
                    readOnly
                  />
                </CCol>


                {/* GRAND TOTAL */}

                <CCol xs={12}>

                  <div className="border-top pt-3 mt-2 d-flex justify-content-end">

                    <div>

                      <span className="me-3">
                        <strong>
                          Grand Total:
                        </strong>
                      </span>

                      <strong className="fs-5">
                        ₹
                        {Number(
                          editForm.grandTotal ||
                            0
                        ).toLocaleString(
                          "en-IN",
                          {
                            minimumFractionDigits:
                              2,

                            maximumFractionDigits:
                              2,
                          }
                        )}
                      </strong>

                    </div>

                  </div>

                </CCol>

              </CRow>

            </CCardBody>

          </CCard>

        </CModalBody>


        {/* ====================================================
            FOOTER
        ===================================================== */}

        <CModalFooter>

          <CButton
            type="button"
            color="secondary"
            onClick={onClose}
          >
            Cancel
          </CButton>

          <CButton
            type="submit"
            color="primary"
          >
            Update Enquiry
          </CButton>

        </CModalFooter>

      </CForm>

    </CModal>
  );
};


export default EditEnquiryModal;