
import { useEffect, useState } from "react";
import { io } from "socket.io-client";

import productApi from "../api/productApi";
import orderApi from "../api/orderApi";
import userApi from "../api/api";

const formatPrice = (price) =>
  `₹${Number(price || 0).toLocaleString("en-IN")}`;

const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString("en-IN") : "N/A";

const statuses = [
  "Placed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    products: 0,
    orders: 0,
    customers: 0,
    revenue: 0,
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [statusCounts, setStatusCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [socketStatus, setSocketStatus] = useState("Connecting...");

  useEffect(() => {
    let isMounted = true;

    const fetchDashboardData = async (showLoader = false) => {
      try {
        if (showLoader && isMounted) {
          setLoading(true);
        }

        if (isMounted) {
          setError("");
        }

        const [
          productsResponse,
          ordersResponse,
          customersResponse,
        ] = await Promise.all([
          productApi.get("/get-all-products"),
          orderApi.get("/get-all-orders"),
          userApi.get("/get-all-customers"),
        ]);

        const products =
          productsResponse.data.products ||
          productsResponse.data.data ||
          [];

        const orders = ordersResponse.data.data || [];
        const customers = customersResponse.data.data || [];

        const deliveredOrders = orders.filter(
          (order) => order.orderStatus === "Delivered"
        );

        const revenue = deliveredOrders.reduce(
          (total, order) =>
            total + Number(order.totalAmount || 0),
          0
        );

        const counts = {};

        statuses.forEach((status) => {
          counts[status] = orders.filter(
            (order) => order.orderStatus === status
          ).length;
        });

        const sortedOrders = [...orders].sort(
          (a, b) =>
            new Date(b.createdAt || 0) -
            new Date(a.createdAt || 0)
        );

        if (!isMounted) return;

        setStats({
          products: products.length,
          orders: orders.length,
          customers: customers.length,
          revenue,
        });

        setStatusCounts(counts);
        setRecentOrders(sortedOrders.slice(0, 5));
      } catch (error) {
        if (isMounted) {
          setError(
            error.response?.data?.message ||
              "Dashboard data could not be loaded."
          );
        }
      } finally {
        if (isMounted && showLoader) {
          setLoading(false);
        }
      }
    };

    fetchDashboardData(true);

    const socketURL = orderApi.defaults.baseURL.replace(
      /\/api\/v1\/order\/?$/,
      ""
    );

    const token = localStorage.getItem("token");

    if (!token) {
      setSocketStatus("Login required");

      return () => {
        isMounted = false;
      };
    }

    const socket = io(socketURL, {
      auth: {
        token,
      },
      transports: ["websocket", "polling"],
    });

    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
      setSocketStatus("Connected");
    });

    socket.on("connect_error", (err) => {
      console.error("Socket connection error:", err.message);
      setSocketStatus("Connection failed");
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected");
      setSocketStatus("Disconnected");
    });

    // New order notification
    socket.on("newOrder", (data) => {
      console.log("New order notification:", data);

      const newNotification = {
        id: `${data.orderId}-${Date.now()}`,
        message: data.message || "New order received!",
        orderId: data.orderId,
        totalAmount: data.totalAmount,
        createdAt: data.createdAt || new Date().toISOString(),
      };

      setNotifications((previous) => [
        newNotification,
        ...previous,
      ]);

      fetchDashboardData(false);
    });

    // Order quantity or details updated
    socket.on("orderUpdated", (data) => {
      console.log("Order updated notification:", data);

      const newNotification = {
        id: `${data.orderId}-${Date.now()}`,
        message: data.message || "Customer updated order quantity",
        orderId: data.orderId,
        totalAmount: data.totalAmount,
        createdAt: new Date().toISOString(),
      };

      setNotifications((previous) => [
        newNotification,
        ...previous,
      ]);

      // Refresh dashboard automatically
      fetchDashboardData(false);
    });

    return () => {
      isMounted = false;
      socket.disconnect();
    };
  }, []);

  const clearNotifications = () => {
    setNotifications([]);
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to your Shopora store management.</p>
        </div>

        <div style={{ position: "relative" }}>
          <button
            type="button"
            onClick={() =>
              setShowNotifications((previous) => !previous)
            }
            style={{
              position: "relative",
              padding: "12px 16px",
              border: "1px solid #e5e7eb",
              borderRadius: "10px",
              background: "#fff",
              cursor: "pointer",
              fontSize: "20px",
            }}
            aria-label="Notifications"
          >
            🔔

            {notifications.length > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "-7px",
                  right: "-7px",
                  background: "#e53935",
                  color: "#fff",
                  borderRadius: "50%",
                  minWidth: "20px",
                  height: "20px",
                  fontSize: "11px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "2px",
                }}
              >
                {notifications.length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div
              style={{
                position: "absolute",
                top: "50px",
                right: "0",
                width: "320px",
                maxWidth: "85vw",
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: "12px",
                boxShadow: "0 8px 25px rgba(0,0,0,0.12)",
                zIndex: 1000,
                padding: "16px",
                color: "#222",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "10px",
                  marginBottom: "12px",
                }}
              >
                <h3 style={{ margin: 0 }}>Notifications</h3>

                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={clearNotifications}
                    style={{
                      border: "none",
                      background: "transparent",
                      color: "#777",
                      cursor: "pointer",
                      fontSize: "12px",
                    }}
                  >
                    Clear all
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <p
                  style={{
                    color: "#777",
                    fontSize: "14px",
                    margin: "18px 0",
                  }}
                >
                  No new notifications.
                </p>
              ) : (
                <div
                  style={{
                    maxHeight: "300px",
                    overflowY: "auto",
                  }}
                >
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      style={{
                        padding: "12px 0",
                        borderBottom: "1px solid #eee",
                      }}
                    >
                      <strong style={{ fontSize: "14px" }}>
                        🛍️ {notification.message}
                      </strong>

                      <p
                        style={{
                          fontSize: "13px",
                          margin: "6px 0",
                          color: "#555",
                        }}
                      >
                        Order ID: #
                        {notification.orderId
                          ?.slice(-8)
                          .toUpperCase()}
                      </p>

                      <p
                        style={{
                          fontSize: "13px",
                          margin: "4px 0",
                          color: "#555",
                        }}
                      >
                        Amount: {formatPrice(notification.totalAmount)}
                      </p>

                      <p
                        style={{
                          fontSize: "11px",
                          margin: "4px 0",
                          color: "#999",
                        }}
                      >
                        {formatDate(notification.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <p style={{ fontSize: "12px", color: "#777" }}>
        Live notifications: {socketStatus}
      </p>

      {error && <p className="admin-error">{error}</p>}

      <div className="admin-stats">
        <div className="admin-stat-card">
          <span>Total Products</span>
          <h2>{loading ? "..." : stats.products}</h2>
          <p>Your store inventory</p>
        </div>

        <div className="admin-stat-card">
          <span>Total Orders</span>
          <h2>{loading ? "..." : stats.orders}</h2>
          <p>Customer purchases</p>
        </div>

        <div className="admin-stat-card">
          <span>Total Customers</span>
          <h2>{loading ? "..." : stats.customers}</h2>
          <p>Registered customers</p>
        </div>

        <div className="admin-stat-card">
          <span>Total Revenue</span>
          <h2>
            {loading ? "..." : formatPrice(stats.revenue)}
          </h2>
          <p>Delivered orders only</p>
        </div>
      </div>

      <div className="admin-welcome-card">
        <h2>Welcome to Shopora Admin</h2>
        <p>
          Manage products, track customer orders and monitor your
          store from one place.
        </p>
      </div>

      <div className="admin-dashboard-section">
        <h2>Order Status Overview</h2>

        <div className="admin-status-grid">
          {statuses.map((status) => (
            <div className="admin-status-card" key={status}>
              <span>{status}</span>
              <h3>
                {loading ? "..." : statusCounts[status] || 0}
              </h3>
            </div>
          ))}
        </div>
      </div>

      <div className="admin-dashboard-section">
        <h2>Recent Orders</h2>

        {loading ? (
          <div className="admin-empty-state">
            <p>Loading recent orders...</p>
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="admin-empty-state">
            <p>No orders available yet.</p>
          </div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td>
                      #{order._id.slice(-8).toUpperCase()}
                    </td>
                    <td>
                      {order.userId?.username || "Unknown"}
                    </td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>{formatPrice(order.totalAmount)}</td>
                    <td>{order.orderStatus}</td>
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
