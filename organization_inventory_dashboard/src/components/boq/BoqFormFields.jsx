import React from "react";

import {
  CRow,
  CCol,
  CFormInput,
  CInputGroup,
  CInputGroupText,
} from "@coreui/react";

import BoqSystemDropdown from "./BoqSystemDropdown";
import BoqCustomerDropdown from "./BoqCustomerDropdown";

const BoqInput = ({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  className = "",
}) => {
  return (
    <CInputGroup className={className}>
      <CInputGroupText>
        {label}
      </CInputGroupText>

      <CFormInput
        type={type}
        name={name}
        placeholder={placeholder}
        value={value || ""}
        onChange={onChange}
      />
    </CInputGroup>
  );
};

const BoqFormFields = ({
  formData,
  handleChange,
}) => {
  return (
    <>
      {/* ENQUIRY SR NO + OFFER REF NO */}
      <CRow className="mb-3">
        <CCol xs={12} md={6}>
          <BoqInput
            label="ENQUIRY SR NO."
            name="enquiryNumber"
            placeholder="Enter WEN Number"
            value={formData.enquiryNumber}
            onChange={handleChange}
          />
        </CCol>

        <CCol
          xs={12}
          md={6}
          className="mt-3 mt-md-0"
        >
          <BoqInput
            label="OFFER REF NO"
            name="offerNumber"
            placeholder="Enter WO Number"
            value={formData.offerNumber}
            onChange={handleChange}
          />
        </CCol>
      </CRow>

      {/* REV + DATES */}
      <CRow className="mb-3">
        <CCol xs={12} md={6} lg={2}>
          <BoqInput
            label="REV"
            name="rev"
            placeholder="REV"
            value={formData.rev}
            onChange={handleChange}
          />
        </CCol>

        <CCol
          xs={12}
          md={6}
          lg={4}
          className="mt-3 mt-md-0"
        >
          <BoqInput
            label="ENQUIRY INCOMING DATE"
            name="enquiryIncomingDate"
            type="date"
            value={formData.enquiryIncomingDate}
            onChange={handleChange}
          />
        </CCol>

        <CCol
          xs={12}
          md={6}
          className="mt-3 mt-lg-0"
        >
          <BoqInput
            label="ENQUIRY/ TENDER CLOSE DATE"
            name="enquiryTenderCloseDate"
            type="date"
            value={formData.enquiryTenderCloseDate}
            onChange={handleChange}
          />
        </CCol>
      </CRow>

      {/* CUSTOMER + SYSTEM */}
      {/* <CRow className="mb-3">
        <CCol xs={12} md={6} className="mb-3 mb-md-0">
          <BoqCustomerDropdown
            value={formData.brandName}
            onChange={(value) =>
              handleChange({
                target: {
                  name: "brandName",
                  value,
                },
              })
            }
            onSelect={(customer) => {
              console.log("Selected customer:", customer);
              console.log("Selected customer:", customer._id);

              // You can use the customer object here
              // customer._id
              // customer.customerLegalName
              // customer.customerGST
              // customer.billingCity
              // etc.
            }}
          />
        </CCol>

        <CCol xs={12} md={6}>
          <BoqSystemDropdown
            value={formData.systemRequired}
            onChange={(value) =>
              handleChange({
                target: {
                  name: "systemRequired",
                  value,
                },
              })
            }
          />
        </CCol>
      </CRow> */}

      {/* CUSTOMER + SYSTEM */}
      <CRow className="mb-3">
        <CCol xs={12} md={6} className="mb-3 mb-md-0">
          <BoqCustomerDropdown
            value={formData.brandName}
            onChange={(value) =>
              handleChange({
                target: {
                  name: "brandName",
                  value,
                },
              })
            }
            onSelect={(customer) => {
              // Customer ID
              handleChange({
                target: {
                  name: "customerId",
                  value: customer._id,
                },
              });

              // Customer Name
              handleChange({
                target: {
                  name: "brandName",
                  value: customer.customerLegalName || "",
                },
              });
              
              // Customer Name
              handleChange({
                target: {
                  name: "contactName",
                  value: customer.billingContactName || "",
                },
              });

              // Email
              handleChange({
                target: {
                  name: "email",
                  value: customer.billingEmail || "",
                },
              });

              // Phone
              handleChange({
                target: {
                  name: "phone",
                  value: customer.billingPhoneNumber || "",
                },
              });

              // Address
              handleChange({
                target: {
                  name: "address",
                  value: [
                    customer.billingStreetAddress,
                    customer.billingCity,
                    customer.billingState,
                    customer.billingPinCode,
                    customer.billingCountry,
                  ]
                    .filter(Boolean)
                    .join(", "),
                },
              });

              // GST
              handleChange({
                target: {
                  name: "gstNumber",
                  value:
                    customer.customerGST ||
                    customer.billingGST ||
                    "",
                },
              });
            }}
          />
        </CCol>

        <CCol xs={12} md={6}>
          <BoqSystemDropdown
            value={formData.systemRequired}
            onChange={(value) =>
              handleChange({
                target: {
                  name: "systemRequired",
                  value,
                },
              })
            }
          />
        </CCol>
      </CRow>

      {/* OFFER SENT DATE + PROJECT */}
      <CRow className="mb-3">
        <CCol
          xs={12}
          md={6}
          className="mb-3 mb-md-0"
        >
          <BoqInput
            label="OFFER SENT DATE"
            name="offerSentDate"
            type="date"
            placeholder="Enter Offer Sent Date"
            value={formData.offerSentDate}
            onChange={handleChange}
          />
        </CCol>

        <CCol xs={12} md={6}>
          <BoqInput
            label="PROJECT"
            name="projectName"
            placeholder="Enter Project Name"
            value={formData.projectName}
            onChange={handleChange}
          />
        </CCol>
      </CRow>

      {/* MAKE + CONSULTANT */}
      <CRow className="mb-3">
        <CCol
          xs={12}
          md={6}
          className="mb-3 mb-md-0"
        >
          <BoqInput
            label="MAKE"
            name="make"
            placeholder="Enter Make"
            value={formData.make}
            onChange={handleChange}
          />
        </CCol>

        <CCol xs={12} md={6}>
          <BoqInput
            label="CONSULTANT"
            name="consultant"
            placeholder="Enter Consultant"
            value={formData.consultant}
            onChange={handleChange}
          />
        </CCol>
      </CRow>

      {/* ENQUIRY GENERATED + RESPONSIBLE */}
      <CRow className="mb-3">
        <CCol
          xs={12}
          md={6}
          className="mb-3 mb-md-0"
        >
          <BoqInput
            label="ENQUIRY GENERATED / BROUGHT BY"
            name="enquiryGeneratedBy"
            placeholder="Enter Enquiry Generated / Brought By"
            value={formData.enquiryGeneratedBy}
            onChange={handleChange}
          />
        </CCol>

        <CCol xs={12} md={6}>
          <BoqInput
            label="RESPONSIBLE"
            name="responsible"
            placeholder="Enter Responsible"
            value={formData.responsible}
            onChange={handleChange}
          />
        </CCol>
      </CRow>

      {/* CONTACT + PROBABILITY */}
      <CRow className="mb-3">
        <CCol
          xs={12}
          md={6}
          className="mb-3 mb-md-0"
        >
          <BoqInput
            label="NO. OF TIMES CONTACTED CUSTOMER"
            name="nooftimesContactedCustomer"
            placeholder="Enter No. of Times Contacted Customer"
            value={formData.nooftimesContactedCustomer}
            onChange={handleChange}
          />
        </CCol>

        <CCol xs={12} md={6}>
          <BoqInput
            label="PROBABILITY OF CONVERSION"
            name="probabilityOfConversion"
            placeholder="Enter Probability of Conversion"
            value={formData.probabilityOfConversion}
            onChange={handleChange}
          />
        </CCol>
      </CRow>
    </>
  );
};

export default BoqFormFields;