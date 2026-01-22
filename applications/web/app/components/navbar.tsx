import { Link, useLocation } from "react-router";

export function Navbar() {
  const location = useLocation();

  return (
    <nav className="bg-white shadow-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link
            to="/"
            className="text-2xl font-bold text-gray-800 hover:text-blue-600 transition-colors"
          >
            URL Shortener
          </Link>
          <div className="flex gap-4">
            <Link
              to="/"
              className={`px-4 py-2 rounded-md font-medium transition-colors ${
                location.pathname === "/"
                  ? "bg-blue-600 text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              Shorten URL
            </Link>
            <Link
              to="/urls"
              className={`px-4 py-2 rounded-md font-medium transition-colors ${
                location.pathname === "/urls"
                  ? "bg-blue-600 text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              View URLs
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
