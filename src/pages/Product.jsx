
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  Star,
  Truck,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";

import Layout from "../components/Layout";
import { useShop } from "../context/ShopContext";
import { money } from "../components/ProductCard";
import productApi from "../api/productApi";
import reviewApi from "../api/reviewApi";

export default function Product() {
  const { id } = useParams();
  const { addToCart, wishlist, toggleWishlist, user } = useShop();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingReviewId, setEditingReviewId] = useState(null);

  // Fetch product details
  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await productApi.get(
          `/get-product-by-id/${id}`
        );

        setProduct(response.data.product);
      } catch (err) {
        setError(
          err.response?.data?.message || "Product could not load."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // Fetch product reviews
  const fetchReviews = async () => {
    try {
      const response = await reviewApi.get(`/product/${id}`);

      setReviews(response.data.data || []);
      setAverageRating(response.data.averageRating || 0);
      setTotalReviews(response.data.totalReviews || 0);
    } catch (err) {
      console.error(
        "Fetch reviews failed:",
        err.response?.data?.message || err.message
      );
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [id]);

  const liked = wishlist.some(
    (item) => String(item._id || item.id) === String(product?._id)
  );

  const currentUserId = user?._id || user?.id;

  // Check review ownership
  const isMyReview = (review) => {
    const reviewUserId =
      review.userId?._id || review.userId;

    return (
      currentUserId &&
      String(reviewUserId) === String(currentUserId)
    );
  };

  // Submit or update review
  const handleReviewSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (comment.trim().length < 3) {
      setError("Review must contain at least 3 characters.");
      return;
    }

    try {
      setSubmitting(true);

      if (editingReviewId) {
        await reviewApi.patch(`/${editingReviewId}`, {
          rating,
          comment,
        });

        setSuccess("Review updated successfully.");
      } else {
        await reviewApi.post("/", {
          productId: product._id,
          rating,
          comment,
        });

        setSuccess("Review added successfully.");
      }

      setComment("");
      setRating(5);
      setEditingReviewId(null);

      await fetchReviews();
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Edit review
  const handleEdit = (review) => {
    setEditingReviewId(review._id);
    setRating(review.rating);
    setComment(review.comment);
    setError("");
    setSuccess("");
  };

  // Delete review
  const handleDelete = async (reviewId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmed) return;

    try {
      await reviewApi.delete(`/${reviewId}`);
      setSuccess("Review deleted successfully.");
      setError("");

      await fetchReviews();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete review."
      );
    }
  };

  if (loading) {
    return (
      <Layout>
        <section className="page-width">
          <p className="muted">Loading product...</p>
        </section>
      </Layout>
    );
  }

  if (error && !product) {
    return (
      <Layout>
        <section className="page-width empty-state">
          <h2>{error}</h2>
          <Link to="/shop" className="btn btn-dark">
            Back to shop
          </Link>
        </section>
      </Layout>
    );
  }

  if (!product) return null;

  return (
    <Layout>
      <section className="page-width product-detail">

        <div className="breadcrumb">
          <Link to="/">Home</Link> / <Link to="/shop">Shop</Link> /{" "}
          {product.name}
        </div>

        {/* Product Details */}
        <div className="detail-layout">
          <div className="detail-image">
            <img
              src={product.image || "/placeholder.png"}
              alt={product.name}
            />
          </div>

          <div className="detail-copy">
            <span className="eyebrow">
              {product.category?.toUpperCase()} · SHOPORA PICK
            </span>

            <h1>{product.name}</h1>

            <div className="rating detail-rating">
              <Star size={15} fill="currentColor" />
              {averageRating}
              <span>· {totalReviews} reviews</span>
            </div>

            <div className="detail-price">
              {money(product.price)}
            </div>

            <p>{product.description}</p>

            <p>
              {product.stock > 0
                ? `${product.stock} items available`
                : "Currently out of stock"}
            </p>

            <div className="detail-benefits">
              <span>
                <Truck /> Free delivery over ₹1,999
              </span>

              <span>
                <ShieldCheck /> Secure checkout
              </span>
            </div>

            <div className="qty-row">
              <span>Quantity</span>

              <div className="qty-control">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                >
                  −
                </button>

                <b>{qty}</b>

                <button
                  onClick={() =>
                    setQty(Math.min(product.stock, qty + 1))
                  }
                  disabled={qty >= product.stock}
                >
                  +
                </button>
              </div>
            </div>

            <div className="detail-actions">
              <button
                className="btn btn-dark"
                disabled={product.stock < 1}
                onClick={async () => {
                  await addToCart(product, qty);
                  navigate("/cart");
                }}
              >
                <ShoppingBag size={18} /> Add to bag
              </button>

              <button
                className={`btn btn-outline ${liked ? "liked" : ""}`}
                onClick={() => toggleWishlist(product)}
              >
                <Heart
                  size={18}
                  fill={liked ? "currentColor" : "none"}
                />
                {liked ? "Saved" : "Wishlist"}
              </button>
            </div>
          </div>
        </div>

        <Link to="/shop" className="text-link back-shop">
          <ArrowLeft size={16} /> Back to all finds
        </Link>

        {/* Reviews Section */}
        <section className="product-reviews">
          <h2>Customer Reviews & Ratings</h2>

          <div className="review-summary">
            <h3>{averageRating} / 5</h3>

            <div className="review-stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={20}
                  fill={star <= Math.round(averageRating) ? "currentColor" : "none"}
                />
              ))}
            </div>

            <p>{totalReviews} customer reviews</p>
          </div>

          {/* Review Form */}
          <div className="review-form">
            <h3>
              {editingReviewId ? "Edit Your Review" : "Write a Review"}
            </h3>

            <form onSubmit={handleReviewSubmit}>
              <label>Your Rating</label>

              <div className="rating-selector">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setRating(star)}
                    aria-label={`${star} stars`}
                  >
                    <Star
                      size={28}
                      fill={star <= rating ? "currentColor" : "none"}
                    />
                  </button>
                ))}
              </div>

              <textarea
                placeholder="Share your experience with this product..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                minLength={3}
                maxLength={1000}
                required
              />

              <button
                type="submit"
                className="btn btn-dark"
                disabled={submitting}
              >
                {submitting
                  ? "Submitting..."
                  : editingReviewId
                    ? "Update Review"
                    : "Submit Review"}
              </button>

              {editingReviewId && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setEditingReviewId(null);
                    setRating(5);
                    setComment("");
                  }}
                >
                  Cancel Edit
                </button>
              )}
            </form>

            {error && <p className="error-message">{error}</p>}
            {success && <p className="success-message">{success}</p>}

            <p className="muted">
              Only customers with a delivered order can submit a review.
            </p>
          </div>

          {/* All Reviews */}
          <div className="reviews-list">
            <h3>What Customers Say</h3>

            {reviews.length === 0 ? (
              <p className="muted">No reviews yet. Be the first to review!</p>
            ) : (
              reviews.map((review) => (
                <article className="review-card" key={review._id}>
                  <div className="review-card-header">
                    <strong>
                      {review.userId?.username || "Customer"}
                    </strong>

                    <span>
                      {new Date(review.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>

                  <div className="review-stars">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={16}
                        fill={star <= review.rating ? "currentColor" : "none"}
                      />
                    ))}
                  </div>

                  <p>{review.comment}</p>

                  {isMyReview(review) && (
                    <div className="review-actions">
                      <button
                        type="button"
                        onClick={() => handleEdit(review)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(review._id)}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </article>
              ))
            )}
          </div>
        </section>
      </section>
    </Layout>
  );
}
