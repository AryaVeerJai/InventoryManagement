import React from "react";
import {
  CRow,
  CCol,
  CButton,
} from "@coreui/react";

const BoqActions = ({
  onReset,
  onExportPDF,
}) => {
  return (
    <CRow>
      <CCol
        xs={12}
        className="d-grid gap-2 d-md-flex justify-content-md-end"
      >
        <CButton
          color="secondary"
          variant="outline"
          type="button"
          onClick={onReset}
        >
          Reset
        </CButton>

        <CButton
          color="warning"
          type="button"
          onClick={onExportPDF}
        >
          Export PDF
        </CButton>

        <CButton
          type="submit"
          color="primary"
        >
          Submit
        </CButton>
      </CCol>
    </CRow>
  );
};

export default BoqActions;