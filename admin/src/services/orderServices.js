
import api from "../utils/api";

// Fetch all admin orders
export const getAllOrders = async () => {
  const { data } = await api.get("/admin/allorders");

  return Array.isArray(data)
    ? data
    : data.orders || data.data || [];
};

// Format price
export const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price || 0);

// Format date
export const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });