import React, { useState } from "react";
import {
  CCard,
  CCardBody,
  CFormInput,
  CButton,
} from "@coreui/react";
import { api } from "../../services/api";

const ProduceItem = ({ itemId }) => {
  const [qty, setQty] = useState(1);

  const handleProduce = async () => {
    await api.produceItem({
      itemId,
      quantity: qty,
    });

    alert("Production Done ✅");
  };

  return (
    <CCard>
      <CCardBody>
        <h5>Produce Item</h5>

        <CFormInput
          type="number"
          value={qty}
          onChange={(e) => setQty(Number(e.target.value))}
        />

        <CButton
          color="success"
          className="mt-2"
          onClick={handleProduce}
        >
          Produce
        </CButton>
      </CCardBody>
    </CCard>
  );
};

export default ProduceItem;