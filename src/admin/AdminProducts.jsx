import { useEffect, useState } from "react";
import productApi from "../api/productApi";
import categoryApi from "../api/categoryApi";

const initialForm = {
  name: "",
  description: "",
  price: "",
  category: "",
  image: "",
  stock: "",
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await productApi.get("/get-all-products");
      setProducts(response.data.products || []);
    } catch (error) {
      setError(error.response?.data?.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      };

      const response = await productApi.post("/add-product", payload);

      const newProduct = response.data.product;

      setProducts((previous) => [newProduct, ...previous]);
      setForm(initialForm);
      setShowForm(false);
    } catch (error) {
      setError(error.response?.data?.message || "Failed to add product");
    } finally {
      setSaving(false);
    }
  };

  const fetchCategories = async () => {
    try {
      setCategoriesLoading(true);

      const response = await categoryApi.get("/get-active-categories");

      const data = response.data.categories || response.data.data || [];

      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      setError(error.response?.data?.message || "Failed to load categories");
    } finally {
      setCategoriesLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleEdit = (product) => {
    setEditingId(product._id);

    setForm({
      name: product.name || "",
      description: product.description || "",
      price: String(product.price ?? ""),
      category: product.category || "",
      image: product.image || "",
      stock: String(product.stock ?? ""),
    });

    setShowForm(true);
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      };

      const response = await productApi.patch(
        `/update-product/${editingId}`,
        payload,
      );

      const updatedProduct = response.data.product;

      setProducts((previous) =>
        previous.map((product) =>
          product._id === editingId ? updatedProduct : product,
        ),
      );

      setForm(initialForm);
      setEditingId(null);
      setShowForm(false);
    } catch (error) {
      setError(error.response?.data?.message || "Failed to update product");
    } finally {
      setSaving(false);
    }
  };
  const handleDelete = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      await productApi.delete(`/delete-product/${productId}`);

      setProducts((previous) =>
        previous.filter((product) => product._id !== productId),
      );
    } catch (error) {
      setError(error.response?.data?.message || "Failed to delete product");
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <h1>Products</h1>
          <p>Manage your Shopora product inventory.</p>
        </div>

        <button
          className="btn btn-dark"
          onClick={() => setShowForm((previous) => !previous)}
        >
          {showForm ? "Close Form" : "+ Add Product"}
        </button>
      </div>

      {error && <p className="admin-error">{error}</p>}

      {showForm && (
        <form
          className="admin-product-form"
          onSubmit={editingId ? handleUpdateProduct : handleAddProduct}
        >
          <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>

          <div className="admin-form-grid">
            <input
              name="name"
              placeholder="Product Name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              disabled={categoriesLoading}
            >
              <option value="">
                {categoriesLoading
                  ? "Loading categories..."
                  : "Select Category"}
              </option>

              {form.category &&
                !categories.some(
                  (category) => category.name === form.category,
                ) && (
                  <option value={form.category}>
                    {form.category} (Existing)
                  </option>
                )}

              {categories.map((category) => (
                <option key={category._id} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>

            <input
              name="price"
              type="number"
              min="0"
              step="0.01"
              placeholder="Price"
              value={form.price}
              onChange={handleChange}
              required
            />

            <input
              name="stock"
              type="number"
              min="0"
              step="1"
              placeholder="Stock Quantity"
              value={form.stock}
              onChange={handleChange}
              required
            />

            <input
              name="image"
              type="url"
              placeholder="Image URL"
              value={form.image}
              onChange={handleChange}
            />
          </div>

          <textarea
            name="description"
            placeholder="Product Description"
            value={form.description}
            onChange={handleChange}
            rows="4"
          />

          <button type="submit" className="btn btn-dark" disabled={saving}>
            {saving
              ? "Saving..."
              : editingId
                ? "Update Product"
                : "Save Product"}
          </button>
        </form>
      )}

      {loading ? (
        <p>Loading products...</p>
      ) : products.length === 0 ? (
        <div className="admin-empty-state">
          <h2>No Products Found</h2>
          <p>Your products will appear here.</p>
        </div>
      ) : (
        <div className="admin-product-list">
          <h2>All Products ({products.length})</h2>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="admin-product-image"
                        />
                      ) : (
                        "No Image"
                      )}
                    </td>
                    <td>{product.name}</td>
                    <td>{product.category}</td>
                    <td>₹{product.price}</td>
                    <td>{product.stock}</td>
                    <td>
                      <button
                        className="admin-edit-btn"
                        onClick={() => handleEdit(product)}
                      >
                        Edit
                      </button>

                      <button
                        className="admin-delete-btn"
                        onClick={() => handleDelete(product._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
