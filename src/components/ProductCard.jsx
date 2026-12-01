
import { useState } from "react";
import { Heart, Star, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { useShop } from "../context/ShopContext";


export const money = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

export default function ProductCard({ product }) {
  const { addToCart, wishlist, toggleWishlist } = useShop();
  const [adding, setAdding] = useState(false);

  const liked = wishlist.some(
    (p) => (p._id || p.id) === (product._id || product.id),
  );

  const handleAddToCart = async () => {
    if (adding) return;

    try {
      setAdding(true);
      await addToCart(product);
    } catch (error) {
      console.error("Add to cart failed:", error);
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <Link to={`/product/${product._id || product.id}`}>
          <img
            src={product.image || "/placeholder.png"}
            alt={product.name}
            loading="lazy"
          />
        </Link>

        {product.tag && <span className="product-tag">{product.tag}</span>}

        <button
          className={`wish-btn ${liked ? "liked" : ""}`}
          onClick={() => toggleWishlist(product)}
          aria-label="Toggle wishlist"
        >
          <Heart size={18} fill={liked ? "currentColor" : "none"} />
        </button>

        <button
          className="quick-add"
          onClick={handleAddToCart}
          disabled={adding}
        >
          <ShoppingBag size={15} />
          {adding ? "Adding..." : "Add to bag"}
        </button>
      </div>

      <div className="product-info">
        <span className="product-category">{product.category}</span>

        <Link
          to={`/product/${product._id || product.id}`}
          className="product-name"
        >
          {product.name}
        </Link>

        <div className="price-row">
          <b>{money(product.price)}</b>
        </div>
      </div>
    </article>
  );
}
