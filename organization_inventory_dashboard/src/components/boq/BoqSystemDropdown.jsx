import React, { useMemo, useState } from "react";
import {
  CFormInput,
  CInputGroup,
  CInputGroupText,
} from "@coreui/react";

import { SYSTEM_REQUIRED_OPTIONS } from "./boqConstants";

const BoqSystemDropdown = ({
  value,
  onChange,
}) => {
  const [showOptions, setShowOptions] = useState(false);

  const filteredOptions = useMemo(() => {
    return SYSTEM_REQUIRED_OPTIONS.filter((option) =>
      option
        .toLowerCase()
        .includes((value || "").toLowerCase())
    );
  }, [value]);

  const handleSelect = (option) => {
    onChange(option);
    setShowOptions(false);
  };

  return (
    <CInputGroup style={{ position: "relative" }}>
      <CInputGroupText>
        SYSTEM REQUIRED
      </CInputGroupText>

      <CFormInput
        type="text"
        name="systemRequired"
        placeholder="Enter System Required"
        value={value || ""}
        autoComplete="off"
        onFocus={() => setShowOptions(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setShowOptions(true);
        }}
        onBlur={() => {
          setTimeout(() => {
            setShowOptions(false);
          }, 200);
        }}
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
            maxHeight: "200px",
            overflowY: "auto",
          }}
        >
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option) => (
              <div
                key={option}
                onMouseDown={() => handleSelect(option)}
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
                {option}
              </div>
            ))
          ) : (
            <div
              style={{
                padding: "10px 12px",
                color: "#6c757d",
                fontSize: "14px",
              }}
            >
              No matching option — manual entry allowed
            </div>
          )}
        </div>
      )}
    </CInputGroup>
  );
};

export default BoqSystemDropdown;