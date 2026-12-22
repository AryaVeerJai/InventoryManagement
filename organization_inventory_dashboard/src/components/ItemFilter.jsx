import React, { useEffect, useState } from "react";
import { api } from "../services/api";

const ItemFilter = ({ onFilter }) => {
  const [fields, setFields] = useState([]);
  const [filters, setFilters] = useState({});

  useEffect(() => {
    api.getFields().then(setFields);
  }, []);

  const handleChange = (name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const applyFilter = () => {
    onFilter(filters);
  };

  return (
    <div>
      <h5>Filters</h5>
      {fields.map((f) => (
        <input
          key={f.fieldName}
          placeholder={f.label}
          onChange={(e) =>
            handleChange(f.fieldName, e.target.value)
          }
        />
      ))}
      <button onClick={applyFilter}>Apply</button>
    </div>
  );
};

export default ItemFilter;