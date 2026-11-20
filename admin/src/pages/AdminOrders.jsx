import { useEffect, useState } from "react";
import { RefreshCw, ShoppingBag } from "lucide-react";
import api from "../services/api";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingOrder, setUpdatingOrder] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get("/admin/allorders");

      setOrders(Array.isArray(data) ? data : data.orders || data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(price || 0);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    
  // UPDATE ORDER STATUS
 
const handleOrderStatus = async (orderId, newStatus) => {

  const previousOrders = orders;

  try {
    setUpdatingOrder(orderId);

    // 1. Update UI immediately
    setOrders((prevOrders) =>
      prevOrders.map((order) =>
        order._id === orderId
          ? { ...order, orderStatus: newStatus, status: newStatus }
          : order
      )
    );

    // 2. Send API request
    await api.patch(`/admin/update-order/${orderId}`, {
      status: newStatus,
    });

  } catch (err) {

    // 3. Restore previous data if API fails
    setOrders(previousOrders);

    alert(err.response?.data?.message || "Unable to update order status.");

  } finally {
    setUpdatingOrder(null);
  }
};

  
  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div className="dashboard-content">
      <div className="overview-heading">
        <div>
          <h1>Orders Management</h1>
          <p>View and manage customer orders.</p>
        </div>

        <button
          className="add-product-btn"
          onClick={fetchOrders}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="dashboard-panel">
        {loading ? (
          <p>Loading orders...</p>
        ) : error ? (
          <p className="error-message">{error}</p>
        ) : orders.length === 0 ? (
          <div className="empty-products">
            <ShoppingBag size={35} />
            <h3>No orders found</h3>
            <p>Customer orders will appear here.</p>
          </div>
        ) : (
          <div className="products-table-wrapper">
            <table className="products-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Order Status</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td>#{order._id.slice(-8)}</td>

                    <td>{order.userId?.name || "Customer"}</td>

                    <td>{formatDate(order.createdAt)}</td>

                    <td>{order.items?.length || 0}</td>

                    <td>{formatPrice(order.totalAmount)}</td>

                    <td>
                      <span className="product-status">
                        {order.paymentStatus}
                      </span>
                    </td>

                    <td>
                      <select
                        value={order.orderStatus || order.status || ""} 
                        disabled={updatingOrder === order._id}
                        onChange={(e) =>
                          handleOrderStatus(order._id, e.target.value)
                        }
                      >
                        <option value="" disabled>
                          Select status
                        </option>
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>

                      {updatingOrder === order._id && (
                        <small> Updating...</small>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}