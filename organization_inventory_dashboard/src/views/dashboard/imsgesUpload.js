import React, { useState } from "react";
import { CCard, CCardBody, CCardHeader, CButton, CFormInput } from "@coreui/react";
import { getConfig } from "../../config";
// const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const MultiImageUpload = () => {
  const [images, setImages] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);

  const handleImageChange = (event) => {
    const files = Array.from(event.target.files);
    setImageFiles(files);
    const imagePreviews = files.map(file => URL.createObjectURL(file));
    setImages(imagePreviews);
  };

  const handleUpload = async () => {
    if (imageFiles.length === 0) {
      alert("Please select images to upload.");
      return;
    }

    const formData = new FormData();
    imageFiles.forEach((image) => {
      formData.append("images", image);
    });

    // console.log("Selected files:");

    // imageFiles.forEach((file) => {
    //   console.log({
    //     name: file.name,
    //     type: file.type,
    //     size: file.size,
    //   });
    // });

    // console.log("FormData:");

    // for (const [key, value] of formData.entries()) {
    //   console.log(key, value.name, value.type);
    // }

    try {
      const response = await fetch(`${getConfig().API_URL}/items/upload-images`,
        {
          method: "PUT",
          body: formData,
        }
      );

      if (!response.ok) {
        // console.log(response)
        throw new Error("Failed to upload images");
      }

      const data = await response.json();
      alert("Images uploaded successfully!");
      // console.log(data);
      
      // Clear selected images
      setImages([]);
      setImageFiles([]);
      
    } catch (error) {
      console.error("Upload failed:", error.message);
      alert("Failed to upload images.");
    }
  };

  return (
    <CCard>
      <CCardHeader>Upload Multiple Images</CCardHeader>
      <CCardBody>
        <CFormInput type="file" multiple onChange={handleImageChange} value="" />
        <div className="mt-3 d-flex flex-wrap gap-2">
          {images.map((image, index) => (
            <img key={index} src={image} alt={`preview-${index}`} width={100} height={100} className="rounded border" />
          ))}
        </div>
        <CButton color="primary" className="mt-3" onClick={handleUpload}>
          Upload Images
        </CButton>
      </CCardBody>
    </CCard>
  );
};

export default MultiImageUpload;
