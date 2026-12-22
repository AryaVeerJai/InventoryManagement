import React, { useEffect, useState } from "react";
import {
  CContainer,
  CRow,
  CCol,
  CCard,
  CCardBody,
  CCardHeader,
  CButton,
  CSpinner,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CBadge,
} from "@coreui/react";

import CIcon from "@coreui/icons-react";
import {
  cilLayers,
  cilSettings,
  cilFactory,
  cilPlus,
} from "@coreui/icons";

import { useNavigate } from "react-router-dom";
import { api } from "../../services/api";

const Dashboard = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);

  const [stats, setStats] = useState({
    total: 0,
    parts: 0,
    subassemblies: 0,
    assemblies: 0,
  });

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);

      const data = await api.getItems();
      setItems(data);

      const parts = data.filter((i) => i.type === "PART").length;
      const sub = data.filter((i) => i.type === "SUBASSEMBLY").length;
      const assy = data.filter((i) => i.type === "ASSEMBLY").length;

      setStats({
        total: data.length,
        parts,
        subassemblies: sub,
        assemblies: assy,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <CSpinner />;

  return (
    <CContainer fluid>
      {/* ===== SUMMARY CARDS ===== */}
      <CRow className="mb-4">
        <DashboardCard title="Total Items" value={stats.total} icon={cilLayers} color="primary" />
        <DashboardCard title="Parts" value={stats.parts} icon={cilSettings} color="info" />
        <DashboardCard title="Subassemblies" value={stats.subassemblies} icon={cilFactory} color="warning" />
        <DashboardCard title="Assemblies" value={stats.assemblies} icon={cilFactory} color="success" />
      </CRow>

      {/* ===== QUICK ACTIONS ===== */}
      <CRow className="mb-4">
        <CCol md={12}>
          <CCard className="shadow-sm">
            <CCardHeader><strong>Quick Actions</strong></CCardHeader>
            <CCardBody className="d-flex gap-3 flex-wrap">
              <CButton color="primary" onClick={() => navigate("/add-material")}>
                <CIcon icon={cilPlus} className="me-1" />
                Add Item
              </CButton>

              <CButton color="success" onClick={() => navigate("/create-field")}>
                Create Field
              </CButton>

              <CButton color="warning" onClick={() => navigate("/bom-manage")}>
                Manage BOM
              </CButton>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      {/* ===== RECENT ITEMS ===== */}
      <CRow>
        <CCol md={12}>
          <CCard className="shadow-sm">
            <CCardHeader><strong>Recent Items</strong></CCardHeader>

            <CCardBody>
              <CTable hover responsive>
                <CTableHead>
                  <CTableRow>
                    <CTableHeaderCell>Name</CTableHeaderCell>
                    <CTableHeaderCell>Type</CTableHeaderCell>
                    <CTableHeaderCell>Created</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>

                <CTableBody>
                  {items.slice(0, 5).map((item) => (
                    <CTableRow key={item._id}>
                      <CTableDataCell>{item.name}</CTableDataCell>

                      <CTableDataCell>
                        <TypeBadge type={item.type} />
                      </CTableDataCell>

                      <CTableDataCell>
                        {new Date(item.createdAt).toLocaleDateString()}
                      </CTableDataCell>
                    </CTableRow>
                  ))}
                </CTableBody>
              </CTable>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </CContainer>
  );
};

/* ================= COMPONENTS ================= */

const DashboardCard = ({ title, value, icon, color }) => (
  <CCol md={3}>
    <CCard className="shadow-sm">
      <CCardBody className="d-flex justify-content-between align-items-center">
        <div>
          <div className="text-medium-emphasis">{title}</div>
          <h3>{value}</h3>
        </div>
        <CIcon icon={icon} size="xl" className={`text-${color}`} />
      </CCardBody>
    </CCard>
  </CCol>
);

const TypeBadge = ({ type }) => {
  const map = {
    PART: "info",
    SUBASSEMBLY: "warning",
    ASSEMBLY: "success",
  };

  return <CBadge color={map[type]}>{type}</CBadge>;
};

export default Dashboard;