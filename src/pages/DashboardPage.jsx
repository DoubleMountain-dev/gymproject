import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import { useAuth } from '../contexts/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ classes: 0, trainers: 0, bookings: 0, members: 0 });
  const [myBookings, setMyBookings] = useState([]);
  const [myMembership, setMyMembership] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        if (user?.role === 'admin') {
          const [classes, trainers, bookings, users] = await Promise.all([
            API.get('/classes'),
            API.get('/trainers'),
            API.get('/bookings'),
            API.get('/users'),
          ]);
          setStats({
            classes: classes.data.length,
            trainers: trainers.data.length,
            bookings: bookings.data.length,
            members: users.data.filter(u => u.role === 'member').length,
          });
        } else {
          const [bookings, membership] = await Promise.all([
            API.get('/bookings'),
            API.get('/memberships/my').catch(() => ({ data: null })),
          ]);
          setMyBookings(bookings.data.filter(b => b.status === 'confirmed').slice(0, 5));
          setMyMembership(membership.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  if (loading) return <div className="flex justify-center mt-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div></div>;

  const StatCard = ({ label, value, icon, color, to }) => (
    <Link to={to} className={`bg-white rounded-xl p-6 shadow hover:shadow-md transition border-l-4 ${color}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm">{label}</p>
          <p className="text-3xl font-bold text-gray-800 mt-1">{value}</p>
        </div>
        <span className="text-4xl">{icon}</span>
      </div>
    </Link>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Welcome back, {user?.username}! 👋
        </h1>
        <p className="text-gray-500 mt-1">Here's what's happening at the gym today.</p>
      </div>

      {user?.role === 'admin' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard label="Total Classes" value={stats.classes} icon="🏃" color="border-orange-500" to="/classes" />
          <StatCard label="Trainers" value={stats.trainers} icon="🧑‍🏫" color="border-blue-500" to="/trainers" />
          <StatCard label="Total Bookings" value={stats.bookings} icon="📅" color="border-green-500" to="/classes" />
          <StatCard label="Members" value={stats.members} icon="👥" color="border-purple-500" to="/memberships" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Membership card */}
          <div className="bg-white rounded-xl p-6 shadow col-span-1">
            <h2 className="text-lg font-bold text-gray-700 mb-4">My Membership</h2>
            {myMembership ? (
              <div>
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mb-3 ${
                  myMembership.plan === 'premium' ? 'bg-yellow-100 text-yellow-700' :
                  myMembership.plan === 'standard' ? 'bg-blue-100 text-blue-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {myMembership.plan.charAt(0).toUpperCase() + myMembership.plan.slice(1)} Plan
                </span>
                <p className="text-sm text-gray-500">
                  Valid until: <strong>{new Date(myMembership.endDate).toLocaleDateString()}</strong>
                </p>
                <p className={`text-sm mt-2 ${myMembership.isActive ? 'text-green-600' : 'text-red-500'}`}>
                  {myMembership.isActive ? '✅ Active' : '❌ Inactive'}
                </p>
              </div>
            ) : (
              <p className="text-gray-400 text-sm">No active membership.</p>
            )}
          </div>

          {/* Upcoming bookings */}
          <div className="bg-white rounded-xl p-6 shadow col-span-2">
            <h2 className="text-lg font-bold text-gray-700 mb-4">Upcoming Bookings</h2>
            {myBookings.length === 0 ? (
              <p className="text-gray-400 text-sm">No upcoming bookings. <Link to="/classes" className="text-orange-500 underline">Browse classes</Link></p>
            ) : (
              <ul className="space-y-3">
                {myBookings.map(b => (
                  <li key={b._id} className="flex items-center justify-between border-b pb-2">
                    <div>
                      <p className="font-semibold text-gray-700">{b.classId?.title}</p>
                      <p className="text-xs text-gray-400">
                        {b.classId?.schedule ? new Date(b.classId.schedule).toLocaleString() : 'N/A'}
                        {' · '}{b.classId?.trainerId?.name}
                      </p>
                    </div>
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">{b.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link to="/classes" className="bg-orange-500 hover:bg-orange-600 text-white rounded-xl p-5 text-center font-semibold transition shadow">
          🏋️ Browse Classes
        </Link>
        <Link to="/trainers" className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl p-5 text-center font-semibold transition shadow">
          🧑‍🏫 View Trainers
        </Link>
        <Link to="/profile" className="bg-gray-700 hover:bg-gray-800 text-white rounded-xl p-5 text-center font-semibold transition shadow">
          👤 My Profile
        </Link>
      </div>
    </div>
  );
}
