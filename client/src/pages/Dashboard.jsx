import { useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaBars,
  FaHome,
  FaUser,
  FaPen,
  FaMoon,
  FaSun,
  FaSignOutAlt,
} from "react-icons/fa";
import API from "../api/axios";
import { useToast } from "../context/ToastContext";
import { useLoader } from "../context/LoaderContext";
import { useAuth } from "../context/AuthContext";
import { ThemeContext } from "../context/theme-context";
import "../styles/dashboard.css";

function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(
    () => window.innerWidth > 900,
  );
  const [userBlogs, setUserBlogs] = useState([]);
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { showToast } = useToast();
  const { setLoading } = useLoader();
  const navigate = useNavigate();

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const { data } = await API.get("/blogs/me");
      setUserBlogs(data);
    } catch (error) {
      console.log(error);
      showToast(
        error.response?.data?.message || "Failed to fetch your blogs",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const totalWords = useMemo(() => {
    return userBlogs.reduce((sum, blog) => {
      return sum + blog.content.split(/\s+/).filter(Boolean).length;
    }, 0);
  }, [userBlogs]);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this blog? This cannot be undone.",
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      await API.delete(`/blogs/${id}`);
      showToast("Blog deleted successfully", "success");
      setUserBlogs((prev) => prev.filter((blog) => blog._id !== id));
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

  return (
    <div className="dashboard">
      <aside className={sidebarOpen ? "sidebar open" : "sidebar closed"}>
        <div className="sidebar-top">
          {sidebarOpen && <div className="sidebar-logo">BlogSphere</div>}
          <button
            className="icon-btn"
            aria-label="Toggle sidebar"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <FaBars />
          </button>
        </div>

        <div className="sidebar-menu">
          <button className="link-button" onClick={() => navigate("/dashboard")}>
            <FaHome />
            {sidebarOpen && <span>Dashboard</span>}
          </button>
          <button className="link-button" onClick={() => navigate("/create-blog")}>
            <FaPen />
            {sidebarOpen && <span>Create Blog</span>}
          </button>
          <button className="link-button" onClick={() => navigate("/profile")}>
            <FaUser />
            {sidebarOpen && <span>Profile</span>}
          </button>
          <button className="link-button" onClick={() => navigate("/")}>
            <FaHome />
            {sidebarOpen && <span>Home</span>}
          </button>
          <button className="link-button" onClick={logout}>
            <FaSignOutAlt />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <div className="dashboard-topbar">
          <div>
            <h1>Dashboard 🚀</h1>
            <p>Welcome back, {user?.name || "Blogger"}.</p>
          </div>

          <div className="topbar-right">
            <button
              className="icon-btn"
              aria-label="Toggle theme"
              onClick={toggleTheme}
            >
              {theme === "dark" ? <FaSun /> : <FaMoon />}
            </button>

            <Link to="/profile" className="profile-box">
              <img
                src={user?.profilePic || "https://i.pravatar.cc/150"}
                alt="Profile"
              />
              <span>{user?.name || "Writer"}</span>
            </Link>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Blogs</h3>
            <p>{userBlogs.length}</p>
          </div>
          <div className="stat-card">
            <h3>Total Words</h3>
            <p>{totalWords.toLocaleString()}</p>
          </div>
          <div className="stat-card">
            <h3>Latest Post</h3>
            <p className="stat-text">{userBlogs[0]?.title || "No posts yet"}</p>
          </div>
        </div>

        <div className="recent-section">
          <div className="recent-head">
            <h2>Recent Blogs</h2>
            <button className="primary-btn" onClick={() => navigate("/create-blog")}>
              Create Blog
            </button>
          </div>

          {userBlogs.length ? (
            <div className="blog-list">
              {userBlogs.map((blog) => (
                <div key={blog._id} className="blog-item">
                  <div className="blog-item-left">
                    <img
                      src={
                        blog.image ||
                        "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&w=900&q=80"
                      }
                      alt={blog.title}
                    />
                    <div>
                      <h3>
                        <Link to={`/blog/${blog._id}`}>{blog.title}</Link>
                      </h3>
                      <p>
                        {blog.content.slice(0, 80)}
                        {blog.content.length > 80 ? "…" : ""}
                      </p>
                    </div>
                  </div>

                  <div className="blog-actions-inline">
                    <button
                      className="secondary-btn"
                      onClick={() => navigate(`/edit-blog/${blog._id}`)}
                    >
                      Edit
                    </button>
                    <button
                      className="danger-btn"
                      onClick={() => handleDelete(blog._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>
                You haven't published any blogs yet. Start by creating your
                first blog.
              </p>
              <button className="primary-btn" onClick={() => navigate("/create-blog")}>
                Create Your First Blog
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
