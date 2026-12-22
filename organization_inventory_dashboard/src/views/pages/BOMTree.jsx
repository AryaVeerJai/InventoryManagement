// import React, { useEffect, useState } from "react";
// import {
//   CCard,
//   CCardBody,
//   CSpinner,
//   CBadge
// } from "@coreui/react";
// import { api } from "../../services/api";

// const BOMTree = ({ itemId }) => {
//   const [tree, setTree] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     loadTree();
//   }, [itemId]);

//   const loadTree = async () => {
//     try {
//       setLoading(true);
//       const data = await api.getBOMTree(itemId);
//       setTree(data);
//     } catch (err) {
//       console.error(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (loading) return <CSpinner />;

//   return (
//     <CCard className="shadow-sm">
//       <CCardBody>
//         <TreeNode node={tree} level={0} />
//       </CCardBody>
//     </CCard>
//   );
// };

// const TreeNode = ({ node, level }) => {
//   if (!node) return null;

//   return (
//     <div style={{ marginLeft: level * 20 }}>
//       <div className="d-flex align-items-center mb-2">
//         <strong>{node.name}</strong>

//         <CBadge color={getColor(node.type)} className="ms-2">
//           {node.type}
//         </CBadge>

//         {node.quantity && (
//           <CBadge color="secondary" className="ms-2">
//             Qty: {node.quantity}
//           </CBadge>
//         )}
//       </div>

//       {node.children?.map((child, i) => (
//         <TreeNode key={i} node={child} level={level + 1} />
//       ))}
//     </div>
//   );
// };

// const getColor = (type) => {
//   if (type === "PART") return "info";
//   if (type === "SUBASSEMBLY") return "warning";
//   return "success";
// };

// export default BOMTree;


import React from "react";

const BOMNode = ({ node }) => {
  return (
    <li>
      {node.name} ({node.quantity})
      {node.children?.length > 0 && (
        <ul>
          {node.children.map((child) => (
            <BOMNode key={child._id} node={child} />
          ))}
        </ul>
      )}
    </li>
  );
};

const BOMTree = ({ data }) => {
  if (!data) return <p>No BOM</p>;

  return (
    <div>
      <h5>BOM Structure</h5>
      <ul>
        <BOMNode node={data} />
      </ul>
    </div>
  );
};

export default BOMTree;