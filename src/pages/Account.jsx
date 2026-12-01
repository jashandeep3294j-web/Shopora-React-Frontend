import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/api";
import { useEffect } from "react";
import {
  Heart,
  Package,
  UserRound,
  LogOut,
  MapPin,
  CheckCircle2,
} from "lucide-react";
import Layout from "../components/Layout";
import ProductCard, { money } from "../components/ProductCard";
import { useShop } from "../context/ShopContext";
import orderApi from "../api/orderApi";

export function Wishlist() {
  const { wishlist } = useShop();
  return (
    <Layout>
      <section className="page-width content-page">
        <div className="breadcrumb">Home / Wishlist</div>
        <span className="eyebrow">SAVED FOR LATER</span>
        <h1>
          Your wishlist{" "}
          <span className="heading-count">({wishlist.length})</span>
        </h1>
        {wishlist.length ? (
          <div className="product-grid account-product-grid">
            {wishlist.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Heart size={42} />
            <h2>Your wishlist is waiting</h2>
            <p>Tap the heart on any product to save it here.</p>
            <Link to="/shop" className="btn btn-dark">
              Find your favourites
            </Link>
          </div>
        )}
      </section>
    </Layout>
  );
}

export function Profile() {
  const { user, setUser } = useShop();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/get-my-profile");
        const profile = response.data.data;

        setName(profile.username || "");
        setEmail(profile.email || "");

        setUser((previousUser) => ({
          ...previousUser,
          name: profile.username || "",
          email: profile.email || "",
        }));
      } catch (err) {
        setError(err.response?.data?.message || "Profile is not loading.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [setUser]);

  const submit = async (e) => {
    e.preventDefault();
    setSaved(false);
    setError("");
    setSaving(true);

    try {
      const response = await api.patch("/update-profile", {
        username: name.trim(),
        email: email.trim(),
      });

      const profile = response.data.data;

      setName(profile.username || "");
      setEmail(profile.email || "");

      setUser((previousUser) => ({
        ...previousUser,
        name: profile.username || "",
        email: profile.email || "",
      }));

      setSaved(true);
    } catch (err) {
      setError(err.response?.data?.message || "Profile not update.");
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <Layout>
        <section className="page-width content-page empty-state">
          <Package size={42} />
          <h2>Please login to view your orders</h2>
          <p>Your orders will appear here after you sign in.</p>
          <button className="btn btn-dark" onClick={() => navigate("/login")}>
            Login
          </button>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="page-width content-page">
        <div className="breadcrumb">Home / My account</div>
        <div className="profile-layout">
          <aside className="account-sidebar">
            <div className="account-avatar">
              {(user?.name || "G").charAt(0).toUpperCase()}
            </div>
            <h3>{user?.name || "Guest shopper"}</h3>
            <p>{user?.email || "Not signed in"}</p>
            <Link to="/profile" className="side-link active">
              <UserRound /> My profile
            </Link>
            <Link to="/orders" className="side-link">
              <Package /> My orders
            </Link>
            <Link to="/wishlist" className="side-link">
              <Heart /> Wishlist
            </Link>

            <button
              className="side-link"
              onClick={() => {
                localStorage.removeItem("token");
                sessionStorage.removeItem("token");
                setUser(null);
                navigate("/login");
              }}
            >
              <LogOut /> Log out
            </button>
          </aside>

          <div className="profile-form-card">
            <span className="eyebrow">YOUR SHOPORA ACCOUNT</span>

            <h1>My profile</h1>
            {loading && <p>Profile loading...</p>}
            {error && <p className="form-error">{error}</p>}

            <p className="muted">
              View and manage your Shopora account details.
            </p>
            <form className="auth-form" onSubmit={submit}>
              <label>
                Full name
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>

              <label>
                Email address
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <label>
                Delivery address
                <input placeholder="Add an address (demo only)" />
              </label>
              <button className="btn btn-dark" disabled={saving}>
                {saving ? "Saving..." : "Save changes"}
              </button>
              {saved && (
                <p className="form-success">
                  <CheckCircle2 size={16} /> Profile saved in this browser.
                </p>
              )}
            </form>
          </div>
        </div>
      </section>
    </Layout>
  );
}

export function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [shippingForm, setShippingForm] = useState({
    fullName: "",
    phone: "",
    pincode: "",
    address: "",
    city: "",
    state: "",
  });
  const [updating, setUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState("");
  const [updateError, setUpdateError] = useState("");
  const { user } = useShop();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      if (!user || !token) {
        setOrders([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await orderApi.get("/my-orders");

        if (response.data.success) {
          setOrders(response.data.data || []);
        } else {
          setError(response.data.message || "Unable to fetch orders.");
        }
      } catch (err) {
        setOrders([]);
        setError(err.response?.data?.message || "Unable to load your orders.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user]);

  const cancelOrder = async (orderId) => {
    try {
      await orderApi.patch(`/cancel-order/${orderId}`);

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? { ...order, orderStatus: "Cancelled" }
            : order,
        ),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Unable to cancel order.");
    }
  };

  const startEditingOrder = (order) => {
    const shipping = order.shippingAddress || {};

    setShippingForm({
      fullName: shipping.fullName || "",
      phone: shipping.phone || "",
      pincode: shipping.pincode || "",
      address: shipping.address || "",
      city: shipping.city || "",
      state: shipping.state || "",
    });

    setEditingOrderId(order._id);
    setUpdateMessage("");
    setUpdateError("");
  };

  const handleShippingChange = (e) => {
    const { name, value } = e.target;

    setShippingForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleUpdateOrder = async (e) => {
    e.preventDefault();

    if (!editingOrderId) return;

    try {
      setUpdating(true);
      setUpdateError("");
      setUpdateMessage("");

      const response = await orderApi.patch(
        `/update-order/${editingOrderId}`,
        shippingForm,
      );

      const updatedOrder = response.data.data;

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === editingOrderId ? updatedOrder : order,
        ),
      );

      setEditingOrderId(null);
      setUpdateMessage("Shipping details updated successfully!");
    } catch (err) {
      setUpdateError(
        err.response?.data?.message || "Unable to update shipping details.",
      );
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Layout>
      <section className="page-width content-page">
        <div className="breadcrumb">Home / My orders</div>

        <span className="eyebrow">YOUR SHOPPING STORY</span>
        <h1>
          My orders <span className="heading-count">({orders.length})</span>
        </h1>

        {loading ? (
          <p>Loading your orders...</p>
        ) : error ? (
          <div className="empty-state">
            <Package size={42} />
            <h2>Unable to load orders</h2>
            <p>{error}</p>
          </div>
        ) : orders.length > 0 ? (
          <div className="order-list">
            {orders.map((order) => {
              const shipping = order.shippingAddress || {};

              return (
                <article className="order-card" key={order._id}>
                  <div className="order-card-header">
                    <div>
                      <b>Order #{order._id}</b>
                      <p className="muted">
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <span className="order-status">{order.orderStatus}</span>
                  </div>

                  <div className="order-products">
                    {(order.items || []).map((item, index) => {
                      const product = item.productId || {};

                      return (
                        <div
                          className="order-product"
                          key={product._id || index}
                        >
                          <img
                            src={item.image || product.image}
                            alt={item.name || product.name || "Product"}
                          />

                          <div>
                            <b>{item.name || product.name}</b>
                            <p className="muted">Quantity: {item.quantity}</p>
                          </div>

                          <b>
                            {money(
                              Number(item.price || product.price || 0) *
                                Number(item.quantity || 0),
                            )}
                          </b>
                        </div>
                      );
                    })}
                  </div>

                  <div className="order-delivery">
                    <h3>Delivery address</h3>
                    <p>{shipping.fullName}</p>
                    <p>{shipping.phone}</p>
                    <p>
                      {shipping.address}, {shipping.city}, {shipping.state} -{" "}
                      {shipping.pincode}
                    </p>
                  </div>
{/* ////////////////////////////////// */}
                  <div className="order-track-actions">
                    <Link to={`/order/${order._id}`} className="btn btn-dark">
                      View Details / Track Order
                    </Link>
                  </div>

                  {order.orderStatus === "Placed" && (
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ backgroundColor: "#111827", color: "white" }}
                      onClick={() => startEditingOrder(order)}
                    >
                      Edit Shipping Details
                    </button>
                  )}

                  {editingOrderId === order._id && (
                    <form
                      className="order-shipping-form"
                      onSubmit={handleUpdateOrder}
                    >
                      <h3>Edit Shipping Details</h3>

                      <label>
                        Full Name
                        <input
                          name="fullName"
                          value={shippingForm.fullName}
                          onChange={handleShippingChange}
                          required
                        />
                      </label>

                      <label>
                        Phone
                        <input
                          name="phone"
                          value={shippingForm.phone}
                          onChange={handleShippingChange}
                          required
                        />
                      </label>

                      <label>
                        Pincode
                        <input
                          name="pincode"
                          value={shippingForm.pincode}
                          onChange={handleShippingChange}
                          required
                        />
                      </label>

                      <label>
                        Address
                        <input
                          name="address"
                          value={shippingForm.address}
                          onChange={handleShippingChange}
                          required
                        />
                      </label>

                      <label>
                        City
                        <input
                          name="city"
                          value={shippingForm.city}
                          onChange={handleShippingChange}
                          required
                        />
                      </label>

                      <label>
                        State
                        <input
                          name="state"
                          value={shippingForm.state}
                          onChange={handleShippingChange}
                          required
                        />
                      </label>

                      <button
                        type="submit"
                        className="btn btn-dark"
                        disabled={updating}
                      >
                        {updating ? "Updating..." : "Save Changes"}
                      </button>

                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => setEditingOrderId(null)}
                        disabled={updating}
                      >
                        Cancel
                      </button>

                      {updateError && (
                        <p className="form-error">{updateError}</p>
                      )}
                    </form>
                  )}

                  <div className="order-footer">
                    <div>
                      <p>Payment: {order.paymentMethod || "COD"}</p>
                      <p>Payment status: {order.paymentStatus || "Pending"}</p>
                    </div>

                    <div>
                      <span>Total amount</span>
                      <h3>{money(order.totalAmount || 0)}</h3>
                    </div>
                  </div>

                  {order.orderStatus === "Placed" && (
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => cancelOrder(order._id)}
                      style={{ backgroundColor: "#111827", color: "white" }}
                    >
                      Cancel Order
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <Package size={42} />
            <h2>No orders yet</h2>
            <p>Your orders will show up here after checkout.</p>

            <Link to="/shop" className="btn btn-dark">
              Start shopping
            </Link>
          </div>
        )}
      </section>
    </Layout>
  );
}

export function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <Layout>
      <section className="page-width content-page contact-page">
        <span className="eyebrow">WE’RE HERE FOR YOU</span>
        <h1>Let’s talk.</h1>
        <p className="muted">
          Questions, feedback or just saying hello? Send us a demo message.
        </p>
        <form
          className="contact-card auth-form"
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
        >
          <label>
            Your name
            <input required placeholder="Your name" />
          </label>
          <label>
            Email address
            <input required type="email" placeholder="you@example.com" />
          </label>
          <label>
            What’s on your mind?
            <textarea required rows="5" placeholder="Write your message..." />
          </label>
          <button className="btn btn-dark">Send message</button>
          {sent && (
            <p className="form-success">
              <CheckCircle2 size={16} /> Message checked in demo mode. It was
              not sent to a server.
            </p>
          )}
        </form>
      </section>
    </Layout>
  );
}
