
import { useEffect, useState } from "react";
import api from "../api/api";

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/get-all-customers");
5
      setCustomers(response.data.data || []);
      setTotalCustomers(response.data.totalCustomers || 0);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load customers."
      );    
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <h1>Customers</h1>
          <p>View your registered customers.</p>
        </div>

        <button
          className="admin-edit-btn"
          onClick={fetchCustomers}
          disabled={loading}
        >
          Refresh Customers
        </button>
      </div>

      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <span>Total Customers</span>
          <h2>{totalCustomers}</h2>
        </div>
      </div>

      {error && <div className="admin-error">{error}</div>}

      {loading ? (
        <div className="admin-empty-state">
          <p>Loading customers...</p>
        </div>
      ) : customers.length === 0 ? (
        <div className="admin-empty-state">
          <h2>No Customers Found</h2>
          <p>Registered customers will appear here.</p>
        </div>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Email</th>
                <th>Role</th>
                <th>Registered Date</th>
              </tr>
            </thead>

            <tbody>
              {customers.map((customer) => (
                <tr key={customer._id}>
                  <td>
                    <strong>
                      {customer.username || "Unknown"}
                    </strong>
                  </td>

                  <td>{customer.email}</td>

                  <td>
                    <span className="admin-customer-role">
                      {customer.role}
                    </span>
                  </td>

                  <td>
                    {customer.createdAt
                      ? new Date(customer.createdAt).toLocaleDateString(
                          "en-IN"
                        )
                      : "N/A"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
