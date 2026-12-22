import React, { useState } from "react";

const AdvancedTable = ({ data, fields }) => {
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState("");

  const pageSize = 5;

  const sorted = [...data].sort((a, b) => {
    if (!sortKey) return 0;
    return (a.attributes?.[sortKey] || "")
      .toString()
      .localeCompare(b.attributes?.[sortKey] || "");
  });

  const paginated = sorted.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  return (
    <div>
      <table border="1">
        <thead>
          <tr>
            <th>Name</th>
            {fields.map((f) => (
              <th
                key={f.fieldName}
                onClick={() => setSortKey(f.fieldName)}
              >
                {f.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {paginated.map((item) => (
            <tr key={item._id}>
              <td>{item.name}</td>
              {fields.map((f) => (
                <td key={f.fieldName}>
                  {item.attributes?.[f.fieldName] || "-"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <button onClick={() => setPage(page - 1)}>Prev</button>
      <span>{page}</span>
      <button onClick={() => setPage(page + 1)}>Next</button>
    </div>
  );
};

export default AdvancedTable;