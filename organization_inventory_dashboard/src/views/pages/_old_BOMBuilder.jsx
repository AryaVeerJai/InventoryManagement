import React, { useEffect, useState } from "react";
import { api } from "../../services/api";

const BOMBuilder = () => {
  const [items, setItems] = useState([]);
  const [parent, setParent] = useState("");
  const [children, setChildren] = useState([]);

  useEffect(() => {
    api.getItems().then(setItems);
  }, []);

  const addChild = () => {
    setChildren([...children, { itemId: "", qty: 1 }]);
  };

  const updateChild = (index, key, value) => {
    const updated = [...children];
    updated[index][key] = value;
    setChildren(updated);
  };

  const saveBOM = async () => {
    await fetch("/api/v1/bom", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        parentItemId: parent,
        components: children,
      }),
    });

    alert("BOM Saved");
  };

  return (
    <div>
      <h3>BOM Builder</h3>

      <select onChange={(e) => setParent(e.target.value)}>
        <option>Select Parent</option>
        {items.map((i) => (
          <option key={i._id} value={i._id}>
            {i.name}
          </option>
        ))}
      </select>

      <button onClick={addChild}>Add Component</button>

      {children.map((c, i) => (
        <div key={i}>
          <select
            onChange={(e) =>
              updateChild(i, "itemId", e.target.value)
            }
          >
            <option>Select Item</option>
            {items.map((it) => (
              <option key={it._id} value={it._id}>
                {it.name}
              </option>
            ))}
          </select>

          <input
            type="number"
            value={c.qty}
            onChange={(e) =>
              updateChild(i, "qty", e.target.value)
            }
          />
        </div>
      ))}

      <button onClick={saveBOM}>Save BOM</button>
    </div>
  );
};

export default BOMBuilder;