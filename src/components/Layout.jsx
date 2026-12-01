import { Link, NavLink, useNavigate } from "react-router-dom";
import { Search, ShoppingBag, Heart, UserRound, Menu, X } from "lucide-react";
import { useState } from "react";
import { useShop } from "../context/ShopContext";



export function Header() {
  const { cartCount, wishlist, user } = useShop();
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const submit = (e) => {
    e.preventDefault();
    navigate(
      `/shop${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ""}`,
    );
    setMenuOpen(false);
  };
  return (
    <>
      <div className="announcement">
        A little something for your everyday ✦ Free shipping on orders over
        ₹1,999
      </div>
      <header className="site-header">
        <Link className="brand" to="/">
          shopora<span>.</span>
        </Link>
        <form className="searchbar" onSubmit={submit}>
          <Search size={18} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products, brands and more"
          />
          <button aria-label="Search">
            <span>Search</span>
          </button>
        </form>
        <div className="header-actions">
          <Link aria-label="Wishlist" to="/wishlist" className="icon-link">
            <Heart />
            <span className="count">{wishlist.length}</span>
          </Link>
          <Link
            aria-label="Account"
            to={user ? "/profile" : "/login"}
            className="icon-link"
          >
            <UserRound />
          </Link>
          <Link aria-label="Cart" to="/cart" className="icon-link">
            <ShoppingBag />
            <span className="count">{cartCount}</span>
          </Link>
          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <nav className={`main-nav ${menuOpen ? "nav-open" : ""}`}>
        <NavLink to="/shop">Shop all</NavLink>
        <NavLink to="/shop?category=Electronics">Electronics</NavLink>
        <NavLink to="/shop?category=Fashion">Fashion</NavLink>
        <NavLink to="/shop?category=Home">Home & living</NavLink>
        <NavLink to="/shop?category=Beauty">Beauty</NavLink>
        <NavLink to="/orders">Track my order</NavLink>
      </nav>
    </>
  );
}
export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div>
          <Link className="brand footer-brand" to="/">
            shopora<span>.</span>
          </Link>
          <p>Good finds. Better everyday.</p>
          <p className="muted">
            A thoughtfully curated store for the things you love.
          </p>
        </div>
        <div>
          <b>Explore</b>
          <Link to="/shop">Shop all</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/orders">My orders</Link>
        </div>
        <div>
          <b>Help</b>
          <Link to="/contact">Contact us</Link>
          <Link to="/profile">My account</Link>
          <Link to="/forgot-password">Password help</Link>
        </div>
      </div>
      <div className="footer-bottom">
        © {new Date().getFullYear()} Shopora. Demo storefront built with React.
      </div>
    </footer>
  );
}
export default function Layout({ children }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}
