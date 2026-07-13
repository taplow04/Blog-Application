import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import { useToast } from "../context/ToastContext";
import { useLoader } from "../context/LoaderContext";
import "../styles/auth.css";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const { showToast } = useToast();
  const { setLoading } = useLoader();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const { data } = await API.post("/auth/login", formData);

      login(data.token, data.user);

      showToast("Login Successful 🚀", "success");

      navigate("/dashboard");
    } catch (error) {
      console.log(error);

      showToast(
        error.response?.data?.message || "Login Failed. Please try again.",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-content">
          <h1>
            Welcome Back To <span className="gradient-text">BlogSphere</span>
          </h1>
          <p>
            Discover amazing blogs, connect with creative writers and share your
            stories with the world.
          </p>
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-container auth-card">
          <h2>Login</h2>

          <p>Continue your blogging journey 🚀</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <input
              type="email"
              name="email"
              placeholder="Enter Email"
              value={formData.email}
              onChange={handleChange}
              required
              autoComplete="email"
            />

            <input
              type="password"
              name="password"
              placeholder="Enter Password"
              value={formData.password}
              onChange={handleChange}
              required
              autoComplete="current-password"
            />

            <button className="primary-btn">Login</button>
          </form>

          <div className="auth-bottom">
            Don't have an account? <Link to="/signup">Signup</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
export default Login;
