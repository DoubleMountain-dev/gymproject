import { useEffect, useState } from 'react';
import API from '../utils/api';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/bookings');
      setBookings(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await API.patch(`/bookings/${id}/cancel`);
      setMsg('Booking cancelled.');
      fetchBookings();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error');
      setTimeout(() => setMsg(''), 3000);
    }
  };

  if (loading) return <div className="flex justify-center mt-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div></div>;

  const confirmed = bookings.filter(b => b.status === 'confirmed');
  const cancelled = bookings.filter(b => b.status === 'cancelled');

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">My Bookings</h1>

      {msg && <div className="mb-4 p-3 bg-gray-100 rounded-lg text-sm">{msg}</div>}

      <h2 className="text-lg font-semibold text-gray-700 mb-3">Upcoming ({confirmed.length})</h2>
      {confirmed.length === 0 ? (
        <p className="text-gray-400 text-sm mb-6">No upcoming bookings.</p>
      ) : (
        <div className="space-y-3 mb-8">
          {confirmed.map(b => (
            <div key={b._id} className="bg-white rounded-xl shadow p-4 flex items-center justify-between">
              <div>
                <p className="font-bold text-gray-800">{b.classId?.title}</p>
                <p className="text-sm text-gray-500">
                  {b.classId?.schedule ? new Date(b.classId.schedule).toLocaleString() : 'N/A'}
                  {' · '}{b.classId?.trainerId?.name}
                  {' · '}{b.classId?.duration} min
                </p>
                <p className="text-xs text-gray-400">Booked: {new Date(b.bookedAt).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-semibold">confirmed</span>
                <button onClick={() => handleCancel(b._id)}
                  className="border border-red-400 text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg text-xs font-medium transition">
                  Cancel
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <h2 className="text-lg font-semibold text-gray-700 mb-3">Cancelled ({cancelled.length})</h2>
      {cancelled.length === 0 ? (
        <p className="text-gray-400 text-sm">No cancelled bookings.</p>
      ) : (
        <div className="space-y-3">
          {cancelled.map(b => (
            <div key={b._id} className="bg-gray-50 rounded-xl p-4 flex items-center justify-between opacity-70">
              <div>
                <p className="font-semibold text-gray-600">{b.classId?.title}</p>
                <p className="text-sm text-gray-400">
                  {b.classId?.schedule ? new Date(b.classId.schedule).toLocaleString() : 'N/A'}
                </p>
              </div>
              <span className="bg-gray-200 text-gray-500 text-xs px-2 py-1 rounded-full font-semibold">cancelled</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
