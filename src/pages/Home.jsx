import { useEffect, useState } from "react";
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  RefreshCw,
  Sparkles,
  Laptop,
  Shirt,
  House,
  Flower2,
  Gem,
  Package,
} from "lucide-react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import ProductCard from "../components/ProductCard";
import { products } from "../data/products";
import categoryApi from "../api/categoryApi";

const getCategoryIcon = (name) => {
  const icons = {
    electronics: Laptop,
    fashion: Shirt,
    home: House,
    beauty: Flower2,
    accessories: Gem,
  };

  return icons[name?.toLowerCase()] || Package;
};

export default function Home() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoryApi.get("/get-active-categories");
        const data = response.data.categories || response.data.data || [];

        setCategories(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Categories could not load:", error);
      }
    };

    fetchCategories();
  }, []);

  // Home page par sirf first 5 categories show hongi
  const homeCategories = categories.slice(0, 5);

  return (
    <Layout>
      <section className="hero page-width">
        <div className="hero-copy">
          <span className="eyebrow">
            <Sparkles size={14} /> THE EVERYDAY EDIT
          </span>
          <h1>
            Good things.
            <br />
            <em>Great finds.</em>
          </h1>
          <p>
            Meet the little upgrades that make every day feel a bit more
            special.
          </p>
          <Link className="btn btn-yellow" to="/shop">
            Explore the collection <ArrowRight size={17} />
          </Link>
          <div className="hero-note">
            <span className="avatar-stack">
              <i>✦</i>
              <i>♡</i>
              <i>✓</i>
            </span>
            <span>Loved by everyday explorers</span>
          </div>
        </div>

        <div className="hero-art">
          <img src={products[0].image} alt="Wireless headphones" />
          <div className="hero-float-card">
            <span>THE PICK OF THE WEEK</span>
            <b>Sound, upgraded.</b>
            <Link to="/product/1">Meet your new favourite ↗</Link>
          </div>
          <div className="hero-sticker">
            GOOD
            <br />
            FINDS
            <br />
            <span>ONLY</span>
          </div>
        </div>
      </section>

      <section className="page-width category-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">A LITTLE BIT OF EVERYTHING</span>
            <h2>Shop by category</h2>
          </div>

          <Link className="text-link" to="/categories">
            View all <ArrowRight size={16} />
          </Link>
        </div>

        <div className="category-grid">
          {homeCategories.map((category) => {
            const CategoryIcon = getCategoryIcon(category.name);

            return (
              <Link
                to={`/shop?category=${encodeURIComponent(category.name)}`}
                className="category-tile"
                key={category._id}
                style={{ "--tile": category.color || "#E8ECFA" }}
              >
                <span className="category-icon">
                  <CategoryIcon size={25} strokeWidth={1.5} />
                </span>

                <b>{category.name}</b>

                <span className="category-arrow">↗</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="page-width product-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">HANDPICKED FOR YOU</span>
            <h2>Good finds, on repeat</h2>
            <p className="muted">
              The pieces everyone’s adding to their everyday.
            </p>
          </div>

          <Link className="text-link" to="/shop">
            Shop everything <ArrowRight size={16} />
          </Link>
        </div>

        <div className="product-grid">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="promo-band page-width">
        <div>
          <span className="eyebrow">YOUR NEXT FAVOURITE IS HERE</span>
          <h2>A little treat for your cart.</h2>
          <p>Find your everyday essentials, all in one happy place.</p>
          <Link to="/shop" className="btn btn-dark">
            Let’s go shopping <ArrowRight size={17} />
          </Link>
        </div>

        <div className="promo-shape">
          S<br />
          <span>O</span>
        </div>
      </section>

      <section className="trust-row page-width">
        <div>
          <Truck />
          <b>Easy, free delivery</b>
          <span>On orders over ₹1,999</span>
        </div>
        <div>
          <ShieldCheck />
          <b>Checkout with confidence</b>
          <span>Your details stay protected</span>
        </div>
        <div>
          <RefreshCw />
          <b>Easy returns</b>
          <span>30-day return window</span>
        </div>
      </section>
    </Layout>
  );
}
