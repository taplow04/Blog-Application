import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { FiMenu, FiX } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import "../styles/navbar.css";
import ThemeToggle from "./ThemeToggle";

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  /* Lock body scroll while the mobile menu is open */
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="navbar">
      <Link to="/" className="logo" onClick={closeMobile}>
        BlogSphere
      </Link>

      <nav className={mobileOpen ? "nav-open" : ""}>
        <ul className="nav-links">
          <li>
            <NavLink to="/" onClick={closeMobile}>
              Home
            </NavLink>
          </li>
          {isAuthenticated ? (
            <>
              <li>
                <NavLink to="/dashboard" onClick={closeMobile}>
                  Dashboard
                </NavLink>
              </li>
              <li>
                <NavLink to="/create-blog" onClick={closeMobile}>
                  Create
                </NavLink>
              </li>
              <li className="mobile-only">
                <NavLink to="/profile" onClick={closeMobile}>
                  Profile
                </NavLink>
              </li>
              <li className="mobile-only">
                <button type="button" className="nav-logout" onClick={logout}>
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <NavLink to="/login" onClick={closeMobile}>
                  Login
                </NavLink>
              </li>
              <li>
                <NavLink to="/signup" onClick={closeMobile}>
                  Signup
                </NavLink>
              </li>
            </>
          )}
          <li className="mobile-only">
            <ThemeToggle />
          </li>
        </ul>
      </nav>

      <div className="navbar-right">
        {isAuthenticated && (
          <div className="user-menu" ref={menuRef}>
            <button
              type="button"
              className="user-toggle"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <img
                src={user?.profilePic || "https://i.pravatar.cc/150"}
                alt={user?.name || "User"}
              />
              <span className="user-toggle-name">
                {user?.name?.split(" ")[0] || "Profile"}
              </span>
            </button>
            <div className={`dropdown ${menuOpen ? "show" : ""}`}>
              <Link to="/" onClick={() => setMenuOpen(false)}>
                Home
              </Link>
              <Link to="/dashboard" onClick={() => setMenuOpen(false)}>
                Dashboard
              </Link>
              <Link to="/create-blog" onClick={() => setMenuOpen(false)}>
                Create
              </Link>
              <Link to="/profile" onClick={() => setMenuOpen(false)}>
                Profile
              </Link>
              <button type="button" className="dropdown-logout" onClick={logout}>
                Logout
              </button>
            </div>
          </div>
        )}

        <div className="desktop-only">
          <ThemeToggle />
        </div>

        <button
          type="button"
          className="hamburger-btn"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <FiX /> : <FiMenu />}
        </button>
      </div>
    </header>
  );
}
export default Navbar;
