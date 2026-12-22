export const calculateSubtotal = (products = []) => {
  return products.reduce(
    (sum, product) => sum + Number(product.totalPrice || 0),
    0
  );
};

export const calculateGST = (subtotal, gstPercent) => {
  return subtotal * (gstPercent / 100);
};

export const calculateGrandTotal = (subtotal, gstAmount) => {
  return subtotal + gstAmount;
};

export const formatMoney = (value) => {
  return Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
};

export const formatDate = () => {
  const date = new Date();

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}-${month}-${year}`;
};