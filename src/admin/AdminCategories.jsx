
import { useEffect, useState } from "react";
import categoryApi from "../api/categoryApi";

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    image: "",
    color: "#E8ECFA",
  });

  const loadCategories = async () => {
    try {
      setLoading(true);
      const res = await categoryApi.get("/get-all-categories");

      const data = res.data.categories || res.data.data || [];
      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      alert(error.response?.data?.message || "Categories load nahi hui.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm({
      name: "",
      description: "",
      image: "",
      color: "#E8ECFA",
    });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      alert("Category name required hai.");
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await categoryApi.patch(
          `/update-category/${editingId}`,
          form
        );
        alert("Category updated successfully.");
      } else {
        await categoryApi.post("/add-category", form);
        alert("Category added successfully.");
      }

      resetForm();
      loadCategories();
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (category) => {
    setEditingId(category._id);
    setForm({
      name: category.name || "",
      description: category.description || "",
      image: category.image || "",
      color: category.color || "#E8ECFA",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggle = async (category) => {
    try {
      await categoryApi.patch(
        `/update-category/${category._id}`,
        { isActive: !category.isActive }
      );

      loadCategories();
    } catch (error) {
      alert(error.response?.data?.message || "Status update nahi hua.");
    }
  };

  const handleDelete = async (category) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmDelete) return;

    try {
      await categoryApi.delete(
        `/delete-category/${category._id}`
      );

      alert("Category deleted successfully.");
      loadCategories();
    } catch (error) {
      alert(error.response?.data?.message || "Category delete nahi hui.");
    }
  };

  return (
    <div className="admin-categories">
      <div className="admin-page-heading">
        <div>
          <h1>Categories</h1>
          <p>Manage your store product categories.</p>
        </div>
        <span>{categories.length} Categories</span>
      </div>

      <form className="category-form" onSubmit={handleSubmit}>
        <h2>{editingId ? "Edit Category" : "Add New Category"}</h2>

        <div className="category-form-grid">
          <label>
            Category Name
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Electronics"
              required
            />
          </label>

          <label>
            Category Image URL
            <input
              type="text"
              name="image"
              value={form.image}
              onChange={handleChange}
              placeholder="Paste image URL"
            />
          </label>

          <label className="category-description-field">
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Write category description"
              rows="3"
            />
          </label>

          <label>
            Category Color
            <input
              type="color"
              name="color"
              value={form.color}
              onChange={handleChange}
            />
          </label>
        </div>

        <div className="category-form-actions">
          <button type="submit" disabled={saving}>
            {saving
              ? "Please wait..."
              : editingId
              ? "Update Category"
              : "Add Category"}
          </button>

          {editingId && (
            <button type="button" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <div className="category-list-section">
        <h2>All Categories</h2>

        {loading ? (
          <p>Loading categories...</p>
        ) : categories.length === 0 ? (
          <p>No categories found. Add your first category above.</p>
        ) : (
          <div className="admin-category-grid">
            {categories.map((category) => (
              <div className="admin-category-card" key={category._id}>
                <div
                  className="admin-category-image"
                  style={{ background: category.color || "#E8ECFA" }}
                >
                  {category.image ? (
                    <img src={category.image} alt={category.name} />
                  ) : (
                    <span>{category.name}</span>
                  )}
                </div>

                <div className="admin-category-info">
                  <h3>{category.name}</h3>
                  <p>{category.description || "No description"}</p>

                  <span
                    className={
                      category.isActive
                        ? "category-status active"
                        : "category-status inactive"
                    }
                  >
                    {category.isActive ? "Active" : "Inactive"}
                  </span>

                  <div className="admin-category-actions">
                    <button
                      type="button"
                      onClick={() => handleEdit(category)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggle(category)}
                    >
                      {category.isActive ? "Deactivate" : "Activate"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(category)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
