import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import { useToast } from "../context/ToastContext";
import { useLoader } from "../context/LoaderContext";
import "../styles/createblog.css";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB, matches the server limit

function EditBlog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { setLoading } = useLoader();
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    content: "",
    image: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewImage, setPreviewImage] = useState("");

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        const { data } = await API.get(`/blogs/${id}`);
        setFormData({
          title: data.title,
          category: data.category || "",
          content: data.content,
          image: data.image || "",
        });
        setPreviewImage(data.image || "");
      } catch (error) {
        showToast(
          error.response?.data?.message || "Failed to load blog",
          "error",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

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

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      let imageUrl = formData.image;

      if (imageFile) {
        const imageData = new FormData();
        imageData.append("image", imageFile);
        const uploadResponse = await API.post("/upload", imageData);
        imageUrl = uploadResponse.data.imageUrl;
      }

      await API.put(`/blogs/${id}`, {
        title: formData.title,
        category: formData.category,
        content: formData.content,
        image: imageUrl,
      });

      showToast("Blog updated successfully", "success");
      navigate(`/blog/${id}`);
    } catch (error) {
      console.log(error);
      showToast(
        error.response?.data?.message || "Failed to update blog",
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
        <div className="edit-blog-actions">
          <button
            type="button"
            className="secondary-btn"
            onClick={() => navigate(-1)}
          >
            ← Back
          </button>
        </div>

        <h1>Edit Blog</h1>

        <form className="create-blog-form" onSubmit={handleSubmit}>
          <input
            type="text"
            name="title"
            placeholder="Blog Title"
            value={formData.title}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="category"
            placeholder="Category"
            value={formData.category}
            onChange={handleChange}
            required
          />

          <label className="file-drop-label">
            <span>📷 Change cover image (JPG, PNG or WEBP — max 5MB)</span>
            <input type="file" accept="image/*" onChange={handleImageChange} />
          </label>

          {previewImage ? (
            <img
              src={previewImage}
              alt="Preview"
              className="create-blog-preview"
            />
          ) : null}

          <textarea
            name="content"
            placeholder="Write your blog content..."
            rows="10"
            value={formData.content}
            onChange={handleChange}
            required
          ></textarea>

          <button type="submit" className="publish-btn">
            Save Changes
          </button>
        </form>
      </div>
    </div>
    </>
  );
}

export default EditBlog;
