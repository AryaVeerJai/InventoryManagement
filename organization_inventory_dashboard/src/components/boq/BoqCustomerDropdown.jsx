import React, { useEffect, useMemo, useState } from "react";
import {
  CFormInput,
  CInputGroup,
  CInputGroupText,
} from "@coreui/react";

import { api } from "../../services/api";

const BoqCustomerDropdown = ({
  value,
  onChange,
  onSelect,
}) => {
  const [customers, setCustomers] = useState([]);
  const [showOptions, setShowOptions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isSelected, setIsSelected] = useState(false);

  useEffect(() => {
    const loadCustomers = async () => {
      try {
        setLoading(true);

        const response = await api.getCustomers();

        setCustomers(response?.data || []);
      } catch (error) {
        console.error("Failed to load customers:", error);
        setCustomers([]);
      } finally {
        setLoading(false);
      }
    };

    loadCustomers();
  }, []);

  const filteredCustomers = useMemo(() => {
    const search = (value || "").trim().toLowerCase();

    if (!search) {
      return customers;
    }

    return customers.filter((customer) => {
      const legalName =
        customer.customerLegalName?.toLowerCase() || "";

      const ucn =
        customer.formattedUCN?.toLowerCase() || "";

      const gst =
        customer.customerGST?.toLowerCase() || "";

      return (
        legalName.includes(search) ||
        ucn.includes(search) ||
        gst.includes(search)
      );
    });
  }, [customers, value]);

  const handleInputChange = (e) => {
    const newValue = e.target.value;

    // User is searching/filtering
    onChange(newValue);

    // Since user changed the text,
    // the previous selection is no longer valid
    setIsSelected(false);

    setShowOptions(true);
  };

  const handleSelect = (customer) => {
    const customerName = customer.customerLegalName;

    // Set selected customer name in input
    onChange(customerName);

    // Mark as valid selection
    setIsSelected(true);

    // Return complete customer object to parent
    if (onSelect) {
      onSelect(customer);
    }

    setShowOptions(false);
  };

  const handleBlur = () => {
    // Delay so click on option can execute first
    setTimeout(() => {
      setShowOptions(false);
    }, 200);
  };

  return (
    <CInputGroup style={{ position: "relative" }}>
      <CInputGroupText>
        CUSTOMER NAME
      </CInputGroupText>

      <CFormInput
        type="text"
        name="brandName"
        placeholder="Search Customer"
        value={value || ""}
        autoComplete="off"
        onFocus={() => setShowOptions(true)}
        onChange={handleInputChange}
        onBlur={handleBlur}
      />

      {showOptions && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            zIndex: 1000,
            backgroundColor: "#fff",
            border: "1px solid #ced4da",
            borderRadius: "0 0 4px 4px",
            maxHeight: "250px",
            overflowY: "auto",
            boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
          }}
        >
          {loading ? (
            <div
              style={{
                padding: "10px 12px",
                color: "#6c757d",
              }}
            >
              Loading customers...
            </div>
          ) : filteredCustomers.length > 0 ? (
            filteredCustomers.map((customer) => (
              <div
                key={customer._id}
                onMouseDown={() => handleSelect(customer)}
                style={{
                  padding: "10px 12px",
                  cursor: "pointer",
                  borderBottom: "1px solid #eee",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#f5f5f5";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#fff";
                }}
              >
                <div>
                  <strong>
                    {customer.customerLegalName}
                  </strong>
                </div>

                <small style={{ color: "#6c757d" }}>
                  {customer.ucn}

                  {customer.customerGST &&
                    ` • ${customer.customerGST}`}
                </small>
              </div>
            ))
          ) : (
            <div
              style={{
                padding: "10px 12px",
                color: "#dc3545",
                fontSize: "14px",
              }}
            >
              No matching customer found
            </div>
          )}
        </div>
      )}

      {/* Optional validation message */}
      {value && !isSelected && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            marginTop: "260px",
            fontSize: "12px",
            color: "#dc3545",
          }}
        >
          Please select a customer from the list.
        </div>
      )}
    </CInputGroup>
  );
};

export default BoqCustomerDropdown;