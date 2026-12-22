import React from "react";
import { CRow, CCol, CImage } from "@coreui/react";

import Logo from "../../assets/images/wattn.png";

const BoqCompanyHeader = () => {
  return (
    <CRow className="mb-4 justify-content-between">
      <CCol xs={12} md={2}>
        <CImage
          className="w-100"
          src={Logo}
          alt="WATTN Engineering"
        />
      </CCol>

      <CCol className="text-end">
        <p className="mb-0">
          Regd. Office : #21 FTI Colony,
          12th Main, 4th Block,
          Nandini Layout, Bangalore 560096
        </p>

        <p className="mb-0">
          Landline : +91 80 23197265,
          Email : Janardhana@wattnengineering.com
        </p>

        <p className="mb-0">
          GST NO : 29AAFCH0034F1ZY
        </p>

        <p className="mb-0">
          CIN : U31904KA2019PTC126844
        </p>
      </CCol>
    </CRow>
  );
};

export default BoqCompanyHeader;