import React, { useEffect, useState } from "react";
import {
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CButton,
  CFormCheck,
  CSpinner,
  CPagination,
  CPaginationItem,
} from "@coreui/react";
import { api } from "../services/api";
import { useNavigate } from "react-router-dom";

const ItemTable = () => {
  const [items, setItems] = useState([]);
  const [fields, setFields] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(1);
  const pageSize = 5;

  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [itemsData, fieldsData] = await Promise.all([
      api.getItems(),
      api.getFields(),
    ]);
    setItems(itemsData);
    setFields(fieldsData);
    setLoading(false);
  };

  // Select single
  const toggleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
    );
  };

  // Select all
  const toggleSelectAll = () => {
    if (selected.length === items.length) {
      setSelected([]);
    } else {
      setSelected(items.map((i) => i._id));
    }
  };

  // Delete selected
  const deleteSelected = async () => {
    if (!window.confirm("Delete selected items?")) return;

    await Promise.all(selected.map((id) => api.deleteItem(id)));

    setSelected([]);
    loadData();
  };

  // Pagination
  const paginated = items.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  if (loading) return <CSpinner />;

  return (
    <>
      {/* Actions */}
      <div className="mb-3 d-flex gap-2">
        <CButton color="danger" disabled={!selected.length} onClick={deleteSelected}>
          Delete Selected
        </CButton>

        <CButton color="success" onClick={() => navigate("/create")}>
          Add Item
        </CButton>
      </div>

      {/* Table */}
      <CTable bordered hover responsive>
        <CTableHead>
          <CTableRow>
            <CTableHeaderCell>
              <CFormCheck
                checked={selected.length === items.length}
                onChange={toggleSelectAll}
              />
            </CTableHeaderCell>

            <CTableHeaderCell>Name</CTableHeaderCell>
            <CTableHeaderCell>Type</CTableHeaderCell>

            {fields.map((f) => (
              <CTableHeaderCell key={f.fieldName}>
                {f.label}
              </CTableHeaderCell>
            ))}

            <CTableHeaderCell>Actions</CTableHeaderCell>
          </CTableRow>
        </CTableHead>

        <CTableBody>
          {paginated.map((item) => (
            <CTableRow key={item._id}>
              <CTableDataCell>
                <CFormCheck
                  checked={selected.includes(item._id)}
                  onChange={() => toggleSelect(item._id)}
                />
              </CTableDataCell>

              <CTableDataCell>{item.name}</CTableDataCell>
              <CTableDataCell>{item.type}</CTableDataCell>

              {fields.map((f) => (
                <CTableDataCell key={f.fieldName}>
                  {item.attributes?.[f.fieldName] ?? "-"}
                </CTableDataCell>
              ))}

              <CTableDataCell>
                <div className="d-flex gap-2">
                  <CButton
                    size="sm"
                    color="info"
                    onClick={() => navigate(`/view/${item._id}`)}
                  >
                    View
                  </CButton>

                  <CButton
                    size="sm"
                    color="warning"
                    onClick={() => navigate(`/edit/${item._id}`)}
                  >
                    Edit
                  </CButton>

                  <CButton
                    size="sm"
                    color="danger"
                    onClick={async () => {
                      await api.deleteItem(item._id);
                      loadData();
                    }}
                  >
                    Delete
                  </CButton>
                </div>
              </CTableDataCell>
            </CTableRow>
          ))}
        </CTableBody>
      </CTable>

      {/* Pagination */}
      <CPagination align="center" className="mt-3">
        <CPaginationItem
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
        >
          Prev
        </CPaginationItem>

        <CPaginationItem active>{page}</CPaginationItem>

        <CPaginationItem
          disabled={page * pageSize >= items.length}
          onClick={() => setPage(page + 1)}
        >
          Next
        </CPaginationItem>
      </CPagination>
    </>
  );
};

export default ItemTable;