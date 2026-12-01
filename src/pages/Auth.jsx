import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ShoppingBag, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import Layout from "../components/Layout";
import { useShop } from "../context/ShopContext";
import api from "../api/api";

function AuthShell({
  title,
  subtitle,
  children,
  artTitle = "Good things take time.",
}) {
  return (
    <Layout>
      <section className="page-width auth-layout">
        <div className="auth-card">
          <Link className="brand auth-brand" to="/">
            shopora<span>.</span>
          </Link>
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
          {children}
        </div>
        <div className="auth-art">
          <div className="auth-orbit">✦</div>
          <ShoppingBag size={68} strokeWidth={1.1} />
          <h2>{artTitle}</h2>
          <p>Your next favourite is just around the corner.</p>
          <span className="auth-art-dot">✧</span>
        </div>
      </section>
    </Layout>
  );
}
export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const { setUser } = useShop();
  const navigate = useNavigate();
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      setLoading(true);

      const response = await api.post("/login-user", {
        email: email.trim(),
        password,
      });

      const { token, user } = response.data.data;

      localStorage.setItem("token", token);

      setUser({
        _id: user._id,
        name: user.username,
        email: user.email,
        role: user.role,
      });

      setSuccess(response.data.message || "Login successful");

      setEmail("");
      setPassword("");

      if (user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/profile");
      }
    } catch (error) {
      setError(
        error.response?.data?.message || "Login failed, Please try again",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <AuthShell
      title="Welcome back 👋"
      subtitle="Sign in to pick up where you left off."
      artTitle="Lovely to see you again."
    >
      <form className="auth-form" onSubmit={submit}>
        <label>
          Email address
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </label>
        <label>
          Password
          <div className="password-field">
            <input
              type={show ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
            <button
              type="button"
              onClick={() => setShow(!show)}
              aria-label="Show password"
            >
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </label>
        <div className="form-between">
          <label className="check-label">
            <input type="checkbox" /> Remember me
          </label>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
        {error && <p className="form-error">{error}</p>}
        {success && <p className="form-success">{success}</p>}

        <button
          className="btn btn-dark full-btn"
          type="submit"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>
      <p className="auth-switch">
        New around here? <Link to="/register">Create an account</Link>
      </p>
      <p className="demo-note">
        Your account is registered securely through our server.
      </p>
    </AuthShell>
  );
}

export function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [role, setRole] = useState("user");
  const [adminCode, setAdminCode] = useState("");

  const { setUser } = useShop();
  const navigate = useNavigate();
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 6) {
      setError("Use at least 6 characters for this demo password.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    // connecting with backend
    try {
      setLoading(true);

      const response = await api.post("/register-user", {
        username: name.trim(),
        email: email.trim(),
        password,
        role,
        adminCode: role === "admin" ? adminCode : undefined,
      });

      setSuccess(response.data.message || "Account created successfully!");
      navigate("/login");
      // Backend se registration successful hone par hi user update hoga
      setUser({
        name: name.trim(),
        email: email.trim(),
      });

      setName("");
      setEmail("");
      setPassword("");
      setConfirm("");
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Registration failed, Please try again",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <AuthShell
      title="Create your account"
      subtitle="Join us and start finding your new favourites."
    >
      <form className="auth-form" onSubmit={submit}>
        <label>
          Full name
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
          />
        </label>
        <label>
          Email address
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </label>
        <label>
          Password
          <div className="password-field">
            <input
              type={show ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
            />
            <button
              type="button"
              onClick={() => setShow(!show)}
              aria-label="Show password"
            >
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </label>
        <label>
          Confirm password
          <input
            type="password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Re-enter your password"
          />
        </label>

        <div className="form-group">
          <label>Account Type</label>

          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="form-input"
          >
            <option value="user">User Account</option>
            <option value="admin">Admin Account</option>
          </select>
        </div>

        {role === "admin" && (
          <div className="form-group">
            <label>Admin Invite Code</label>

            <input
              type="password"
              value={adminCode}
              onChange={(e) => setAdminCode(e.target.value)}
              placeholder="Enter admin invite code"
              className="form-input"
              required
            />
          </div>
        )}

        <label className="check-label terms-check">
          <input type="checkbox" required /> I agree to the demo terms and
          privacy policy.
        </label>
        {error && <p className="form-error">{error}</p>}
        {success && <p className="form-success">{success}</p>}

        <button
          className="btn btn-dark full-btn"
          type="submit"
          disabled={loading}
        >
          {loading ? "creating account....." : "create account"}
        </button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
      <p className="demo-note">
        Your account is registered securely through our server.
      </p>
    </AuthShell>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await api.post("/forgot-password", {
        email: email.trim(),
      });

      setSuccess(response.data.message);
      setSent(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={sent ? "Check your inbox" : "Forgot your password?"}
      subtitle={
        sent
          ? "Here is your demo confirmation."
          : "Enter your email and we’ll show a demo confirmation."
      }
      artTitle="We’ll help you get back in."
    >
      {sent ? (
        <div className="success-panel">
          <CheckCircle2 />
          <p>
            Demo reset request prepared for <b>{email}</b>.
          </p>
          <p className="muted">
            Your reset link has been generated by the backend. No email has been
            sent yet.
          </p>
          <Link className="btn btn-dark full-btn" to="/login">
            Back to login
          </Link>
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Email address
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>
          {error && <p className="error">{error}</p>}
          {success && <p className="success">{success}</p>}
          <button
            style={{
              background: "#111827",
              color: "white",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              minHeight: "45px",
              padding: "0 19px",
              border: "1px solid transparent",
              borderRadius: "7px",
              fontSize: "12px",
              fontWeight: "700",
              transition: "transform 0.18s, background 0.18s",
            }}
            type="submit"
            disabled={loading}
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
          <Link className="center-link" to="/login">
            ← Back to login
          </Link>
        </form>
      )}
    </AuthShell>
  );
}
