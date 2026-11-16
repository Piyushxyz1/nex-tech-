
import { useEffect, useState } from "react";
import { RefreshCw, Users } from "lucide-react";
import api from "../services/api";

export default function AllUsers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch customers using existing orders API
  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get("/admin/all-users");
      setCustomers(data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load customers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  return (
    <div className="dashboard-content">

      <div className="overview-heading">
        <div>
          <h1>Customers Management</h1>
          <p>View customers who have placed orders.</p>
        </div>

        <button
          className="add-product-btn"
          onClick={fetchCustomers}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="dashboard-panel">

        {loading ? (
          <p>Loading customers...</p>
        ) : error ? (
          <p className="error-message">{error}</p>
        ) : customers.length === 0 ? (
          <div className="empty-products">
            <Users size={35} />
            <h3>No customers found</h3>
            <p>Customers who place orders will appear here.</p>
          </div>
        ) : (
          <>
            <div className="overview-heading">
              <div>
                <h3>Total Customers</h3>
                <p>{customers.length} unique customers</p>
              </div>
            </div>

            <div className="products-table-wrapper">
              <table className="products-table">

                <thead>
                  <tr>
                    <th>Customer ID</th>
                    <th>Customer Name</th>
                    <th>Email Address</th>
                  </tr>
                </thead>

                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer._id}>
                      <td>
                        #{customer._id.slice(-8)}
                      </td>

                      <td>
                        {customer.name || "N/A"}
                      </td>

                      <td>
                        {customer.email || "N/A"}
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          </>
        )}

      </div>
    </div>
  );
}
