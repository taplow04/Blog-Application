import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useToast } from "../context/ToastContext";
import { useLoader } from "../context/LoaderContext";
import { useAuth } from "../context/AuthContext";
import "../styles/blogdetail.css";

function BlogDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [blog, setBlog] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const { showToast } = useToast();
  const { setLoading } = useLoader();

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        const { data } = await API.get(`/blogs/${id}`);
        setBlog(data);
      } catch (error) {
        console.log(error);
        setNotFound(true);
        showToast(
          error.response?.data?.message || "Failed to load the blog",
          "error",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id]);

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this blog? This cannot be undone.",
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      await API.delete(`/blogs/${id}`);
      showToast("Blog deleted successfully", "success");
      navigate("/");
    } catch (error) {
      console.log(error);
      showToast(
        error.response?.data?.message || "Unable to delete blog",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  if (notFound) {
    return (
      <>
        <Navbar />
        <div className="blog-details-page">
          <div className="blog-status">
            <h2>Blog not found</h2>
            <p>The blog you are looking for doesn't exist or was removed.</p>
            <button className="primary-btn" onClick={() => navigate("/")}>
              Back to Home
            </button>
          </div>
        </div>
      </>
    );
  }

  if (!blog) {
    return (
      <>
        <Navbar />
        <div className="blog-details-page">
          <div className="blog-status">
            <p>Loading blog details...</p>
          </div>
        </div>
      </>
    );
  }

  /* Login/signup responses use `id`, /auth/me uses `_id` — accept both */
  const currentUserId = user?._id || user?.id;
  const isOwner = Boolean(currentUserId) && blog.author?._id === currentUserId;

  return (
    <>
      <Navbar />
      <div className="blog-details-page">
        <section className="blog-hero">
          <img
            src={
              blog.image ||
              "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&w=1600&q=80"
            }
            alt={blog.title}
          />

          <div className="blog-overlay">
            <div className="blog-hero-content">
              <span className="category-badge">{blog.category || "General"}</span>

              <h1>{blog.title}</h1>

              <div className="author-info">
                <img
                  src={blog.author?.profilePic || "https://i.pravatar.cc/150"}
                  alt={blog.author?.name || "Author"}
                />

                <div>
                  <h3>{blog.author?.name || "Unknown Author"}</h3>
                  <span>
                    {new Date(blog.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                </div>
              </div>

              {isOwner && (
                <div className="blog-hero-actions">
                  <button
                    className="action-btn"
                    onClick={() => navigate(`/edit-blog/${id}`)}
                  >
                    ✏️ Edit
                  </button>
                  <button className="action-btn danger" onClick={handleDelete}>
                    🗑️ Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        <div className="blog-content-wrapper">
          <div className="blog-article">
            {blog.content
              .split("\n")
              .filter((paragraph) => paragraph.trim())
              .map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}

export default BlogDetails;
