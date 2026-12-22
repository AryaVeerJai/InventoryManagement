import React, { useEffect, useState } from "react";
import {
  CCard,
  CCardBody,
  CFormSelect,
  CButton,
  CRow,
  CCol,
  CBadge,
} from "@coreui/react";
import { api } from "../../services/api";
import BOMBuilder from "./BOMBuilder";
import BOMTree from "./BOMTree";

const BOMManage = () => {
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState("");
  const [bom, setBom] = useState(null);
  const [tree, setTree] = useState(null);

  useEffect(() => {
    api.getItems().then(setItems);
  }, []);

  const loadBOM = async (itemId) => {
    setSelectedItem(itemId);

    try {
      //   console.log("BOM Data:", itemId);
      const bomData = await api.getBOMByItem(itemId);
      //   console.log("BOM Data:", bomData);
      setBom(bomData);

      const treeData = await api.getBOMTree(itemId);
      setTree(treeData);
    } catch {
      setBom(null);
      setTree(null);
    }
  };

  return (
    <div className="">
      <BOMBuilder
        parentItem={selectedItem}
        existingComponents={bom?.components || []}
        onSaved={() => loadBOM(selectedItem)}
      />
    </div>
  );
};

export default BOMManage;