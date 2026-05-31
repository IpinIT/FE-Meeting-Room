import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import toast from "react-hot-toast";

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully!");
  };

  const navLinkClass = (path) => {
    const isActive = location.pathname === path;
    return `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? "bg-gray-900 text-white"
        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
    }`;
  };

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer">
          {/* Bagian Logo */}
          <img
            src="/logo-nobg.png"
            alt="Logo Perusahaan"
            className="h-10 w-auto object-contain"
          />

          {/* Bagian Teks */}
          <span className="text-xl font-bold text-gray-800">MeetRoom</span>
        </div>

        {/* Menu */}
        <div className="flex items-center gap-2">
          <Link to="/" className={navLinkClass("/")}>
            Rooms
          </Link>

          <Link to="/bookings" className={navLinkClass("/bookings")}>
            {user?.role === "admin" ? "Booking History" : "My Bookings"}
          </Link>

          {user?.role === "admin" && (
            <>
              <Link
                to="/rooms/manage"
                className={navLinkClass("/rooms/manage")}
              >
                Room Management
              </Link>
              <Link to="/users" className={navLinkClass("/users")}>
                User Management
              </Link>
            </>
          )}

          <Link to="/profile" className={navLinkClass("/profile")}>
            Profile
          </Link>

          <button
            onClick={handleLogout}
            className="px-3 py-1.5 rounded-md text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>
    </nav>
  );
}
