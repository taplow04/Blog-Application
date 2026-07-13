import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useToast } from "../context/ToastContext";
import { useLoader } from "../context/LoaderContext";
import { useAuth } from "../context/AuthContext";
import "../styles/auth.css";

function Signup() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { setLoading } = useLoader();
  const { login } = useAuth();

  /* FORM STATE */

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  /* HANDLE CHANGE */

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  /* HANDLE SUBMIT */

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const { data } = await API.post("/auth/signup", formData);

      login(data.token, data.user);

      showToast("Signup Successful 🚀", "success");

      navigate("/dashboard");
    } catch (error) {
      console.log(error);

      showToast(error.response?.data?.message || "Signup Failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-content">
          <h1>
            Join <span className="gradient-text">BlogSphere</span> Today
          </h1>
          <p>
            Create beautiful blogs, build your audience and share your stories
            with readers around the world.
          </p>
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-container auth-card">
          <h2>Create Account 🚀</h2>

          <p>Join our blogging platform today.</p>

          {/* FORM */}

          <form onSubmit={handleSubmit} className="auth-form">
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              required
              autoComplete="name"
            />

            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              required
              autoComplete="email"
            />

            <input
              type="password"
              name="password"
              placeholder="Password (min. 6 characters)"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={6}
              autoComplete="new-password"
            />

            <button type="submit" className="primary-btn">
              Signup
            </button>
          </form>

          <div className="auth-bottom">
            Already have an account? <Link to="/login">Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;
