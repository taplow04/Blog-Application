import { Link } from "react-router-dom";

function BlogCard({ blog }) {
  const excerpt =
    blog.content.length > 120 ? `${blog.content.slice(0, 120)}…` : blog.content;

  return (
    <div className="blog-card">
      {/* IMAGE */}

      <Link to={`/blog/${blog._id}`} className="blog-image-link">
        <img
          src={
            blog.image ||
            "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&w=1200&q=80"
          }
          alt={blog.title || "Blog image"}
          className="blog-image"
          loading="lazy"
        />
      </Link>

      {/* CONTENT */}

      <div className="blog-content">
        {/* CATEGORY */}

        <span className="blog-category">{blog.category || "General"}</span>

        {/* TITLE */}

        <h2>
          <Link to={`/blog/${blog._id}`}>{blog.title}</Link>
        </h2>

        {/* DESCRIPTION */}

        <p>{excerpt}</p>

        {/* FOOTER */}

        <div className="blog-footer">
          <div className="author-info">
            <img
              src={blog.author?.profilePic || "https://i.pravatar.cc/150"}
              alt={blog.author?.name || "Author"}
            />

            <div className="author-meta">
              <span>{blog.author?.name || "Unknown"}</span>
              <small>
                {new Date(blog.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </small>
            </div>
          </div>

          {/* BUTTON */}

          <Link to={`/blog/${blog._id}`} className="read-more-btn">
            Read More →
          </Link>
        </div>
      </div>
    </div>
  );
}

export default BlogCard;
