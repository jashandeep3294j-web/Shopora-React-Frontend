import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import Layout from "../components/Layout";
import { useShop } from "../context/ShopContext";
import { money } from "../components/ProductCard";

export default function Cart() {
  const { cart, updateQty, removeFromCart, clearCart, subtotal } = useShop();
  const navigate = useNavigate();
  const shipping = subtotal === 0 || subtotal >= 1999 ? 0 : 99;
  return (
    <Layout>
      <section className="page-width content-page">
        <div className="breadcrumb">Home / Your bag</div>
        <div className="section-heading">
          <div>
            <span className="eyebrow">YOUR GOOD FINDS</span>
            <h1>
              Your bag{" "}
              <span className="heading-count">
                ({cart.reduce((n, i) => n + i.qty, 0)})
              </span>
            </h1>
          </div>
          <Link to="/shop" className="text-link">
            Continue shopping ↗
          </Link>
        </div>
        {!cart.length ? (
          <div className="empty-state">
            <ShoppingBag size={42} />
            <h2>Your bag’s taking a little break</h2>
            <p>Go find something you love and bring it back here.</p>
            <Link className="btn btn-dark" to="/shop">
              Explore the shop
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              <button className="remove-btn" onClick={clearCart}>
                <Trash2 size={17} />
                Clear cart
              </button>
              {cart.map((item) => (
                <article className="cart-item" key={item.id}>
                  <Link to={`/product/${item.id}`}>
                    <img src={item.image} alt={item.name} />
                  </Link>
                  <div className="cart-item-info">
                    <span className="product-category">{item.category}</span>
                    <Link className="product-name" to={`/product/${item.id}`}>
                      {item.name}
                    </Link>
                    <b>{money(item.price)}</b>
                    <div className="qty-control">
                      <button onClick={() => updateQty(item.id, item.qty - 1)}>
                        <Minus size={14} />
                      </button>
                      <b>{item.qty}</b>
                      <button onClick={() => updateQty(item.id, item.qty + 1)}>
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                  <button
                    className="remove-btn"
                    onClick={() => removeFromCart(item.id)}
                    aria-label="Remove item"
                  >
                    <Trash2 size={17} />
                  </button>
                </article>
              ))}
            </div>
            <aside className="summary-card">
              <h2>Order summary</h2>
              <div>
                <span>Subtotal</span>
                <b>{money(subtotal)}</b>
              </div>
              <div>
                <span>Delivery</span>
                <b>{shipping === 0 ? "FREE" : money(shipping)}</b>
              </div>
              {subtotal > 0 && subtotal < 1999 && (
                <p className="summary-note">
                  Add {money(1999 - subtotal)} more for free delivery.
                </p>
              )}
              <div className="summary-total">
                <span>Total</span>
                <b>{money(subtotal + shipping)}</b>
              </div>
              <button
                className="btn btn-dark full-btn"
                onClick={() => navigate("/checkout")}
              >
                Continue to checkout →
              </button>
              <p className="secure-note">🔒 Safe & secure demo checkout</p>
            </aside>
          </div>
        )}
      </section>
    </Layout>
  );
}
