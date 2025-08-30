import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import logo from "./logo.png";

const NavBar = () => {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("theme");
    return savedTheme || "light";
  });

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () =>
    setTheme((prev) => (prev === "light" ? "dark" : "light"));

  return (
    <nav className="flex flex-col md:flex-row items-center justify-between p-4 bg-gray-100 dark:bg-gray-800 shadow-md">
      <div className="flex items-center space-x-4">
        <img
          className="h-12 md:h-16 w-auto"
          src={logo}
          alt="Logo"
        />
        <span className="text-xl font-bold text-gray-900 dark:text-white">
          Secure EHR
        </span>
      </div>
      <div className="flex flex-wrap items-center space-x-6 mt-4 md:mt-0">
        <Link 
          className="text-gray-900 dark:text-white hover:text-blue-500 dark:hover:text-blue-300 transition-colors" 
          to="/">
          Home
        </Link>
        <Link 
          className="text-gray-900 dark:text-white hover:text-blue-500 dark:hover:text-blue-300 transition-colors" 
          to="/AboutPage">
          About Us
        </Link>
        <Link 
          className="text-gray-900 dark:text-white hover:text-blue-500 dark:hover:text-blue-300 transition-colors" 
          to="/register">
          Register
        </Link>
        <Link 
          className="text-gray-900 dark:text-white hover:text-blue-500 dark:hover:text-blue-300 transition-colors" 
          to="/login">
          Login
        </Link>
        <button
          onClick={toggleTheme}
          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded transition-colors duration-300"
        >
          {theme === "light" ? "Night" : "Day"}
        </button>
      </div>
    </nav>
  );
};

export default NavBar;
