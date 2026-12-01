
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Laptop,
  Shirt,
  House,
  Flower2,
  Gem,
  Package,
} from "lucide-react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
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

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoryApi.get("/get-active-categories");
        const data = response.data.categories || response.data.data || [];

        setCategories(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Categories could not load:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <Layout>
      <section className="page-width category-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">EXPLORE SHOPORA</span>
            <h2>All Categories</h2>
            <p className="muted">
              Explore everything, all in one place.
            </p>
          </div>

          <Link className="text-link" to="/">
            Back to home <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <p className="muted">Loading categories...</p>
        ) : categories.length === 0 ? (
          <p className="muted">No categories available right now.</p>
        ) : (
          <div className="category-grid">
            {categories.map((category) => {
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
        )}
      </section>
    </Layout>
  );
}
