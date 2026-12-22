// import React, { useState } from "react";
// import {
//   CCard,
//   CCardBody,
//   CContainer,
//   CFormInput,
//   CButton,
// } from "@coreui/react";
// import { useNavigate } from "react-router-dom";
// import DynamicForm from "../../components/DynamicForm";
// import { api } from "../../services/api";
// import BOMBuilder from "../pages/BOMBuilder";

// const DynamicAddMaterial = () => {
//    const navigate = useNavigate();
//   const [selectedFile, setSelectedFile] = useState(null);
//   const [dragActive, setDragActive] = useState(false);
//   const [isDownloading, setIsDownloading] = useState(false);

//   const handleFile = (file) => {
//     if (!file) return;
//     setSelectedFile(file);
//   };

//   const handleCSVUpload = async () => {
//     if (!selectedFile) {
//       alert("Please select a CSV file first");
//       return;
//     }

//     try {
//       await api.uploadCSV(selectedFile);
//       alert("CSV uploaded successfully");
//       setSelectedFile(null);
//     } catch (err) {
//       alert(err.message);
//     }
//   };

// // Function to download CSV template with debug
// const handleDownloadCSV = async () => {
//   try {
//     setIsDownloading(true);
    
//     // Get fields data from API
//     const fieldsData = await api.getFields();
//     console.log('Fields data from API:', fieldsData); // Debug log
    
//     // Create CSV template
//     const csvContent = createCSVTemplate(fieldsData);
//     console.log('Generated CSV content:', csvContent); // Debug log
//     console.log('CSV headers:', csvContent.split('\n')[0]); // Debug log
    
//     // Download the CSV file
//     downloadCSV(csvContent, 'material_template.csv');
    
//   } catch (err) {
//     alert("Error downloading CSV: " + err.message);
//   } finally {
//     setIsDownloading(false);
//   }
// };

// // Updated createCSVTemplate function with debugging
// const createCSVTemplate = (fieldsData) => {
//   // Define global fields (only name and type are required)
//   const globalFields = ['name', 'type', 'vendor', 'discription', 'value', 'currency', 'uom', 'costAt1', 'costAt10', 'costAt100', 'costAt1000'];
  
//   // Get dynamic field names from API response
//   let dynamicFieldNames = [];
  
//   if (Array.isArray(fieldsData)) {
//     dynamicFieldNames = fieldsData
//       .filter(field => field.fieldName)
//       .map(field => field.fieldName);
//   } else if (fieldsData && typeof fieldsData === 'object') {
//     // If it's an object, try to extract field names
//     if (fieldsData.fields && Array.isArray(fieldsData.fields)) {
//       dynamicFieldNames = fieldsData.fields.map(f => f.fieldName);
//     } else if (fieldsData.data && Array.isArray(fieldsData.data)) {
//       dynamicFieldNames = fieldsData.data.map(f => f.fieldName);
//     }
//   }
  
//   // Remove duplicates and empty values
//   dynamicFieldNames = [...new Set(dynamicFieldNames.filter(name => name))];
  
//   // Combine global fields with dynamic fields
//   const allFields = [...globalFields, ...dynamicFieldNames];
  
//   console.log('All fields for CSV:', allFields); // Debug log
  
//   // Create header row
//   const headerRow = allFields.join(',');
  
//   // Combine header and sample row
//   return `${headerRow}`;
// };

//   // Helper function to download CSV
//   const downloadCSV = (content, filename) => {
//     // Add BOM for UTF-8 encoding
//     const BOM = '\uFEFF';
//     const blob = new Blob([BOM + content], { type: 'text/csv;charset=utf-8;' });
//     const link = document.createElement('a');
    
//     // Create download link
//     const url = URL.createObjectURL(blob);
//     link.setAttribute('href', url);
//     link.setAttribute('download', filename);
//     link.style.visibility = 'hidden';
    
//     // Trigger download
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
    
//     // Clean up
//     URL.revokeObjectURL(url);
//   };

//   const handleDrag = (e) => {
//     e.preventDefault();
//     e.stopPropagation();
//     if (e.type === "dragenter" || e.type === "dragover") {
//       setDragActive(true);
//     } else if (e.type === "dragleave") {
//       setDragActive(false);
//     }
//   };

//   const handleDrop = (e) => {
//     e.preventDefault();
//     e.stopPropagation();
//     setDragActive(false);

//     if (e.dataTransfer.files && e.dataTransfer.files[0]) {
//       handleFile(e.dataTransfer.files[0]);
//     }
//   };

//   const handleChange = (e) => {
//     handleFile(e.target.files[0]);
//   };

//   return (
//     <div className="bg-body-tertiary d-flex align-items-center">
//       <CContainer fluid>
//         <CCard className="p-4 mb-3">
//           <CCardBody>
//             <h1 className="text-center">Dynamic Material Form</h1>
//             <p className="text-body-secondary text-center">
//               Enter material details
//             </p>

//             <DynamicForm
//               endpoint="/api/custom-fields"
//               submitEndpoint="/api/items"
//               onSuccess={() => alert("Saved successfully")}
//             />
//           </CCardBody>
//         </CCard>

//         {/* CSV Upload Section */}
//         <CCard className="p-4">
//           <CCardBody>
//             <h5>CSV Bulk Upload</h5>

//             <div
//               onDragEnter={handleDrag}
//               onDragOver={handleDrag}
//               onDragLeave={handleDrag}
//               onDrop={handleDrop}
//               style={{
//                 border: "2px dashed #ccc",
//                 borderRadius: "8px",
//                 padding: "20px",
//                 textAlign: "center",
//                 background: dragActive ? "#f0f8ff" : "#fff",
//                 cursor: "pointer",
//               }}
//             >
//               <p>Drag & Drop CSV file here</p>
//               <p>OR</p>

//               <CFormInput
//                 type="file"
//                 accept=".csv"
//                 onChange={handleChange}
//               />

//               {selectedFile && (
//                 <p className="mt-2">
//                   Selected: <b>{selectedFile.name}</b>
//                 </p>
//               )}
//             </div>

//             <div className="mt-3">
//               <CButton color="primary" className="me-2" onClick={handleCSVUpload}>
//                 Upload CSV
//               </CButton>
//                {/* New Download CSV Button */}
//               <CButton 
//                 className="me-2"
//                 color="success" 
//                 onClick={handleDownloadCSV}
//                 disabled={isDownloading}
//               >
//                 {isDownloading ? 'Downloading...' : 'Download CSV'}
//               </CButton>
//               <CButton color="primary" onClick={() => navigate("/images-upload")}>
//                 Image Upload
//               </CButton>
//             </div>
//           </CCardBody>
//         </CCard>
//         <BOMBuilder />
//       </CContainer>
//     </div>
//   );
// };

// export default DynamicAddMaterial;



import React, { useState } from "react";
import {
  CCard,
  CCardBody,
  CContainer,
  CFormInput,
  CButton,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CAlert,
  CBadge,
} from "@coreui/react";
import { useNavigate } from "react-router-dom";
import DynamicForm from "../../components/DynamicForm";
import { api } from "../../services/api";
import BOMBuilder from "../pages/BOMBuilder";

const DynamicAddMaterial = () => {
  const navigate = useNavigate();

  // ============================================================
  // CSV STATE
  // ============================================================

  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const [csvHeaders, setCsvHeaders] = useState([]);
  const [csvRows, setCsvRows] = useState([]);
  const [csvError, setCsvError] = useState("");
  const [isParsingCSV, setIsParsingCSV] = useState(false);

  // ============================================================
  // VENDOR STATE
  // ============================================================

  const [vendors, setVendors] = useState([]);
  const [isLoadingVendors, setIsLoadingVendors] = useState(false);

  // ============================================================
  // CSV LINE PARSER
  // Supports quoted CSV values
  // ============================================================

  const parseCSVLine = (line) => {
    const result = [];
    let current = "";
    let insideQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const nextChar = line[i + 1];

      // Escaped quote
      if (
        char === '"' &&
        insideQuotes &&
        nextChar === '"'
      ) {
        current += '"';
        i++;
      }

      // Opening / closing quote
      else if (char === '"') {
        insideQuotes = !insideQuotes;
      }

      // Comma outside quotes
      else if (
        char === "," &&
        !insideQuotes
      ) {
        result.push(current.trim());
        current = "";
      }

      // Normal character
      else {
        current += char;
      }
    }

    result.push(current.trim());

    return result;
  };

  // ============================================================
  // PARSE CSV
  // ============================================================

  const parseCSV = (text) => {
    // Remove BOM
    text = text.replace(/^\uFEFF/, "");

    // Normalize line endings
    text = text
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n");

    const lines = text
      .split("\n")
      .filter(
        (line) => line.trim() !== ""
      );

    if (lines.length === 0) {
      throw new Error(
        "The CSV file is empty."
      );
    }

    // First row = headers
    const headers = parseCSVLine(
      lines[0]
    ).map((header) =>
      header.trim()
    );

    if (
      headers.length === 0 ||
      headers.every(
        (header) => !header
      )
    ) {
      throw new Error(
        "CSV headers could not be detected."
      );
    }

    // Check duplicate headers
    const normalizedHeaders =
      headers.map((header) =>
        header.toLowerCase()
      );

    const duplicateHeaders =
      normalizedHeaders.filter(
        (header, index) =>
          normalizedHeaders.indexOf(
            header
          ) !== index
      );

    if (
      duplicateHeaders.length > 0
    ) {
      throw new Error(
        `Duplicate CSV column detected: ${[
          ...new Set(
            duplicateHeaders
          ),
        ].join(", ")}`
      );
    }

    // Parse rows
    const rows = [];

    for (
      let i = 1;
      i < lines.length;
      i++
    ) {
      const values =
        parseCSVLine(lines[i]);

      const row = {};

      headers.forEach(
        (header, index) => {
          row[header] =
            values[index] ?? "";
        }
      );

      rows.push(row);
    }

    return {
      headers,
      rows,
    };
  };

  // ============================================================
  // LOAD VENDORS
  // ============================================================

  const loadVendors = async () => {
    try {
      setIsLoadingVendors(true);

      const response =
        await api.getVendors();

      // console.log(
      //   "Vendors from backend:",
      //   response
      // );

      let vendorData = [];

      if (Array.isArray(response)) {
        vendorData = response;
      } else if (
        Array.isArray(
          response?.data
        )
      ) {
        vendorData =
          response.data;
      } else if (
        Array.isArray(
          response?.vendors
        )
      ) {
        vendorData =
          response.vendors;
      }

      setVendors(vendorData);

      return vendorData;
    } catch (error) {
      console.error(
        "Error loading vendors:",
        error
      );

      setVendors([]);

      throw new Error(
        "Unable to load vendors from backend."
      );
    } finally {
      setIsLoadingVendors(false);
    }
  };

  // ============================================================
  // FIND VENDOR BY NAME
  // CASE-INSENSITIVE
  // ============================================================

  const findVendorByName = (
    vendorName,
    vendorList
  ) => {
    if (
      !vendorName ||
      !Array.isArray(vendorList)
    ) {
      return null;
    }

    const searchName =
      String(vendorName)
        .trim()
        .toLowerCase();

    if (!searchName) {
      return null;
    }

    return (
      vendorList.find(
        (vendor) => {
          const backendName =
            String(
              vendor.vendorCompanyName ||
                ""
            )
              .trim()
              .toLowerCase();

          return (
            backendName ===
            searchName
          );
        }
      ) || null
    );
  };

  // ============================================================
  // HANDLE CSV FILE
  // ============================================================

  const handleFile = async (
    file
  ) => {
    if (!file) return;

    setCsvError("");
    setCsvHeaders([]);
    setCsvRows([]);

    // Validate extension
    const isCSV =
      file.type === "text/csv" ||
      file.name
        .toLowerCase()
        .endsWith(".csv");

    if (!isCSV) {
      setSelectedFile(null);

      setCsvError(
        "Please select a valid CSV file."
      );

      return;
    }

    setSelectedFile(file);
    setIsParsingCSV(true);

    try {
      // ========================================================
      // GET VENDORS
      // ========================================================

      const vendorList =
        await loadVendors();

      // ========================================================
      // READ CSV
      // ========================================================

      const reader =
        new FileReader();

      reader.onload = (
        event
      ) => {
        try {
          const text =
            event.target.result;

          const {
            headers,
            rows,
          } = parseCSV(text);

          // ====================================================
          // FIND VENDOR COLUMN
          // ====================================================

          const vendorColumn =
            headers.find(
              (header) =>
                header
                  .trim()
                  .toLowerCase() ===
                "vendor"
            );

          if (!vendorColumn) {
            throw new Error(
              'CSV must contain a "vendor" column.'
            );
          }

          // ====================================================
          // MATCH VENDORS
          // ====================================================

          const processedRows =
            rows.map((row) => {
              const csvVendorName =
                row[
                  vendorColumn
                ];

              const matchedVendor =
                findVendorByName(
                  csvVendorName,
                  vendorList
                );

              return {
                ...row,

                // Frontend-only properties
                _vendorMatched:
                  !!matchedVendor,

                _matchedVendor:
                  matchedVendor ||
                  null,
              };
            });

          setCsvHeaders(headers);
          setCsvRows(
            processedRows
          );

          // console.log(
          //   "CSV Headers:",
          //   headers
          // );

          // console.log(
          //   "CSV Rows with vendor matching:",
          //   processedRows
          // );
        } catch (error) {
          console.error(
            "CSV parsing error:",
            error
          );

          setCsvError(
            error.message ||
              "Unable to read the CSV file."
          );

          setSelectedFile(null);
          setCsvHeaders([]);
          setCsvRows([]);
        } finally {
          setIsParsingCSV(false);
        }
      };

      reader.onerror = () => {
        setCsvError(
          "Unable to read the selected CSV file."
        );

        setSelectedFile(null);
        setIsParsingCSV(false);
      };

      reader.readAsText(
        file,
        "UTF-8"
      );
    } catch (error) {
      console.error(
        "CSV processing error:",
        error
      );

      setCsvError(
        error.message ||
          "Unable to process CSV file."
      );

      setSelectedFile(null);
      setIsParsingCSV(false);
    }
  };

  // ============================================================
  // UPLOAD CSV
  // ============================================================

  const handleCSVUpload =
    async () => {
      if (!selectedFile) {
        alert(
          "Please select a CSV file first."
        );

        return;
      }

      if (csvError) {
        alert(
          "Please fix the CSV errors before uploading."
        );

        return;
      }

      try {
        await api.uploadCSV(
          selectedFile
        );

        alert(
          "CSV uploaded successfully."
        );

        handleClearCSV();
      } catch (err) {
        console.error(
          "CSV upload error:",
          err
        );

        alert(
          err.message ||
            "CSV upload failed."
        );
      }
    };

  // ============================================================
  // CLEAR CSV
  // ============================================================

  const handleClearCSV = () => {
    setSelectedFile(null);
    setCsvHeaders([]);
    setCsvRows([]);
    setCsvError("");
    setIsParsingCSV(false);

    const fileInput =
      document.getElementById(
        "material-csv-upload"
      );

    if (fileInput) {
      fileInput.value = "";
    }
  };

  // ============================================================
  // DOWNLOAD CSV TEMPLATE
  // ============================================================

  const handleDownloadCSV =
    async () => {
      try {
        setIsDownloading(true);

        const fieldsData =
          await api.getFields();

        // console.log(
        //   "Fields data from API:",
        //   fieldsData
        // );

        const csvContent =
          createCSVTemplate(
            fieldsData
          );

        // console.log(
        //   "Generated CSV content:",
        //   csvContent
        // );

        downloadCSV(
          csvContent,
          "material_template.csv"
        );
      } catch (err) {
        alert(
          "Error downloading CSV: " +
            (err.message ||
              "Unknown error")
        );
      } finally {
        setIsDownloading(false);
      }
    };

  // ============================================================
  // CREATE CSV TEMPLATE
  // ============================================================

  const createCSVTemplate = (
    fieldsData
  ) => {
    const globalFields = [
      "name",
      "type",
      "vendor",
      "description",
      "value",
      "currency",
      "uom",
      "costAt1",
      "costAt10",
      "costAt100",
      "costAt1000",
    ];

    let dynamicFieldNames =
      [];

    if (
      Array.isArray(
        fieldsData
      )
    ) {
      dynamicFieldNames =
        fieldsData
          .filter(
            (field) =>
              field.fieldName
          )
          .map(
            (field) =>
              field.fieldName
          );
    } else if (
      fieldsData &&
      typeof fieldsData ===
        "object"
    ) {
      if (
        fieldsData.fields &&
        Array.isArray(
          fieldsData.fields
        )
      ) {
        dynamicFieldNames =
          fieldsData.fields
            .filter(
              (field) =>
                field.fieldName
            )
            .map(
              (field) =>
                field.fieldName
            );
      } else if (
        fieldsData.data &&
        Array.isArray(
          fieldsData.data
        )
      ) {
        dynamicFieldNames =
          fieldsData.data
            .filter(
              (field) =>
                field.fieldName
            )
            .map(
              (field) =>
                field.fieldName
            );
      }
    }

    dynamicFieldNames = [
      ...new Set(
        dynamicFieldNames.filter(
          (name) =>
            name &&
            name.trim()
        )
      ),
    ];

    const allFields = [
      ...globalFields,
      ...dynamicFieldNames,
    ];

    const headerRow =
      allFields
        .map(
          (field) =>
            escapeCSVValue(
              field
            )
        )
        .join(",");

    return headerRow;
  };

  // ============================================================
  // ESCAPE CSV VALUE
  // ============================================================

  const escapeCSVValue = (
    value
  ) => {
    if (
      value === null ||
      value === undefined
    ) {
      return "";
    }

    const stringValue =
      String(value);

    if (
      stringValue.includes(",") ||
      stringValue.includes('"') ||
      stringValue.includes("\n")
    ) {
      return `"${stringValue.replace(
        /"/g,
        '""'
      )}"`;
    }

    return stringValue;
  };

  // ============================================================
  // DOWNLOAD CSV
  // ============================================================

  const downloadCSV = (
    content,
    filename
  ) => {
    const BOM = "\uFEFF";

    const blob = new Blob(
      [BOM + content],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const link =
      document.createElement(
        "a"
      );

    const url =
      URL.createObjectURL(
        blob
      );

    link.href = url;
    link.download = filename;
    link.style.visibility =
      "hidden";

    document.body.appendChild(
      link
    );

    link.click();

    document.body.removeChild(
      link
    );

    URL.revokeObjectURL(
      url
    );
  };

  // ============================================================
  // DRAG & DROP
  // ============================================================

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (
      e.type ===
        "dragenter" ||
      e.type ===
        "dragover"
    ) {
      setDragActive(true);
    } else if (
      e.type ===
      "dragleave"
    ) {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();

    setDragActive(false);

    if (
      e.dataTransfer.files &&
      e.dataTransfer.files[0]
    ) {
      handleFile(
        e.dataTransfer.files[0]
      );
    }
  };

  const handleChange = (e) => {
    if (
      e.target.files &&
      e.target.files[0]
    ) {
      handleFile(
        e.target.files[0]
      );
    }
  };

  // ============================================================
  // VENDOR COUNTS
  // ============================================================

  const matchedVendorCount =
    csvRows.filter(
      (row) =>
        row._vendorMatched
    ).length;

  const unmatchedVendorCount =
    csvRows.filter(
      (row) =>
        !row._vendorMatched
    ).length;

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="bg-body-tertiary d-flex align-items-center">
      <CContainer fluid>

        {/* ======================================================
            DYNAMIC MATERIAL FORM
        ====================================================== */}

        <CCard className="p-4 mb-3">
          <CCardBody>

            <h1 className="text-center">
              Dynamic Material Form
            </h1>

            <p className="text-body-secondary text-center">
              Enter material details
            </p>

            <DynamicForm
              endpoint="/api/custom-fields"
              submitEndpoint="/api/items"
              onSuccess={() =>
                alert(
                  "Saved successfully"
                )
              }
            />

          </CCardBody>
        </CCard>

        {/* ======================================================
            CSV BULK UPLOAD
        ====================================================== */}

        <CCard className="p-4 mb-3">
          <CCardBody>

            <h5 className="mb-3">
              CSV Bulk Upload
            </h5>

            {/* Error */}
            {csvError && (
              <CAlert
                color="danger"
                className="mb-3"
              >
                {csvError}
              </CAlert>
            )}

            {/* ==================================================
                DROP AREA
            ================================================== */}

            <div
              onDragEnter={
                handleDrag
              }
              onDragOver={
                handleDrag
              }
              onDragLeave={
                handleDrag
              }
              onDrop={
                handleDrop
              }
              style={{
                border:
                  dragActive
                    ? "2px dashed #0d6efd"
                    : "2px dashed #ccc",

                borderRadius:
                  "8px",

                padding:
                  "20px",

                textAlign:
                  "center",

                background:
                  dragActive
                    ? "#f0f8ff"
                    : "#fff",

                cursor:
                  "pointer",

                transition:
                  "all 0.2s ease",
              }}
            >

              <p className="mb-2 fw-semibold">
                Drag & Drop CSV
                file here
              </p>

              <p className="text-body-secondary mb-2">
                OR
              </p>

              <CFormInput
                id="material-csv-upload"
                type="file"
                accept=".csv,text/csv"
                onChange={
                  handleChange
                }
              />

              {/* Selected File */}
              {selectedFile && (
                <div className="mt-3">

                  <CBadge color="success">
                    CSV Selected
                  </CBadge>

                  <p className="mt-2 mb-0">
                    <b>
                      {
                        selectedFile.name
                      }
                    </b>
                  </p>

                  <small className="text-body-secondary">
                    {(
                      selectedFile.size /
                      1024
                    ).toFixed(
                      2
                    )}{" "}
                    KB
                  </small>

                </div>
              )}

            </div>

            {/* ==================================================
                LOADING
            ================================================== */}

            {isParsingCSV && (
              <CAlert
                color="info"
                className="mt-3 mb-0"
              >
                Reading CSV and
                matching vendors...
              </CAlert>
            )}

            {isLoadingVendors &&
              !isParsingCSV && (
                <CAlert
                  color="info"
                  className="mt-3 mb-0"
                >
                  Loading vendors
                  from backend...
                </CAlert>
            )}

            {/* ==================================================
                BUTTONS
            ================================================== */}

            <div className="mt-3 d-flex flex-wrap gap-2">

              <CButton
                color="primary"
                onClick={
                  handleCSVUpload
                }
                disabled={
                  !selectedFile ||
                  isParsingCSV ||
                  isLoadingVendors ||
                  !!csvError
                }
              >
                Upload CSV
              </CButton>

              {selectedFile && (
                <CButton
                  color="danger"
                  variant="outline"
                  onClick={
                    handleClearCSV
                  }
                  disabled={
                    isParsingCSV
                  }
                >
                  Clear CSV
                </CButton>
              )}

              <CButton
                color="success"
                onClick={
                  handleDownloadCSV
                }
                disabled={
                  isDownloading
                }
              >
                {isDownloading
                  ? "Downloading..."
                  : "Download CSV"}
              </CButton>

              <CButton
                color="primary"
                onClick={() =>
                  navigate(
                    "/images-upload"
                  )
                }
              >
                Image Upload
              </CButton>

            </div>

            {/* ==================================================
                CSV PREVIEW
            ================================================== */}

            {selectedFile &&
              !isParsingCSV &&
              csvHeaders.length >
                0 && (
                <div className="mt-4">

                  {/* Preview Header */}
                  <div className="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">

                    <div>

                      <h6 className="mb-1">
                        CSV Data Preview
                      </h6>

                      <small className="text-body-secondary">
                        Review the CSV
                        data and
                        vendor
                        matching
                        before
                        uploading.
                      </small>

                    </div>

                    {/* Summary */}
                    <div className="d-flex flex-wrap gap-2">

                      <CBadge color="info">
                        {
                          csvHeaders.length
                        }{" "}
                        Columns
                      </CBadge>

                      <CBadge color="secondary">
                        {
                          csvRows.length
                        }{" "}
                        Rows
                      </CBadge>

                      {csvRows.length >
                        0 && (
                        <>
                          <CBadge color="success">
                            {
                              matchedVendorCount
                            }{" "}
                            Matched
                          </CBadge>

                          {unmatchedVendorCount >
                            0 && (
                            <CBadge color="danger">
                              {
                                unmatchedVendorCount
                              }{" "}
                              Not Found
                            </CBadge>
                          )}
                        </>
                      )}

                    </div>

                  </div>

                  {/* ==================================================
                      TABLE
                  ================================================== */}

                  {csvRows.length ===
                  0 ? (
                    <CAlert color="warning">
                      The CSV contains
                      headers but no
                      data rows.
                    </CAlert>
                  ) : (
                    <div
                      style={{
                        width:
                          "100%",

                        overflowX:
                          "auto",

                        overflowY:
                          "auto",

                        maxHeight:
                          "500px",

                        border:
                          "1px solid #dee2e6",

                        borderRadius:
                          "6px",
                      }}
                    >

                      <CTable
                        striped
                        bordered
                        hover
                        responsive={
                          false
                        }
                        className="mb-0"
                        style={{
                          minWidth:
                            "max-content",
                        }}
                      >

                        {/* TABLE HEADER */}
                        <CTableHead color="dark">

                          <CTableRow>

                            <CTableHeaderCell
                              style={{
                                position:
                                  "sticky",

                                left: 0,

                                zIndex: 3,

                                backgroundColor:
                                  "var(--cui-dark)",

                                color:
                                  "#fff",

                                minWidth:
                                  "60px",
                              }}
                            >
                              #
                            </CTableHeaderCell>

                            {/* CSV Headers */}
                            {csvHeaders.map(
                              (
                                header,
                                index
                              ) => (
                                <CTableHeaderCell
                                  key={`${header}-${index}`}
                                  style={{
                                    whiteSpace:
                                      "nowrap",

                                    minWidth:
                                      "140px",
                                  }}
                                >
                                  {
                                    header
                                  }
                                </CTableHeaderCell>
                              )
                            )}

                            {/* Vendor Result */}
                            <CTableHeaderCell
                              style={{
                                whiteSpace:
                                  "nowrap",

                                minWidth:
                                  "250px",

                                position:
                                  "sticky",

                                right: 0,

                                zIndex: 3,

                                backgroundColor:
                                  "var(--cui-dark)",

                                color:
                                  "#fff",
                              }}
                            >
                              Vendor Match
                            </CTableHeaderCell>

                          </CTableRow>

                        </CTableHead>

                        {/* TABLE BODY */}
                        <CTableBody>

                          {csvRows.map(
                            (
                              row,
                              rowIndex
                            ) => (
                              <CTableRow
                                key={
                                  rowIndex
                                }
                              >

                                {/* Row Number */}
                                <CTableDataCell
                                  style={{
                                    position:
                                      "sticky",

                                    left: 0,

                                    zIndex: 2,

                                    backgroundColor:
                                      "var(--cui-body-bg)",

                                    fontWeight:
                                      "600",
                                  }}
                                >
                                  {
                                    rowIndex +
                                    1
                                  }
                                </CTableDataCell>

                                {/* CSV Values */}
                                {csvHeaders.map(
                                  (
                                    header,
                                    columnIndex
                                  ) => (
                                    <CTableDataCell
                                      key={`${rowIndex}-${header}-${columnIndex}`}
                                      style={{
                                        whiteSpace:
                                          "nowrap",

                                        maxWidth:
                                          "300px",

                                        overflow:
                                          "hidden",

                                        textOverflow:
                                          "ellipsis",
                                      }}
                                      title={
                                        row[
                                          header
                                        ] ||
                                        ""
                                      }
                                    >
                                      {row[
                                        header
                                      ] || (
                                        <span className="text-body-secondary">
                                          —
                                        </span>
                                      )}
                                    </CTableDataCell>
                                  )
                                )}

                                {/* ==================================================
                                    VENDOR MATCH
                                ================================================== */}

                                <CTableDataCell
                                  style={{
                                    position:
                                      "sticky",

                                    right: 0,

                                    zIndex: 2,

                                    backgroundColor:
                                      "var(--cui-body-bg)",

                                    minWidth:
                                      "250px",
                                  }}
                                >

                                  {row._vendorMatched ? (
                                    <div>

                                      <CBadge color="success">
                                        Matched
                                      </CBadge>

                                      <div className="mt-1">
                                        <strong>
                                          {
                                            row
                                              ._matchedVendor
                                              ?.vendorCompanyName
                                          }
                                        </strong>
                                      </div>

                                      <small className="text-body-secondary">
                                        UVN:{" "}
                                        {
                                          row
                                            ._matchedVendor
                                            ?.uvn
                                        }
                                      </small>

                                    </div>
                                  ) : (
                                    <div>

                                      <CBadge color="danger">
                                        Not Found
                                      </CBadge>

                                      <div className="mt-1 text-danger">
                                        Vendor:{" "}
                                        {row.vendor ||
                                          "Empty"}
                                      </div>

                                    </div>
                                  )}

                                </CTableDataCell>

                              </CTableRow>
                            )
                          )}

                        </CTableBody>

                      </CTable>

                    </div>
                  )}

                  <small className="text-body-secondary d-block mt-2">
                    Showing{" "}
                    {
                      csvRows.length
                    }{" "}
                    data rows from
                    the selected CSV.
                  </small>

                </div>
              )}

          </CCardBody>
        </CCard>

        {/* ======================================================
            BOM BUILDER
        ====================================================== */}

        <BOMBuilder />

      </CContainer>
    </div>
  );
};

export default DynamicAddMaterial;