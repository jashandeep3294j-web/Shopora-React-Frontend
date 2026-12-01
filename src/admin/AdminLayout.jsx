
import { NavLink, Outlet } from "react-router-dom";
import { useShop } from "../context/ShopContext";

export default function AdminLayout() {
  const { logout } = useShop();

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h2>SHOPORA</h2>
        <p>Admin Panel</p>

        <nav>
          <NavLink to="/admin">Dashboard</NavLink>
          <NavLink to="/admin/products">Products</NavLink>
          <NavLink to="/admin/categories">Categories</NavLink>
          <NavLink to="/admin/orders">Orders</NavLink>
          <NavLink to="/admin/customers">Customers</NavLink>
          <NavLink to="/admin/reviews">Reviews</NavLink>
          <NavLink to="/profile">My Profile</NavLink>
        </nav>

        <button
          type="button"
          className="admin-logout-btn"
          onClick={logout}
        >
          Logout
        </button>

        <NavLink to="/">Back to Store</NavLink>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <h2>Admin Panel</h2>
          <span>Store Management</span>
        </header>

        <section className="admin-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
