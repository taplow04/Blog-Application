import { useContext } from "react";
import { FiSun, FiMoon } from "react-icons/fi";
import { ThemeContext } from "../context/theme-context";

function ThemeToggle() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("ThemeToggle must be used within ThemeProvider");
  }

  const { theme, toggleTheme } = context;
  const Icon = theme === "dark" ? FiSun : FiMoon;

  return (
    <button className="theme-toggle-btn" onClick={toggleTheme}>
      <Icon className="theme-toggle-icon" />
      {theme === "dark" ? "Light Mode" : "Dark Mode"}
    </button>
  );
}

export default ThemeToggle;
