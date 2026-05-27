import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!isAuthenticated) return null;

  return (
    <nav className="bg-gray-900 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        <Link to="/dashboard" className="text-xl font-bold text-orange-400">
          💪 GymHub
        </Link>
        <div className="flex items-center gap-6 text-sm">
          <Link to="/dashboard" className="hover:text-orange-400 transition">Dashboard</Link>
          <Link to="/classes" className="hover:text-orange-400 transition">Classes</Link>
          <Link to="/trainers" className="hover:text-orange-400 transition">Trainers</Link>
          {user?.role === 'admin' && (
            <Link to="/memberships" className="hover:text-orange-400 transition">Memberships</Link>
          )}
          {user?.role === 'member' && (
            <>
              <Link to="/my-bookings" className="hover:text-orange-400 transition">My Bookings</Link>
              <Link to="/memberships" className="hover:text-orange-400 transition">My Membership</Link>
            </>
          )}
          <Link to="/profile" className="hover:text-orange-400 transition">Profile</Link>
          <div className="flex items-center gap-3 ml-4">
            <span className="text-gray-400 text-xs">
              {user?.username} <span className={`ml-1 px-2 py-0.5 rounded-full text-xs ${user?.role === 'admin' ? 'bg-orange-500' : 'bg-blue-600'}`}>{user?.role}</span>
            </span>
            <button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-xs transition">
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
