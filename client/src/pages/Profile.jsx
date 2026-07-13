import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useToast } from "../context/ToastContext";
import { useLoader } from "../context/LoaderContext";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/profile.css";

function Profile() {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    profilePic: "",
    coverPic: "",
  });
  const [profilePreview, setProfilePreview] = useState(
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e",
  );
  const [coverPreview, setCoverPreview] = useState(
    "https://images.unsplash.com/photo-1498050108023-c5249f4df085",
  );
  const [profileFile, setProfileFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [userBlogs, setUserBlogs] = useState([]);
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
        error.response?.data?.message || "Failed to load your blogs",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        profilePic: user.profilePic || "",
        coverPic: user.coverPic || "",
      });
      setProfilePreview(
        user.profilePic ||
          "https://images.unsplash.com/photo-1500648767791-00dcc994a43e",
      );
      setCoverPreview(
        user.coverPic ||
          "https://images.unsplash.com/photo-1498050108023-c5249f4df085",
      );
      fetchBlogs();
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleProfileImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      setProfileFile(file);
      setProfilePreview(URL.createObjectURL(file));
    }
  };

  const handleCoverImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      setCoverFile(file);
      setCoverPreview(URL.createObjectURL(file));
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      const updates = {
        name: formData.name,
        email: formData.email,
      };

      if (profileFile) {
        const imageData = new FormData();
        imageData.append("image", profileFile);
        const uploadResponse = await API.post("/upload", imageData);
        updates.profilePic = uploadResponse.data.imageUrl;
      }

      if (coverFile) {
        const coverData = new FormData();
        coverData.append("image", coverFile);
        const uploadResponse = await API.post("/upload", coverData);
        updates.coverPic = uploadResponse.data.imageUrl;
      }

      const { data } = await API.put("/auth/me", updates);
      updateUser(data);
      setFormData((prev) => ({
        ...prev,
        name: data.name,
        email: data.email,
        profilePic: data.profilePic || prev.profilePic,
        coverPic: data.coverPic || prev.coverPic,
      }));
      setProfilePreview(
        data.profilePic ||
          "https://images.unsplash.com/photo-1500648767791-00dcc994a43e",
      );
      setCoverPreview(
        data.coverPic ||
          "https://images.unsplash.com/photo-1498050108023-c5249f4df085",
      );
      setProfileFile(null);
      setCoverFile(null);
      showToast("Profile updated successfully", "success");
    } catch (error) {
      console.log(error);
      showToast(
        error.response?.data?.message || "Failed to update profile",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this blog? This cannot be undone.",
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      await API.delete(`/blogs/${id}`);
      setUserBlogs((prev) => prev.filter((blog) => blog._id !== id));
      showToast("Blog deleted successfully", "success");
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
    <>
      <Navbar />
    <div className="profile-page">
      <div className="profile-header">
        <img src={coverPreview} alt="Cover" className="cover-image" />

        <div className="profile-info">
          <div className="profile-image-wrapper">
            <img src={profilePreview} alt="Profile" className="profile-image" />
          </div>

          <div className="user-details">
            <h2>{user?.name || "Your Name"}</h2>
            <p>{user?.email || "No email available"}</p>
            <p>Build your story, publish your best work, and connect with readers.</p>
          </div>
        </div>
      </div>

      <div className="profile-edit-panel">
        <div className="profile-edit-card">
          <h2>Edit Profile</h2>

          <form className="profile-form" onSubmit={handleProfileSave}>
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input
                id="name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="upload-row">
              <label className="file-input-label">
                Profile image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProfileImageChange}
                />
              </label>
              <label className="file-input-label">
                Cover photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCoverImageChange}
                />
              </label>
            </div>

            <div className="upload-preview-row">
              <div className="upload-preview">
                <span>Profile preview</span>
                <img src={profilePreview} alt="Profile preview" />
              </div>
              <div className="upload-preview">
                <span>Cover preview</span>
                <img src={coverPreview} alt="Cover preview" />
              </div>
            </div>

            <button type="submit" className="primary-btn save-btn">
              Save Changes
            </button>
          </form>
        </div>
      </div>

      <div className="profile-stats">
        <div className="profile-stat-card">
          <h3>Total Blogs</h3>
          <p>{userBlogs.length}</p>
        </div>
        <div className="profile-stat-card">
          <h3>Published</h3>
          <p>{userBlogs.length > 0 ? "Active" : "Start writing"}</p>
        </div>
        <div className="profile-stat-card">
          <h3>Followers</h3>
          <p>1.2K</p>
        </div>
      </div>

      <div className="my-blogs">
        <h2>
          My <span className="gradient-text">Blogs</span>
        </h2>

        {userBlogs.length ? (
          <div className="profile-blog-grid">
            {userBlogs.map((blog) => (
              <div key={blog._id} className="profile-blog-card">
                <img
                  src={
                    blog.image ||
                    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3"
                  }
                  alt={blog.title}
                />

                <div className="profile-blog-content">
                  <h3>{blog.title}</h3>
                  <p>{blog.content.slice(0, 100)}...</p>
                  <div className="profile-blog-actions">
                    <button
                      className="primary-btn"
                      onClick={() => navigate(`/edit-blog/${blog._id}`)}
                    >
                      Edit Blog
                    </button>
                    <button
                      className="danger-btn"
                      onClick={() => handleDelete(blog._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-state">No blogs yet. Create one to get started.</p>
        )}
      </div>
    </div>
      <Footer />
    </>
  );
}

export default Profile;
