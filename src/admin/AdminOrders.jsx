
import { useCallback, useEffect, useState } from "react";
import orderApi from "../api/orderApi";
import { io } from "socket.io-client";

const statuses = [
  "Placed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const formatPrice = (price) =>
  `₹${Number(price || 0).toLocaleString("en-IN")}`;

const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString("en-IN") : "N/A";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [paymentUpdatingId, setPaymentUpdatingId] = useState(null);

  // Fetch latest orders
  const fetchOrders = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      setError("");

      const response = await orderApi.get("/get-all-orders");

      setOrders(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load orders."
      );
    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  // Initial fetch + Socket.IO connection
  useEffect(() => {
    fetchOrders();

    const token = localStorage.getItem("token");

    if (!token) {
      console.error("Admin socket: Authentication token not found.");
      return;
    }

    const socketURL = orderApi.defaults.baseURL.replace(
      /\/api\/v1\/order\/?$/,
      ""
    );

    const socket = io(socketURL, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    socket.on("connect", () => {
      console.log("Admin Orders Socket Connected:", socket.id);
    });

    socket.on("connect_error", (err) => {
      console.error("Admin Orders Socket Error:", err.message);
    });

    // Customer changes quantity or order gets updated
    socket.on("orderUpdated", (data) => {
      console.log("Order Updated:", data);
      fetchOrders(false);
    });

    // New customer order
    socket.on("newOrder", () => {
      console.log("New Order Received");
      fetchOrders(false);
    });

    return () => {
      socket.disconnect();
    };
  }, [fetchOrders]);

  const handleStatusChange = async (orderId, orderStatus) => {
    try {
      setUpdatingId(orderId);
      setError("");

      const response = await orderApi.patch(
        `/update-order-status/${orderId}`,
        { orderStatus }
      );

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? { ...order, ...response.data.data }
            : order
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update order status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleUPIVerification = async (orderId, paymentStatus) => {
    const confirmed = window.confirm(
      `Are you sure you want to mark this UPI payment as ${paymentStatus}?`
    );

    if (!confirmed) return;

    try {
      setPaymentUpdatingId(orderId);
      setError("");

      const response = await orderApi.patch(
        `/verify-upi-payment/${orderId}`,
        { paymentStatus }
      );

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? { ...order, ...response.data.data }
            : order
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to verify UPI payment."
      );
    } finally {
      setPaymentUpdatingId(null);
    }
  };

  const getShippingAddress = (address) => {
    if (!address) return "Address not available";

    return [
      address.address,
      address.city,
      address.state,
      address.pincode,
    ]
      .filter(Boolean)
      .join(", ");
  };

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <h1>Orders</h1>
          <p>View and manage all customer orders.</p>
        </div>

        <button
          type="button"
          className="admin-edit-btn"
          onClick={() => fetchOrders()}
          disabled={loading}
        >
          Refresh Orders
        </button>
      </div>

      {error && <div className="admin-error">{error}</div>}

      {loading ? (
        <div className="admin-empty-state">
          <p>Loading orders...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="admin-empty-state">
          <h2>No Orders Found</h2>
          <p>Customer orders will appear here.</p>
        </div>
      ) : (
        <div className="admin-orders-list">
          {orders.map((order) => (
            <div className="admin-order-card" key={order._id}>
              <div className="admin-order-top">
                <div>
                  <h3>
                    Order #{order._id.slice(-8).toUpperCase()}
                  </h3>
                  <p>Placed on {formatDate(order.createdAt)}</p>
                </div>

                <span className="admin-order-total">
                  {formatPrice(order.totalAmount)}
                </span>
              </div>

              <div className="admin-order-info">
                <div>
                  <strong>Customer</strong>
                  <p>{order.userId?.username || "Unknown"}</p>
                  <p>{order.userId?.email || "No email"}</p>
                </div>

                <div>
                  <strong>Shipping Address</strong>
                  <p>{order.shippingAddress?.fullName || ""}</p>
                  <p>{getShippingAddress(order.shippingAddress)}</p>
                  <p>{order.shippingAddress?.phone || ""}</p>
                </div>

                <div>
                  <strong>Payment</strong>
                  <p>{order.paymentMethod || "N/A"}</p>
                  <p>
                    Payment Status: {order.paymentStatus || "N/A"}
                  </p>
                </div>
              </div>

              {order.paymentMethod === "UPI" && (
                <div className="admin-order-items">
                  <strong>UPI Payment Details</strong>

                  <p>
                    Transaction ID:{" "}
                    {order.paymentDetails?.upiTransactionId || "Not provided"}
                  </p>

                  <p>
                    Submitted on:{" "}
                    {formatDate(order.paymentDetails?.submittedAt)}
                  </p>

                  {order.paymentStatus === "Verification Pending" && (
                    <div className="admin-order-bottom">
                      <div>
                        <strong>Verify Payment</strong>

                        <div className="admin-order-actions">
                          <button
                            type="button"
                            className="admin-edit-btn"
                            disabled={paymentUpdatingId === order._id}
                            onClick={() =>
                              handleUPIVerification(order._id, "Paid")
                            }
                          >
                            {paymentUpdatingId === order._id
                              ? "Updating..."
                              : "Mark as Paid"}
                          </button>

                          <button
                            type="button"
                            className="admin-edit-btn"
                            disabled={paymentUpdatingId === order._id}
                            onClick={() =>
                              handleUPIVerification(order._id, "Failed")
                            }
                          >
                            Mark as Failed
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {order.paymentDetails?.verifiedAt && (
                    <p>
                      Verified on:{" "}
                      {formatDate(order.paymentDetails.verifiedAt)}
                    </p>
                  )}
                </div>
              )}

              <div className="admin-order-items">
                <strong>Ordered Items</strong>

                {order.items?.map((item, index) => {
                  const product =
                    item.productId && typeof item.productId === "object"
                      ? item.productId
                      : null;

                  return (
                    <div
                      className="admin-order-item"
                      key={item._id || index}
                    >
                      <span>
                        {product?.name ||
                          item.productName ||
                          item.name ||
                          "Product"}
                      </span>

                      <span>Qty: {item.quantity}</span>

                      <span>
                        {formatPrice(
                          item.price * item.quantity || item.price
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="admin-order-bottom">
                <div>
                  <strong>Order Status</strong>

                  <select
                    value={order.orderStatus}
                    onChange={(event) =>
                      handleStatusChange(order._id, event.target.value)
                    }
                    disabled={
                      updatingId === order._id ||
                      order.orderStatus === "Cancelled"
                    }
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>

                  {updatingId === order._id && (
                    <small>Updating...</small>
                  )}
                </div>

                <span>{order.items?.length || 0} item(s)</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
