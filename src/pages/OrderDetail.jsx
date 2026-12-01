
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import orderApi from "../api/orderApi";
import "./OrderDetails.css";

export default function OrderDetails() {
  const { orderId } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [cancelMessage, setCancelMessage] = useState("");
  const [quantityLoading, setQuantityLoading] = useState("");
  const [quantityError, setQuantityError] = useState("");
  const [quantityMessage, setQuantityMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchOrder = async () => {
      try {
        const response = await orderApi.get(`/${orderId}`);

        if (isMounted) {
          setOrder(response.data.data);
          setError("");
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message || "Unable to load order details."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // Initial order fetch
    fetchOrder();

    // Socket.IO connection
    const token = localStorage.getItem("token");

    const socketURL = orderApi.defaults.baseURL.replace(
      /\/api\/v1\/order\/?$/,
      ""
    );

    let socket;

    if (token) {
      socket = io(socketURL, {
        auth: { token },
        transports: ["websocket", "polling"],
      });

      socket.on("connect", () => {
        console.log("Customer Order Socket Connected:", socket.id);
      });

      socket.on("connect_error", (err) => {
        console.error("Customer Socket Error:", err.message);
      });

      // Listen for order updates
      socket.on("orderUpdated", (data) => {
        if (String(data.orderId) === String(orderId)) {
          console.log("Customer Order Updated:", data);
          fetchOrder();
        }
      });
    }

    // Fallback polling
    const refreshInterval = setInterval(() => {
      fetchOrder();
    }, 30000);

    return () => {
      isMounted = false;
      clearInterval(refreshInterval);

      if (socket) {
        socket.disconnect();
      }
    };
  }, [orderId]);

  const handleCancelOrder = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    try {
      setCancelLoading(true);
      setCancelError("");
      setCancelMessage("");

      await orderApi.patch(`/cancel-order/${orderId}`);

      setOrder((previousOrder) => ({
        ...previousOrder,
        orderStatus: "Cancelled",
      }));

      setCancelMessage("Your order has been cancelled successfully.");
    } catch (err) {
      setCancelError(
        err.response?.data?.message || "Unable to cancel order."
      );
    } finally {
      setCancelLoading(false);
    }
  };

  const handleUpdateQuantity = async (item, newQuantity) => {
    if (newQuantity < 1) return;

    const productId =
      typeof item.productId === "object"
        ? item.productId?._id
        : item.productId;

    try {
      setQuantityLoading(productId);
      setQuantityError("");
      setQuantityMessage("");

      const response = await orderApi.patch(
        `/update-quantity/${orderId}`,
        {
          productId,
          quantity: newQuantity,
        }
      );

      setOrder(response.data.data);
      setQuantityMessage("Product quantity updated successfully!");
    } catch (err) {
      setQuantityError(
        err.response?.data?.message || "Unable to update quantity."
      );
    } finally {
      setQuantityLoading("");
    }
  };

  const trackingSteps = [
    "Placed",
    "Processing",
    "Shipped",
    "Delivered",
  ];

  const currentStep = trackingSteps.indexOf(order?.orderStatus);

  const isCancelled = order?.orderStatus === "Cancelled";

  if (loading) {
    return (
      <div className="order-details-state">
        <div className="order-loader"></div>
        <p>Loading order details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="order-details-state">
        <h2>Something went wrong</h2>
        <p>{error}</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="order-details-state">
        <h2>Order not found</h2>
      </div>
    );
  }

  return (
    <main className="order-details-page">
      <div className="order-details-container">
        <div className="order-details-heading">
          <div>
            <span className="order-details-eyebrow">YOUR PURCHASE</span>
            <h1>Order Details</h1>
            <p>Here is the information about your order.</p>
          </div>

          <span
            className={`order-details-status ${String(
              order.orderStatus || ""
            ).toLowerCase()}`}
          >
            {order.orderStatus || "Pending"}
          </span>

          {order.orderStatus === "Placed" && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleCancelOrder}
              disabled={cancelLoading}
            >
              {cancelLoading ? "Cancelling..." : "Cancel Order"}
            </button>
          )}

          {cancelMessage && (
            <p className="form-success">{cancelMessage}</p>
          )}

          {cancelError && (
            <p className="form-error">{cancelError}</p>
          )}
        </div>

        <section className="order-info-card">
          <div className="order-info-item">
            <span>Order ID</span>
            <strong>{order._id}</strong>
          </div>

          <div className="order-info-item">
            <span>Order Status</span>
            <strong>{order.orderStatus || "Pending"}</strong>
          </div>

          <div className="order-info-item">
            <span>Total Amount</span>
            <strong className="order-total">
              ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
            </strong>
          </div>
        </section>

        <section className="tracking-card">
          <h2>Order Tracking</h2>
          <p className="tracking-description">
            Follow your order journey from placement to delivery.
          </p>

          {isCancelled ? (
            <div className="tracking-cancelled">
              <h3>Order Cancelled</h3>
              <p>This order has been cancelled.</p>
            </div>
          ) : (
            <div className="tracking-timeline">
              {trackingSteps.map((step, index) => {
                const completed = index <= currentStep;

                return (
                  <div
                    className={`tracking-step ${
                      completed ? "completed" : ""
                    }`}
                    key={step}
                  >
                    <div className="tracking-marker">
                      {completed ? "✓" : index + 1}
                    </div>

                    <div className="tracking-step-info">
                      <h3>{step}</h3>
                      <p>
                        {completed
                          ? "Completed"
                          : "Waiting for previous step"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Ordered Products */}
        <section className="order-items-card">
          <h2>Ordered Products</h2>

          {quantityError && (
            <p className="form-error">{quantityError}</p>
          )}

          {quantityMessage && (
            <p className="form-success">{quantityMessage}</p>
          )}

          {(order.items || []).map((item, index) => {
            const productId =
              typeof item.productId === "object"
                ? item.productId?._id
                : item.productId;

            const canEditQuantity =
              order.orderStatus === "Placed" &&
              order.paymentMethod === "COD";

            const isUpdating = quantityLoading === productId;

            return (
              <div className="order-detail-product" key={index}>
                <img
                  src={item.image || item.productId?.image}
                  alt={
                    item.name ||
                    item.productId?.name ||
                    "Product"
                  }
                />

                <div className="order-detail-product-info">
                  <h3>
                    {item.name || item.productId?.name || "Product"}
                  </h3>

                  <p>
                    Price: ₹
                    {Number(item.price || 0).toLocaleString("en-IN")}
                  </p>

                  <p>Quantity: {item.quantity}</p>

                  {canEditQuantity && (
                    <div className="quantity-edit-controls">
                      <button
                        type="button"
                        className="quantity-edit-btn"
                        disabled={isUpdating || item.quantity <= 1}
                        onClick={() =>
                          handleUpdateQuantity(
                            item,
                            item.quantity - 1
                          )
                        }
                      >
                        −
                      </button>

                      <strong>{item.quantity}</strong>

                      <button
                        type="button"
                        className="quantity-edit-btn"
                        disabled={isUpdating}
                        onClick={() =>
                          handleUpdateQuantity(
                            item,
                            item.quantity + 1
                          )
                        }
                      >
                        +
                      </button>

                      {isUpdating && <span>Updating...</span>}
                    </div>
                  )}
                </div>

                <strong>
                  ₹
                  {(
                    Number(item.price || 0) *
                    Number(item.quantity || 0)
                  ).toLocaleString("en-IN")}
                </strong>
              </div>
            );
          })}
        </section>

        {/* Shipping Address */}
        <section className="order-extra-card">
          <h2>Delivery Address</h2>

          <div className="order-address">
            <strong>{order.shippingAddress?.fullName}</strong>
            <p>{order.shippingAddress?.phone}</p>
            <p>{order.shippingAddress?.address}</p>
            <p>
              {order.shippingAddress?.city},{" "}
              {order.shippingAddress?.state} -{" "}
              {order.shippingAddress?.pincode}
            </p>
          </div>
        </section>

        {/* Payment Information */}
        <section className="order-extra-card">
          <h2>Payment Information</h2>

          <div className="order-payment-row">
            <span>Payment Method</span>
            <strong>{order.paymentMethod || "COD"}</strong>
          </div>

          <div className="order-payment-row">
            <span>Payment Status</span>
            <strong>{order.paymentStatus || "Pending"}</strong>
          </div>

          <div className="order-payment-row">
            <span>Subtotal</span>
            <strong>
              ₹{Number(order.subtotal || 0).toLocaleString("en-IN")}
            </strong>
          </div>

          <div className="order-payment-row">
            <span>Shipping Fee</span>
            <strong>
              ₹{Number(order.shippingFee || 0).toLocaleString("en-IN")}
            </strong>
          </div>

          <div className="order-payment-row order-payment-total">
            <span>Total Amount</span>
            <strong>
              ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
            </strong>
          </div>
        </section>

        <div className="order-details-bottom">
          <div>
            <h3>Thank you for shopping with Shopora!</h3>
            <p>
              You can check your order information here whenever you need it.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
