
import { useEffect, useState } from "react";
import reviewApi from "../api/reviewApi";

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await reviewApi.get("/all-reviews");
      setReviews(response.data.data || []);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load reviews");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleDelete = async (reviewId) => {
    if (!window.confirm("Are you sure you want to delete this review?")) {
      return;
    }

    try {
      await reviewApi.delete(`/${reviewId}`);
      setReviews((prev) => prev.filter((review) => review._id !== reviewId));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete review");
    }
  };

  if (loading) return <div className="admin-page">Loading reviews...</div>;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Customer Reviews</h1>
          <p>Total Reviews: {reviews.length}</p>
        </div>
      </div>

      {error && <p className="admin-error">{error}</p>}

      {!error && reviews.length === 0 ? (
        <p>No reviews found.</p>
      ) : (
        <div className="admin-reviews-list">
          {reviews.map((review) => (
            <div className="admin-review-card" key={review._id}>
              <div className="admin-review-product">
                {review.productId?.image && (
                  <img
                    src={review.productId.image}
                    alt={review.productId.name || "Product"}
                  />
                )}

                <div>
                  <h3>{review.productId?.name || "Product unavailable"}</h3>
                  <p>
                    Customer: {review.userId?.username || "Unknown"}
                  </p>
                  <p>{review.userId?.email || ""}</p>
                </div>
              </div>

              <div className="admin-review-content">
                <strong>Rating: {review.rating}/5</strong>
                <p>{review.comment}</p>
                <small>
                  {new Date(review.createdAt).toLocaleDateString()}
                </small>
              </div>

              <button
                className="admin-review-delete"
                onClick={() => handleDelete(review._id)}
              >
                Delete Review
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
