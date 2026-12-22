const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const api = {
  // Custom Fields
  getFields: async () => {
    const res = await fetch(`${API_BASE_URL}/custom-fields`);
    return res.json();
  },

  createField: async (data) => {
    const res = await fetch(`${API_BASE_URL}/custom-fields`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  updateField: async (id, data) => {
    const res = await fetch(`${API_BASE_URL}/custom-fields/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  deleteField: async (id) => {
    await fetch(`${API_BASE_URL}/custom-fields/${id}`, {
      method: "DELETE",
    });
  },

  // Items
  getItems: async () => {
    const res = await fetch(`${API_BASE_URL}/items`);
    return res.json();
  },

  createItem: async (data) => {
    const res = await fetch(`${API_BASE_URL}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  getItemById: async (id) => {
    const res = await fetch(`${API_BASE_URL}/items/${id}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    return res.json();
  },

  updateItem: async (id, data) => {
    const res = await fetch(`${API_BASE_URL}/items/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  deleteItem: async (id) => {
    await fetch(`${API_BASE_URL}/items/${id}`, {
      method: "DELETE",
    });
  },


  createStockTransaction: (data) =>
    fetch(`${API_URL}/stock/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
  }).then(res => res.json()),
};