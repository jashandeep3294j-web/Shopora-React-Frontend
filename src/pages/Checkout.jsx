
import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, LockKeyhole } from "lucide-react";
import Layout from "../components/Layout";
import { useShop } from "../context/ShopContext";
import { money } from "../components/ProductCard";
import orderApi from "../api/orderApi";

function DemoQR() {
  return (
    <div className="demo-qr-wrapper">
      <svg
        viewBox="0 0 180 180"
        width="180"
        height="180"
        role="img"
        aria-label="Decorative demo QR illustration, not scannable"
      >
        <rect width="180" height="180" fill="#fff" />
        <g fill="#17233c">
          <path d="M10 10h50v50H10z M18 18v34h34V18z M25 25h20v20H25z" />
          <path d="M120 10h50v50h-50z M128 18v34h34V18z M135 25h20v20h-20z" />
          <path d="M10 120h50v50H10z M18 128v34h34v-34z M25 135h20v20H25z" />
          <path d="M70 10h10v10H70z M90 10h10v20H90z M70 35h15v10H70z M95 40h10v15H95z" />
          <path d="M70 65h10v15H70z M90 65h20v10H90z M115 75h10v10h-10z" />
          <path d="M65 90h15v10H65z M85 85h10v20H85z M105 95h15v10h-15z" />
          <path d="M130 70h10v20h-10z M150 70h15v10h-15z M130 100h15v10h-15z" />
          <path d="M70 115h10v15H70z M90 115h15v10H90z M110 120h10v15h-10z" />
          <path d="M70 145h15v10H70z M95 140h10v20H95z M115 150h15v10h-15z" />
          <path d="M140 125h10v10h-10z M155 140h10v20h-10z M135 160h10v10h-10z" />
        </g>
      </svg>

      <strong>DEMO QR</strong>
      <small>Not scannable · No real payment</small>
    </div>
  );
}

export default function Checkout() {
  const { cart, subtotal, setCart, user } = useShop();

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [upiTransactionId, setUpiTransactionId] = useState("");

  const [placed, setPlaced] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const shipping = subtotal === 0 || subtotal >= 999 ? 0 : 50;

  const submit = async (e) => {
    e.preventDefault();

    if (!cart.length || loading) return;

    if (
      paymentMethod === "UPI" &&
      !upiTransactionId.trim()
    ) {
      setError("Please enter a demo transaction ID.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const orderData = {
        fullName: name,
        phone,
        address,
        city,
        state,
        pincode,
        paymentMethod,
        ...(paymentMethod === "UPI" && {
          upiTransactionId: upiTransactionId.trim(),
        }),
      };

      const response = await orderApi.post(
        "/place-order",
        orderData
      );

      if (response.data.success) {
        const newOrderId = response.data.data._id;

        setCart([]);
        setOrderId(newOrderId);
        setPlaced(true);
      } else {
        setError(
          response.data.message || "Unable to place order."
        );
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to place order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (placed) {
    return (
      <Layout>
        <section className="page-width success-page">
          <div className="success-icon">
            <CheckCircle2 size={42} />
          </div>

          <span className="eyebrow">ORDER CONFIRMED</span>

          <h1>That’s a good choice!</h1>

          <p>
            Your order <b>#{orderId}</b> has been placed successfully.
          </p>

          <p className="muted">
            {paymentMethod === "UPI"
              ? "Demo UPI order submitted. Payment is not real and is awaiting verification."
              : "Your payment method is Cash on Delivery."}
          </p>

          <div className="success-actions">
            <Link to="/orders" className="btn btn-dark">
              View my orders
            </Link>

            <Link to="/shop" className="btn btn-outline">
              Keep exploring
            </Link>
          </div>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="page-width content-page">
        <div className="breadcrumb">
          Home / Cart / Checkout
        </div>

        <span className="eyebrow">ALMOST YOURS</span>
        <h1>Checkout</h1>

        {!cart.length ? (
          <div className="empty-state">
            <h2>Your bag is empty</h2>

            <Link className="btn btn-dark" to="/shop">
              Shop now
            </Link>
          </div>
        ) : (
          <div className="checkout-layout">
            <form
              className="checkout-form auth-form"
              onSubmit={submit}
            >
              <div className="checkout-step">
                <span>1</span>

                <div>
                  <h2>Delivery details</h2>
                  <p className="muted">
                    Where should we send your finds?
                  </p>
                </div>
              </div>

              <label>
                Full name
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                />
              </label>

              <div className="two-fields">
                <label>
                  State
                  <input
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="Your state"
                  />
                </label>

                <label>
                  Phone number
                  <input
                    required
                    type="tel"
                    pattern="[0-9]{10}"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit number"
                  />
                </label>
              </div>

              <label>
                Address
                <input
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House no., street, area"
                />
              </label>

              <div className="two-fields">
                <label>
                  City
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                  />
                </label>

                <label>
                  PIN code
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="6-digit PIN"
                  />
                </label>
              </div>

              <div className="checkout-step">
                <span>2</span>

                <div>
                  <h2>Payment method</h2>
                  <p className="muted">
                    Select your payment method.
                  </p>
                </div>
              </div>

              <label className="payment-option">
                <input
                  type="radio"
                  name="payment"
                  value="COD"
                  checked={paymentMethod === "COD"}
                  onChange={() => setPaymentMethod("COD")}
                />

                <span>
                  <b>Cash on delivery</b>
                  <small>Pay when your order arrives</small>
                </span>
              </label>

              <label className="payment-option">
                <input
                  type="radio"
                  name="payment"
                  value="UPI"
                  checked={paymentMethod === "UPI"}
                  onChange={() => setPaymentMethod("UPI")}
                />

                <span>
                  <b>UPI Payment (Demo)</b>
                  <small>Google Pay · PhonePe · Paytm</small>
                </span>
              </label>

              {paymentMethod === "UPI" && (
                <div className="demo-upi-box">
                  <h3>Shopora Demo UPI</h3>

                  <DemoQR />

                  <p className="demo-warning">
                    This is a sample QR illustration only. It
                    cannot be scanned and does not accept real
                    payments.
                  </p>

                  <label>
                    Demo Transaction ID
                    <input
                      type="text"
                      value={upiTransactionId}
                      onChange={(e) =>
                        setUpiTransactionId(e.target.value)
                      }
                      placeholder="Example: DEMO123456"
                      required={paymentMethod === "UPI"}
                    />
                  </label>
                </div>
              )}

              {error && (
                <p className="error-message">{error}</p>
              )}

              <button
                type="submit"
                className="btn btn-dark full-btn"
                disabled={loading}
              >
                <LockKeyhole size={16} />

                {loading ? "Placing Order..." : "Place Order"}
              </button>

              <p className="demo-note">
                {paymentMethod === "UPI"
                  ? "Demo mode only. No real payment will be processed."
                  : "Payment will be collected when your order arrives."}
              </p>
            </form>

            <aside className="summary-card">
              <h2>Your order</h2>

              {cart.map((i) => (
                <div className="checkout-item" key={i.id}>
                  <img src={i.image} alt={i.name} />

                  <span>
                    {i.name}
                    <small>Qty: {i.qty}</small>
                  </span>

                  <b>{money(i.price * i.qty)}</b>
                </div>
              ))}

              <div>
                <span>Subtotal</span>
                <b>{money(subtotal)}</b>
              </div>

              <div>
                <span>Delivery</span>
                <b>
                  {shipping === 0 ? "FREE" : money(shipping)}
                </b>
              </div>

              <div className="summary-total">
                <span>Total</span>
                <b>{money(subtotal + shipping)}</b>
              </div>
            </aside>
          </div>
        )}
      </section>
    </Layout>
  );
}
