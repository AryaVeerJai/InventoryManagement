import React, { useEffect, useState } from 'react'
import classNames from 'classnames'

import {
  CAvatar,
  CButton,
  CButtonGroup,
  CCard,
  CCardBody,
  CCardFooter,
  CCardHeader,
  CCol,
  CProgress,
  CRow,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilPeople,
} from '@coreui/icons'

import PlaceholderImage from '../../assets/images/placeholder.jpg'

const Dashboard = () => {
  // State to store the fetched data
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1); // Track total pages (from backend)
    const itemsPerPage = 7; // Matches the backend `limit`
  
      // Fetch data from the backend
      useEffect(() => {
        const fetchData = async () => {
          setLoading(true);
          try {
            const response = await fetch(`http://localhost:4000/api/v1/materials?limit=${itemsPerPage}&page=${currentPage}`);
            if (!response.ok) {
              throw new Error('Network response was not ok');
            }
            const result = await response.json();
    
            // Assume backend response includes `materials` and `totalItems`
            setData(result.material || []);
            setTotalPages(Math.ceil(result.materialCount / itemsPerPage));
            setLoading(false);
          } catch (err) {
            setError(err.message);
            setLoading(false);
          }
        };
    
        fetchData();
      }, [currentPage]); // Refetch data when `currentPage` changes


  console.log(data)

    // Handle page change
    const handlePageChange = (page) => {
      if (page > 0 && page <= totalPages) {
        setCurrentPage(page);
      }
    };


      // Generate pagination buttons
  const renderPagination = () => {
    const paginationButtons = [];

    if (totalPages <= 3) {
      // Show all pages if totalPages <= 3
      for (let i = 1; i <= totalPages; i++) {
        paginationButtons.push(
          <CButton
            key={i}
            color={i === currentPage ? 'primary' : 'secondary'}
            className="mx-1"
            onClick={() => handlePageChange(i)}
          >
            {i}
          </CButton>
        );
      }
    } else {
      if (currentPage > 2) {
        paginationButtons.push(
          <CButton
            key={1}
            color="secondary"
            className="mx-1"
            onClick={() => handlePageChange(1)}
          >
            1
          </CButton>
        );
        if (currentPage > 3) {
          paginationButtons.push(<span key="left-dots" className="mx-2">...</span>);
        }
      }

      // Add the middle buttons
      const startPage = Math.max(1, currentPage - 1);
      const endPage = Math.min(totalPages, currentPage + 1);

      for (let i = startPage; i <= endPage; i++) {
        paginationButtons.push(
          <CButton
            key={i}
            color={i === currentPage ? 'primary' : 'secondary'}
            className="mx-1"
            onClick={() => handlePageChange(i)}
          >
            {i}
          </CButton>
        );
      }

      if (currentPage < totalPages - 1) {
        if (currentPage < totalPages - 2) {
          paginationButtons.push(<span key="right-dots" className="mx-2">...</span>);
        }
        paginationButtons.push(
          <CButton
            key={totalPages}
            color="secondary"
            className="mx-1"
            onClick={() => handlePageChange(totalPages)}
          >
            {totalPages}
          </CButton>
        );
      }
    }

    return paginationButtons;
  };
  
    // Show loading indicator, error message, or data
  if (loading) return <p>Loading...</p>;
    
  if (error) return <p>Error: {error}</p>;

  return (
    <>
      <CRow>
        <CCol xs>
          <CCard className="mb-4">
            <CCardHeader>Materials List</CCardHeader>
            <CCardBody>

              <br />

              <CTable align="middle" className="mb-0 border" hover responsive>
                <CTableHead className="text-nowrap">
                  <CTableRow>
                    <CTableHeaderCell className="bg-body-tertiary text-center">
                      <CIcon icon={cilPeople} />
                    </CTableHeaderCell>
                    <CTableHeaderCell className="bg-body-tertiary">Name</CTableHeaderCell>
                    <CTableHeaderCell className="bg-body-tertiary">
                    Part Number
                    </CTableHeaderCell>
                    <CTableHeaderCell className="bg-body-tertiary">
                    Value
                    </CTableHeaderCell>
                    <CTableHeaderCell className="bg-body-tertiary">Generic Accepted</CTableHeaderCell>
                    <CTableHeaderCell className="bg-body-tertiary">
                      Generic Part Number
                    </CTableHeaderCell>
                    <CTableHeaderCell className="bg-body-tertiary">Distributor</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {data.map((item, index) => (
                    <CTableRow v-for="item in tableItems" key={index}>
                      <CTableDataCell className="text-center">
                        {/* <CAvatar size="md" src={item.win} status={item.win} /> */}
                        <div className="small text-body-secondary text-nowrap">
                          {/* {item.win} */}
                          <img width={"50px"} src={PlaceholderImage}></img>
                        </div>
                      </CTableDataCell>
                      <CTableDataCell>
                        <div className="text-nowrap">
                          {item.part_name}
                        </div>
                      </CTableDataCell>
                      <CTableDataCell>
                        <div>{item.part_number}</div>
                      </CTableDataCell>
                      <CTableDataCell className="">
                        {/* <CIcon size="xl" icon={item.value} title={item.package_case} /> */}
                        <div className="small text-body-secondary text-nowrap">
                          {item.value}
                        </div>
                      </CTableDataCell>
                      <CTableDataCell>
                        <div className="d-flex justify-content-between text-nowrap">
                          <div className="fw-semibold">{item.generic_accepted}</div>
                        </div>
                        {/* <CProgress thin color={item.usage.color} value={item.usage.value} /> */}
                      </CTableDataCell>
                      <CTableDataCell className="">
                        {/* <CIcon size="xl" icon={item.distributor_part_sku} /> */}
                        <small className="text-body-secondary">{item.generic_manufacturing_part_number}</small>
                      </CTableDataCell>
                      <CTableDataCell>
                        {/* <div className="small text-body-secondary text-nowrap">Last login</div> */}
                        <div className="fw-semibold text-nowrap">{item.distributor}</div>
                      </CTableDataCell>
                    </CTableRow>
                  ))}
                </CTableBody>
              </CTable>
            </CCardBody>
            <CCardFooter>
              <div className="d-flex justify-content-end">
                {renderPagination()}
              </div>
            </CCardFooter>
          </CCard>
        </CCol>
      </CRow>
    </>
  )
}

export default Dashboard
