import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import BlogCard from "../components/BlogCard";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useLoader } from "../context/LoaderContext";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";
import "../styles/home.css";

function Home() {
  const [blogs, setBlogs] = useState([]);
  const [fetched, setFetched] = useState(false);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const { isAuthenticated } = useAuth();
  const { setLoading } = useLoader();
  const { showToast } = useToast();

  /* FETCH BLOGS */

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setLoading(true);

        const { data } = await API.get("/blogs");

        setBlogs(data);
      } catch (error) {
        console.log(error);

        showToast("Failed to fetch blogs", "error");
      } finally {
        setLoading(false);
        setFetched(true);
      }
    };

    fetchBlogs();
  }, []);

  /* CATEGORY LIST */

  const categories = useMemo(() => {
    const unique = [
      ...new Set(blogs.map((blog) => blog.category).filter(Boolean)),
    ];
    return ["All", ...unique];
  }, [blogs]);

  /* FILTERED BLOGS */

  const filteredBlogs = useMemo(() => {
    return blogs.filter((blog) => {
      const matchesCategory =
        activeCategory === "All" || blog.category === activeCategory;

      const query = search.trim().toLowerCase();
      const matchesSearch =
        !query ||
        blog.title.toLowerCase().includes(query) ||
        blog.content.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [blogs, search, activeCategory]);

  return (
    <>
      <Navbar />

      {/* HERO */}

      <section className="hero">
        <div className="hero-overlay">
          <h1>
            Share Your <span className="gradient-text">Stories</span> With The
            World 🌍
          </h1>

          <p>Create beautiful blogs and connect with readers globally.</p>

          <div className="hero-actions">
            <Link
              to={isAuthenticated ? "/create-blog" : "/signup"}
              className="primary-btn hero-btn"
            >
              {isAuthenticated ? "Start Writing ✍️" : "Get Started — It's Free"}
            </Link>
            <a href="#blogs" className="secondary-btn hero-btn">
              Explore Blogs
            </a>
          </div>
        </div>
      </section>

      {/* BLOGS */}

      <section className="blogs-section" id="blogs">
        <h2>Latest Blogs 🚀</h2>

        {/* SEARCH + FILTER */}

        <div className="blogs-toolbar">
          <input
            type="search"
            className="blog-search"
            placeholder="Search blogs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {categories.length > 1 && (
            <div className="category-chips">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`chip ${activeCategory === category ? "active" : ""}`}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          )}
        </div>

        {filteredBlogs.length > 0 ? (
          <div className="blogs-grid">
            {filteredBlogs.map((blog) => (
              <BlogCard key={blog._id} blog={blog} />
            ))}
          </div>
        ) : (
          <div className="no-blogs">
            {fetched
              ? blogs.length
                ? "No blogs match your search."
                : "No blogs yet — be the first to write one!"
              : "Loading blogs..."}
          </div>
        )}
      </section>

      <Footer />
    </>
  );
}

export default Home;
