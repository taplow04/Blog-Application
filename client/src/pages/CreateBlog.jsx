import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import { useToast } from "../context/ToastContext";
import { useLoader } from "../context/LoaderContext";
import "../styles/createblog.css";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB, matches the server limit

function CreateBlog() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { setLoading } = useLoader();

  /* FORM STATE */

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    category: "",
    image: "",
  });

  /* IMAGE STATE */

  const [imageFile, setImageFile] = useState(null);
  const [previewImage, setPreviewImage] = useState("");

  /* HANDLE CHANGE */

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  /* HANDLE IMAGE */

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (file.size > MAX_IMAGE_SIZE) {
      showToast("Image is too large. Maximum size is 5MB.", "error");
      e.target.value = "";
      return;
    }

    setImageFile(file);
    setPreviewImage(URL.createObjectURL(file));
  };

  /* HANDLE SUBMIT */

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      let imageUrl = "";

      /* UPLOAD IMAGE */

      if (imageFile) {
        const imageData = new FormData();
        imageData.append("image", imageFile);
        const uploadResponse = await API.post("/upload", imageData);
        imageUrl = uploadResponse.data.imageUrl;
      }

      /* CREATE BLOG */

      await API.post("/blogs", {
        ...formData,
        image: imageUrl,
      });

      /* SUCCESS */

      showToast("Blog Published 🚀", "success");

      navigate("/");
    } catch (error) {
      console.log(error);

      showToast(
        error.response?.data?.message || "Failed to publish blog",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="create-blog-page">
        <div className="create-blog-container">
          <h1>Create New Blog ✍️</h1>

          <form className="create-blog-form" onSubmit={handleSubmit}>
            {/* TITLE */}

            <input
              type="text"
              name="title"
              placeholder="Blog Title"
              value={formData.title}
              onChange={handleChange}
              required
            />

            {/* CATEGORY */}

            <input
              type="text"
              name="category"
              placeholder="Category (e.g. Technology, Travel, Food)"
              value={formData.category}
              onChange={handleChange}
              required
            />

            {/* IMAGE */}

            <label className="file-drop-label">
              <span>📷 Cover image (JPG, PNG or WEBP — max 5MB)</span>
              <input type="file" accept="image/*" onChange={handleImageChange} />
            </label>

            {previewImage ? (
              <img
                src={previewImage}
                alt="Preview"
                className="create-blog-preview"
              />
            ) : null}

            {/* CONTENT */}

            <textarea
              name="content"
              placeholder="Write your blog content..."
              rows="10"
              value={formData.content}
              onChange={handleChange}
              required
            ></textarea>

            {/* BUTTON */}

            <button type="submit" className="publish-btn">
              Publish Blog 🚀
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

export default CreateBlog;
