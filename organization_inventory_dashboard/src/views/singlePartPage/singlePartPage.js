import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CCard, CCardBody, CCardHeader, CSpinner, CRow, CCol } from '@coreui/react';
import PlaceholderImage from '../../assets/images/placeholder.jpg'; // Replace with actual placeholder


const SinglePartPage = () => {
  const { partId } = useParams(); // Extract partId from route params
  const [partData, setPartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPartData = async () => {
      setLoading(true);
      try {
        const response = await fetch(`http://143.244.137.105:4000/api/v1/material/${partId}`);
        if (!response.ok) {
          throw new Error('Failed to fetch part data');
        }
        const data = await response.json();
        setPartData(data.material);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchPartData();
  }, [partId]);

  // console.log(partData)

  if (loading) return <CSpinner color="primary" />;
  if (error) return <p>Error: {error}</p>;

  return (
    <CRow className="d-flex justify-content-center">
      <CCol >
        <CCard className="shadow-lg border-0">
          <CCardHeader className="bg-primary text-white text-center">
            <h3>Part Details</h3>
          </CCardHeader>
          <CCardBody className="p-4">
            <CRow className="align-items-center">
              {/* Left: Part Image */}
              <CCol md={4} className="d-flex justify-content-center">
                <div className="text-center">
                  <img
                    // src={partData.image || PlaceholderImage} // Use placeholder if no image
                    src={PlaceholderImage} // Use placeholder if no image
                    alt={partData.part_name}
                    className="img-fluid rounded shadow"
                    style={{ maxWidth: '250px' }}
                  />
                </div>
              </CCol>
              {/* Right: Part Details */}
              <CCol md={8}>
                <h1 className="mb-3 text-primary">{partData.part_name}</h1>
                <div className="mb-3">
                  <strong className="text-muted">Part Number:</strong>
                  <p className="fs-5">{partData.part_number}</p>
                </div>
                <div className="mb-3">
                  <strong className="text-muted">Value:</strong>
                  <p className="fs-5">{partData.value}</p>
                </div>
                <div className="mb-3">
                  <strong className="text-muted">Generic Accepted:</strong>
                  <p className={`fs-5 ${partData.generic_accepted === 'Y' ? 'text-success' : 'text-danger'}`}>
                    {partData.generic_accepted === 'Y' ? 'Yes' : 'No'}
                  </p>
                </div>
                <div className="mb-3">
                  <strong className="text-muted">Generic Manufacturing Part Number:</strong>
                  <p className="fs-5">{partData.generic_manufacturing_part_number}</p>
                </div>
                <div className="mb-3">
                  <strong className="text-muted">Distributor:</strong>
                  <p className="fs-5">{partData.distributor}</p>
                </div>
              </CCol>
            </CRow>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  );
};

export default SinglePartPage;
