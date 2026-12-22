import { getConfig } from "../config";
const API_BASE_URL = getConfig().API_URL;


export const uploadFile = async (file, customName) => {
  const formData = new FormData();

  // Extract the file extension
  const fileExtension = file.name.split('.').pop();
  const newFileName = `${customName}.${fileExtension}`;

  // Append file with custom name
  formData.append('file', new File([file], newFileName, { type: file.type }));

  try {
    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`File upload failed: ${response.statusText}`);
    }

    const data = await response.json();
    // console.log(data);
    return data.fileUrl; // Adjust based on your server's response
  } catch (error) {
    console.error('File upload failed:', error);
    throw error;
  }
};


