import React from "react";
import {
  CCard,
  CCardBody,
} from "@coreui/react";

const BoqTotals = ({
  subtotal,
  gstPercent,
  gstAmount,
  grandTotal,
}) => {
  return (
    <CCard className="my-4">
      <CCardBody>
        <div className="d-flex justify-content-between mb-2">
          <strong>Subtotal</strong>

          <span>
            ₹ {subtotal.toFixed(2)}
          </span>
        </div>

        <div className="d-flex justify-content-between mb-2">
          <strong>
            GST ({gstPercent}%)
          </strong>

          <span>
            ₹ {gstAmount.toFixed(2)}
          </span>
        </div>

        <hr />

        <div className="d-flex justify-content-between">
          <strong>
            Grand Total
          </strong>

          <strong>
            ₹ {grandTotal.toFixed(2)}
          </strong>
        </div>
      </CCardBody>
    </CCard>
  );
};

export default BoqTotals;