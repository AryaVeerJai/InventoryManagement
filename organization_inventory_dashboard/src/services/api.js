import { getConfig, isConfigReady } from "../config";
// import { getConfig } from "../config";

const getBaseURL = () => {
  const config = getConfig();

  if (!isConfigReady() || !config?.API_URL) {
    throw new Error("Config not loaded yet");
  }

  return config.API_URL;
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const request = async (
  url,
  method = "GET",
  body = null,
  isFormData = false
) => {

  const options = {
    method,
    headers: {},
  };

  // ✅ Add body
  if (body) {
    if (isFormData) {
      options.body = body;
    } else {
      options.headers["Content-Type"] =
        "application/json";

      options.body = JSON.stringify(body);
    }
  }

  const res = await fetch(
    `${getBaseURL()}${url}`,
    options
  );

  let data = null;

  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    throw new Error(
      data?.message || "API Error"
    );
  }

  return data;
};

export const api = {

  // =========================
  // 🧩 Auth
  // =========================
  login: (credentials) =>
    request("/login", "POST", credentials),

  // =========================
  // 🧩 CUSTOM FIELDS
  // =========================

  getFields: () =>
    request("/custom-fields"),

  createField: (data) =>
    request("/custom-fields", "POST", data),

  updateField: (id, data) =>
    request(`/custom-fields/${id}`, "PUT", data),

  deleteField: (id) =>
    request(`/custom-fields/${id}`, "DELETE"),

  // =========================
  // 📦 ITEMS
  // =========================

  getItems: () =>
    request("/items"),

  getItemById: (id) =>
    request(`/items/${id}`),

  // ✅ Create Item with image
  createItem: (formData) =>
    request(
      "/items",
      "POST",
      formData,
      true
    ),

  // ✅ Update Item with image
  updateItem: (id, formData) =>
    request(
      `/items/${id}`,
      "PUT",
      formData,
      true
    ),

  deleteItem: (id) =>
    request(`/items/${id}`, "DELETE"),

  getLastNumber: (type) =>
    request(`/items/last-number/${type}`),

  getLastUin: () =>
    request(`/items/last-uin/`),

  // =========================
  // 📂 CSV UPLOAD
  // =========================

  uploadCSV: (file) => {
    const formData = new FormData();

    formData.append("file", file);

    return request(
      "/items/bulk-upload",
      "POST",
      formData,
      true
    );
  },

  // =========================
  // 🌳 BOM
  // =========================

  saveBOM: (data) =>
    request("/bom/save", "POST", data),

  getBOMTree: (itemId) =>
    request(`/bom/tree/${itemId}`),

  getBOMByItem: (itemId) =>
    request(`/bom/${itemId}`),

  deleteBOM: (itemId) =>
    request(`/bom/${itemId}`, "DELETE"),

  getBOM: (itemId) =>
    request(`/bom/${itemId}`),

  // =========================
  // 📦 STOCK
  // =========================

  createStockTransaction: (data) =>
    request("/stock/create", "POST", data),

  bulkStockUpload: (data) =>
  request("/stock/bulk-upload", "POST", data),

  getStockTransactions: () =>
    request("/stock"),

  getStockSummary: () =>
    request("/stock/summary"),

  getStockLots: () =>
    request("/stock/lots"), 

  // =========================
  // 🏭 PRODUCTION
  // =========================

  produceItem: (data) =>
    request(
      "/production/produce",
      "POST",
      data
    ),


  // =========================
  // 👥 USERS
  // =========================

  getUsers: () =>
    request("/users"),

  createUser: (data) =>
    request("/users/create", "Post", data),

  deleteUsers: (data) =>
    request("/users/delete", "DELETE", data),

  uploadUsersCSV: (file) => {
    const formData = new FormData();
    formData.append("file", file);

    return request(
      "/api/v1/material/bulk", // keep your existing endpoint
      "POST",
      formData,
      true
    );
  },


  // =========================
// 👥 ORGANIZATION USERS
// =========================

// Get all organization users - matches GET /
getOrgUsers: () =>
  request("/users"),

// Get user by ID - matches GET /:id
getOrgUserById: (id) =>
  request(`/users/${id}`),

// Create user with profile picture - matches POST /create
createOrgUser: (formData) =>
  request("/users/create", "POST", formData, true),

// Update user with profile picture - matches PUT /:id/update
updateOrgUser: (id, formData) =>
  request(`/users/${id}/update`, "PUT", formData, true),

// Delete single user - matches DELETE /:id/delete
deleteOrgUser: (id) =>
  request(`/users/${id}/delete`, "DELETE"),

// Delete multiple users - matches DELETE /delete
deleteOrgUsers: (data) =>
  request("/users/delete", "DELETE", data),

// Bulk upload users - you need to add this endpoint
uploadOrgUsersCSV: (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return request(
    "/org-users/bulk-upload",
    "POST",
    formData,
    true
  );
},


  // =========================
  // 🏢 Vendors
  // =========================

  // getVendors: () =>
  //   request("/vendors"),

  // getVendorById: (id) =>
  //   request(`/vendors/${id}`),

  // createVendor: (data) =>
  //   request(
  //     "/vendors",
  //     "POST",
  //     data
  //   ),

  // updateVendor: (id, data) =>
  //   request(
  //     `/vendors/${id}`,
  //     "PUT",
  //     data
  //   ),

  // deleteVendor: (id) =>
  //   request(
  //     `/vendors/${id}`,
  //     "DELETE"
  //   ),

  
// =========================
// 🏢 Vendors
// =========================

getVendors: () =>
  request("/vendors"),

getVendorById: (id) =>
  request(`/vendors/${id}`),

createVendor: (data) =>
  request("/vendors", "POST", data),

updateVendor: (id, data) =>
  request(`/vendors/${id}`, "PUT", data),

deleteVendor: (id) =>
  request(`/vendors/${id}`, "DELETE"),

bulkUploadVendors: (vendorsData) =>
  request("/vendors/bulk-upload", "POST", vendorsData),


  // =========================
  // 🏢 Customers
  // =========================

  getCustomers: () =>
    request("/customers"),

  getCustomerById: (id) =>
    request(`/customers/${id}`),

  createCustomer: (data) =>
    request(
      "/customers",
      "POST",
      data
    ),

  updateCustomer: (id, data) =>
    request(
      `/customers/${id}`,
      "PUT",
      data
    ),

  deleteCustomer: (id) =>
    request(
      `/customers/${id}`,
      "DELETE"
    ),

  // =========================
  // 📂 Customer Bulk Upload
  // =========================

  bulkUploadCustomers: (customersData) => {
    return request(
      "/customers/bulk-upload",
      "POST",
      customersData
    );
  },

  // Alternative: If you want to upload CSV file directly to backend
  bulkUploadCustomersCSV: (file) => {
    const formData = new FormData();
    formData.append("file", file);

    return request(
      "/customers/bulk-upload-csv",
      "POST",
      formData,
      true
    );
  },

  // =========================
  // 🏢 enquiries
  // =========================

  getEnquiries: () =>
  request("/enquiries"),

  createEnquiry: (data) =>
  request("/enquiries", "POST", data),

  deleteEnquiry: (id) =>
  request(`/enquiries/${id}`, "DELETE"),

  updateEnquiry: (id, data) =>
  request(`/enquiries/${id}`, "PUT", data),

  // getEnquiries: () =>
  //   request("/enquiries", "GET"),

  getEnquiryById: (id) =>
    request(`/enquiries/${id}`, "GET"),

  // createEnquiry: (data) =>
  //   request("/enquiries", "POST", data),

};