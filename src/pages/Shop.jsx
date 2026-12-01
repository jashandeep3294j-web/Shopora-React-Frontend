
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Layout from "../components/Layout";
import ProductCard from "../components/ProductCard";
import productApi from "../api/productApi";
import categoryApi from "../api/categoryApi";

export default function Shop() {
  const [params, setParams] = useSearchParams();

  const category = params.get("category") || "All";
  const search = params.get("search") || "";

  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("default");

  // Fetch active categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoryApi.get("/get-active-categories");

        const data =
          response.data.categories || response.data.data || [];

        setCategories(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Categories could not load:", err);
      }
    };

    fetchCategories();
  }, []);

  // Fetch products from backend
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await productApi.get("/get-all-products", {
          params: {
            search: search || undefined,
            category: category !== "All" ? category : undefined,
            minPrice: minPrice !== "" ? minPrice : undefined,
            maxPrice: maxPrice !== "" ? maxPrice : undefined,
            sortBy: sortBy === "default" ? "newest" : sortBy,
          },
        });

        setAllProducts(response.data.products || []);
      } catch (err) {
        setError(err.response?.data?.message || "Products could not load.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [search, category, minPrice, maxPrice, sortBy]);

  const updateParam = (key, value) => {
    const updatedParams = new URLSearchParams(params);

    if (value) {
      updatedParams.set(key, value);
    } else {
      updatedParams.delete(key);
    }

    setParams(updatedParams);
  };

  const clearFilters = () => {
    setParams({});
    setMinPrice("");
    setMaxPrice("");
    setSortBy("default");
  };

  return (
    <Layout>
      <section className="page-width listing-page">
        <div className="breadcrumb">
          Home / Shop {category !== "All" && `/ ${category}`}
        </div>

        <div className="listing-title">
          <div>
            <span className="eyebrow">THE SHOPORA COLLECTION</span>

            <h1>
              {search
                ? `Results for "${search}"`
                : category === "All"
                  ? "Find your next favourite"
                  : category}
            </h1>

            <p className="muted">{allProducts.length} products found</p>
          </div>

          <select
            value={category}
            onChange={(e) =>
              updateParam(
                "category",
                e.target.value === "All" ? "" : e.target.value
              )
            }
            aria-label="Filter category"
          >
            <option value="All">All categories</option>

            {categories.map((c) => (
              <option key={c._id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="shop-toolbar">
          <div className="price-filters">
            <input
              type="number"
              placeholder="Min price"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />

            <input
              type="number"
              placeholder="Max price"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
          >
            <option value="default">Default sorting</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="newest">Newest First</option>
            <option value="name-az">Name: A to Z</option>
          </select>

          <button className="btn btn-outline" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>

        {loading ? (
          <p className="muted">Loading products...</p>
        ) : error ? (
          <p className="error-message">{error}</p>
        ) : (
          <>
            <div className="product-grid">
              {allProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            {!allProducts.length && (
              <div className="empty-state">
                <h2>No products found</h2>
                <p>Try changing your search or filters.</p>

                <button className="btn btn-dark" onClick={clearFilters}>
                  Clear Filters
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </Layout>
  );
}
