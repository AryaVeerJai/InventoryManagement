import React, { useEffect, useState } from "react";
import { api } from "../../services/api";
import {
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CFormInput,
  CButton,
  CFormCheck,
  CPagination,
  CPaginationItem,
  CSpinner,
  CImage,
  CRow,
  CCol,
  CCard,
  CCardBody,
  CBadge, CToaster, CToast, CToastHeader, CToastBody, CContainer,
} from "@coreui/react";
import CIcon from '@coreui/icons-react'
import {
  cilBell,
  cilCalculator,
  cilChartPie,
  cilCursor,
  cilDescription,
  cilDrop,
  cilExternalLink,
  cilNotes,
  cilPencil,
  cilPuzzle,
  cilSpeedometer,
  cilStar,
  cilCloudUpload,
  cilNoteAdd,
  cilUser,
  cilPlus,
  cilLibrary,
  cilList,
  cilUserPlus,
  cilInfo,
  cilTrash,
} from '@coreui/icons'
import { useNavigate } from "react-router-dom";
import { getConfig } from "../../config";

const ItemList = () => {
  const [items, setItems] = useState([]);
  const [fields, setFields] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [filters, setFilters] = useState({});
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibleFields, setVisibleFields] = useState([]);
  const [currentUserRole, setCurrentUserRole] = useState('');
  const [hasEditDeletePermission, setHasEditDeletePermission] = useState(false);

  const [page, setPage] = useState(1);
  const pageSize = 10;

  const navigate = useNavigate();

  // Roles that have permission to Edit and Delete items
  const authorizedRoles = ['managing-director', 'ceo-director', 'org-admin'];

  // Check if current user has edit/delete permission
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const role = user?.role || '';
    setCurrentUserRole(role);
    setHasEditDeletePermission(authorizedRoles.includes(role));
  }, []);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [itemsData, fieldsData, stockData] = await Promise.all([
      api.getItems(),
      api.getFields(),
      api.getStockSummary(),
    ]);

    // Create stock lookup object
    const stockMap = {};
    stockData.forEach((stock) => {
      stockMap[stock.item?._id] = stock.quantity || 0;
    });

    // Add stockQty into each item
    const itemsWithStock = itemsData.map((item) => ({
      ...item,
      stockQty: stockMap[item._id] || 0,
    }));

    setItems(itemsWithStock);
    // console.log(itemsWithStock);
    setFilteredItems(itemsWithStock);
    setFields(fieldsData);

    setLoading(false);
  };

  // 🔎 Filter Logic
  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);

    const filtered = items.filter((item) => {
      return Object.keys(newFilters).every((fKey) => {
        if (!newFilters[fKey]) return true;

        if (fKey === "name") {
          return item.name
            ?.toLowerCase()
            .includes(newFilters[fKey].toLowerCase());
        }
        if (fKey === "vendorName") {
          return item.vendorName
            ?.toLowerCase()
            .includes(newFilters[fKey].toLowerCase());
        }

        return item.attributes?.[fKey]
          ?.toString()
          .toLowerCase()
          .includes(newFilters[fKey].toLowerCase());
      });
    });

    setFilteredItems(filtered);
    setPage(1);
  };

  // ✅ Select row
  const toggleSelect = (id) => {
    if (!hasEditDeletePermission) {
      alert('You do not have permission to select items for deletion');
      return;
    }
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
    );
  };

  // ✅ Select all
  const toggleSelectAll = () => {
    if (!hasEditDeletePermission) {
      alert('You do not have permission to select items for deletion');
      return;
    }
    if (selected.length === filteredItems.length) {
      setSelected([]);
    } else {
      setSelected(filteredItems.map((i) => i._id));
    }
  };

  // 🗑️ Delete
  const deleteItem = async (id) => {
    if (!hasEditDeletePermission) {
      alert('You do not have permission to delete items');
      return;
    }
    await api.deleteItem(id);
    loadData();
  };

  // 🗑️ Bulk delete
  const deleteSelected = async () => {
    if (!hasEditDeletePermission) {
      alert('You do not have permission to delete items');
      return;
    }

    if (!window.confirm("Delete selected items?")) return;

    await Promise.all(selected.map((id) => api.deleteItem(id)));
    setSelected([]);
    loadData();
  };

  // 📄 Pagination
  const paginated = filteredItems.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const getTypeColor = (type) => {
    if (type === "PART") return "secondary";
    if (type === "SUBASSEMBLY") return "warning";
    if (type === "ASSEMBLY") return "success";
    return "primary";
  };

  if (loading) return <CSpinner />;

  return (
    <>
      <CContainer fluid>
        {/* 🔥 Top Actions */}
        <div className="mb-3 d-flex flex-column flex-md-row justify-content-between gap-2">
          <div className="d-flex gap-2 flex-wrap">
            {/* Delete button - only show for authorized users */}
            {hasEditDeletePermission && (
              <CButton
                color="danger"
                disabled={!selected.length}
                onClick={deleteSelected}
              >
                Delete Selected
              </CButton>
            )}

            <CButton color="success" onClick={() => navigate("/add-material")}>
              Manage Material
            </CButton>
            
            <CButton color="success" onClick={() => navigate("/manage-field")}>
              Manage Fields
            </CButton>
            
            <CButton color="success" onClick={() => navigate("/stock-manager")}>
              Manage Stock
            </CButton>
          </div>
          
          {/* User role badge */}
          {currentUserRole && (
            <CBadge color="secondary" className="ms-2 align-self-center">
              {currentUserRole}
            </CBadge>
          )}
        </div>

        {/* Permission info banner */}
        {!hasEditDeletePermission && (
          <div className="mb-3">
            <CBadge color="info" className="w-100 py-2">
              You have limited permissions. You can add and upload items but only Managing Director and CEO Director can edit or delete items.
            </CBadge>
          </div>
        )}

        {/* 🔎 Filters */}
        <CRow className="mb-3 g-2">
          <CCol xs={12} md={4}>
            <CFormInput
              placeholder="Search Name"
              onChange={(e) => handleFilterChange("name", e.target.value)}
            />
          </CCol>
          <CCol xs={12} md={4}>
            <CFormInput
              placeholder="Search Vendor"
              onChange={(e) => handleFilterChange("vendorName", e.target.value)}
            />
          </CCol>

          {fields.map((f) => (
            <CCol xs={6} md={3} lg={2} key={f.fieldName}>
              <CFormInput
                placeholder={f.label}
                onChange={(e) =>
                  handleFilterChange(f.fieldName, e.target.value)
                }
              />
            </CCol>
          ))}
        </CRow>

        <CRow className="mb-3">
          <label className="form-label fw-bold">
            Select Columns to Display
          </label>
          <CCol md={8}>
            <div
              className="d-flex flex-wrap gap-4 p-2"
              style={{
                overflowY: "auto",
                border: "1px solid #ddd",
                borderRadius: "6px",
              }}
            >
              {fields.map((field) => (
                <CFormCheck
                  key={field.fieldName}
                  label={field.label}
                  checked={visibleFields.includes(field.fieldName)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setVisibleFields([
                        ...visibleFields,
                        field.fieldName,
                      ]);
                    } else {
                      setVisibleFields(
                        visibleFields.filter(
                          (f) => f !== field.fieldName
                        )
                      );
                    }
                  }}
                />
              ))}
            </div>
          </CCol>
          <CCol md={4}>
            <div className="d-flex gap-2 flex-wrap">
              <CButton
                style={{ minWidth: '150px', height: '42px' }}
                size="sm"
                color="secondary"
                className="ms-2"
                onClick={() =>
                  setVisibleFields(fields.map((f) => f.fieldName))
                }
              >
                Show All Columns
              </CButton>
              <CButton
                size="sm"
                color="light"
                className="ms-2"
                onClick={() => setVisibleFields([])}
              >
                Hide All Dynamic Columns
              </CButton>
            </div>
          </CCol>
        </CRow>

        {/* 📋 TABLE (Desktop + Tablet) */}
        <div className="d-none d-md-block">
          <div style={{ overflowX: "auto" }}>
            <CTable bordered hover responsive>
              <CTableHead>
                <CTableRow>
                  {hasEditDeletePermission && (
                  <CTableHeaderCell>Actions</CTableHeaderCell>
                  )}
                  {hasEditDeletePermission && (
                    <CTableHeaderCell>
                      <CFormCheck
                        checked={selected.length === filteredItems.length}
                        onChange={toggleSelectAll}
                      />
                    </CTableHeaderCell>
                  )}

                  <CTableHeaderCell>UIN</CTableHeaderCell>
                  <CTableHeaderCell style={{ width: "160px" }}>Name</CTableHeaderCell>
                  <CTableHeaderCell style={{ width: "50px" }}>Image</CTableHeaderCell>
                  <CTableHeaderCell>Type</CTableHeaderCell>
                  <CTableHeaderCell>Description</CTableHeaderCell>
                  <CTableHeaderCell>Vendor</CTableHeaderCell>
                  {hasEditDeletePermission && (
                  <CTableHeaderCell>Currency</CTableHeaderCell>)}
                  {hasEditDeletePermission && (
                  <CTableHeaderCell>Cost1</CTableHeaderCell>)}
                  {hasEditDeletePermission && (
                  <CTableHeaderCell>Value</CTableHeaderCell>)}
                  {/* {hasEditDeletePermission && (
                  <CTableHeaderCell>Cost10</CTableHeaderCell>)}
                  {hasEditDeletePermission && (
                  <CTableHeaderCell>Cost100</CTableHeaderCell>)}
                  {hasEditDeletePermission && (
                  <CTableHeaderCell>Cost1000</CTableHeaderCell>)} */}
                  <CTableHeaderCell>UOM</CTableHeaderCell>
                  <CTableHeaderCell>Stock</CTableHeaderCell>

                  {fields
                    .filter((f) => visibleFields.includes(f.fieldName))
                    .map((f) => (
                      <CTableHeaderCell key={f.fieldName}>
                        {f.label}
                      </CTableHeaderCell>
                    ))}
                </CTableRow>
              </CTableHead>

              <CTableBody>
                {paginated.map((item) => (
                  <CTableRow key={item._id} style={{ verticalAlign: "middle" }}>
                    {hasEditDeletePermission && (
                      <CTableDataCell>
                        <div className="d-flex gap-1 flex-wrap">

                          <>
                            <CButton
                              style={{ width: '65px' }}
                              className="d-flex align-items-center justify-content-center gap-1"
                              size="sm"
                              color="info"
                              onClick={() => navigate(`/item-view/${item._id}`)}
                            >
                              <CIcon icon={cilInfo} customClassName="nav-icon" />
                              View
                            </CButton>
                            <CButton
                              style={{ width: '60px', display: 'flex', flexDirection: 'row' }}
                              className="d-flex align-items-center justify-content-center gap-1"
                              size="sm"
                              color="warning"
                              onClick={() => navigate(`/item-edit/${item._id}`)}
                            >
                              <CIcon icon={cilPencil} customClassName="nav-icon" />
                              Edit
                            </CButton>

                            <CButton
                              style={{ width: '75px' }}
                              className="d-flex align-items-center justify-content-center gap-1"
                              size="sm"
                              color="danger"
                              onClick={() => deleteItem(item._id)}
                            >
                              <CIcon icon={cilTrash} customClassName="nav-icon" />
                              Delete
                            </CButton>
                          </>
                        </div>
                      </CTableDataCell>
                    )}
                    
                    {hasEditDeletePermission && (
                      <CTableDataCell>
                        <CFormCheck
                          checked={selected.includes(item._id)}
                          onChange={() => toggleSelect(item._id)}
                        />
                      </CTableDataCell>
                    )}

                    <CTableDataCell>
                      {/* WIN-{item.uin} */}
                      {item.uin}
                    </CTableDataCell>

                    <CTableDataCell>{item.name}</CTableDataCell>
                    <CTableDataCell>
                      <CImage
                        src={`${getConfig().API_URL}${item.image}`}
                        // alt={item.name}
                        style={{
                          width: "50px",
                          height: "50px",
                          objectFit: "cover",
                          borderRadius: "6px",
                        }}
                      />
                    </CTableDataCell>

                    <CTableDataCell>
                      <CBadge color={getTypeColor(item.type)}>
                        {item.type}
                      </CBadge>
                    </CTableDataCell>
                    <CTableDataCell>
                      <strong>{item.description}</strong>
                    </CTableDataCell>
                    <CTableDataCell>
                      <strong>{item.vendorName}</strong>
                    </CTableDataCell>
                    {hasEditDeletePermission && (
                        <CTableDataCell>
                          <strong>{item.currency}</strong>
                        </CTableDataCell>
                    )}
                    {hasEditDeletePermission && (
                      <CTableDataCell>
                        <strong>{item.costAt1}</strong>
                      </CTableDataCell>
                    )}
                    {hasEditDeletePermission && (
                      <CTableDataCell>
                        <strong>{item.value}</strong>
                      </CTableDataCell>
                    )}
                    {/* {hasEditDeletePermission && (
                      <CTableDataCell>
                        <strong>{item.costAt10}</strong>
                      </CTableDataCell>
                    )}
                    {hasEditDeletePermission && (
                      <CTableDataCell>
                        <strong>{item.costAt100}</strong>
                      </CTableDataCell>
                    )}
                    {hasEditDeletePermission && (
                      <CTableDataCell>
                        <strong>{item.costAt1000}</strong>
                      </CTableDataCell>
                    )} */}
                    <CTableDataCell>
                      <strong>{item.uom}</strong>
                    </CTableDataCell>
                    <CTableDataCell>
                      <strong>{item.stockQty}</strong>
                    </CTableDataCell>

                    {fields
                      .filter((f) => visibleFields.includes(f.fieldName))
                      .map((f) => (
                        <CTableDataCell key={f.fieldName}>
                          {item.attributes?.[f.fieldName] ?? "-"}
                        </CTableDataCell>
                      ))}


                  </CTableRow>
                ))}
              </CTableBody>
            </CTable>
          </div>
        </div>

        {/* 📱 MOBILE VIEW (Card Layout) */}
        <div className="d-md-none">
          {paginated.map((item) => (
            <CCard key={item._id} className="mb-3 shadow-sm">
              <CCardBody>
                {/* Top Row */}
                <div className="d-flex justify-content-between align-items-center mb-2">
                  {hasEditDeletePermission && (
                    <CFormCheck
                      checked={selected.includes(item._id)}
                      onChange={() => toggleSelect(item._id)}
                    />
                  )}
                  <strong>{item.name}</strong>
                </div>

                {/* Image */}
                <div className="text-center mb-2">
                  <CImage
                    src={`${getConfig().API_URL}${item.image}`}
                    alt={item.name}
                    style={{
                      width: "80px",
                      height: "80px",
                      objectFit: "cover",
                      borderRadius: "8px",
                    }}
                  />
                </div>

                {/* Attributes */}
                <div className="small">
                  {fields
                    .filter((f) => visibleFields.includes(f.fieldName))
                    .map((f) => (
                      <div key={f.fieldName} className="d-flex justify-content-between">
                        <span className="text-muted">{f.label}</span>
                        <span>{item.attributes?.[f.fieldName] ?? "-"}</span>
                      </div>
                    ))}
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-muted">Stock Qty</span>
                  <span>
                    <strong>{item.stockQty}</strong>
                  </span>
                </div>

                {/* Actions */}
                <div className="d-flex justify-content-between mt-3">
                  <CButton
                    size="sm"
                    color="info"
                    onClick={() => navigate(`/item-view/${item._id}`)}
                  >
                    View
                  </CButton>

                  {hasEditDeletePermission && (
                    <>
                      <CButton
                        size="sm"
                        color="warning"
                        onClick={() => navigate(`/item-edit/${item._id}`)}
                      >
                        Edit
                      </CButton>

                      <CButton
                        size="sm"
                        color="danger"
                        onClick={() => deleteItem(item._id)}
                      >
                        Delete
                      </CButton>
                    </>
                  )}
                </div>
              </CCardBody>
            </CCard>
          ))}
        </div>

        {/* 📄 Pagination */}
        <CPagination align="center" className="mt-3 flex-wrap">
          <CPaginationItem
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Prev
          </CPaginationItem>

          <CPaginationItem active>{page}</CPaginationItem>

          <CPaginationItem
            disabled={page * pageSize >= filteredItems.length}
            onClick={() => setPage(page + 1)}
          >
            Next
          </CPaginationItem>
        </CPagination>
      </CContainer>
    </>
  );
};

export default ItemList;