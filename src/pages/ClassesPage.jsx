import { useEffect, useState } from 'react';
import API from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import { useClassFilter } from '../contexts/ClassFilterContext';
import Modal from '../components/Modal';

const CLASS_TYPES = ['yoga', 'cardio', 'strength', 'pilates'];

function ClassForm({ initial, trainers, onSave, onClose }) {
  const [form, setForm] = useState(initial || {
    title: '', type: 'yoga', trainerId: '', schedule: '', duration: 60, capacity: 20
  });
  const [error, setError] = useState('');

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    try {
      if (initial?._id) {
        await API.put(`/classes/${initial._id}`, form);
      } else {
        await API.post('/classes', form);
      }
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving class');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="text-red-500 text-sm">{error}</div>}
      <div>
        <label className="block text-sm font-medium mb-1">Title</label>
        <input name="title" value={form.title} onChange={handleChange} required
          className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">Type</label>
          <select name="type" value={form.type} onChange={handleChange}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400">
            {CLASS_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Trainer</label>
          <select name="trainerId" value={form.trainerId} onChange={handleChange} required
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400">
            <option value="">Select trainer</option>
            {trainers.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Schedule</label>
        <input name="schedule" type="datetime-local" value={form.schedule ? form.schedule.slice(0,16) : ''} onChange={handleChange} required
          className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">Duration (min)</label>
          <input name="duration" type="number" value={form.duration} onChange={handleChange} required min={15}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Capacity</label>
          <input name="capacity" type="number" value={form.capacity} onChange={handleChange} required min={1}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400" />
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" className="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-lg font-semibold transition">
          {initial?._id ? 'Update Class' : 'Create Class'}
        </button>
        <button type="button" onClick={onClose} className="flex-1 border py-2 rounded-lg text-gray-600 hover:bg-gray-50 transition">
          Cancel
        </button>
      </div>
    </form>
  );
}

function ClassDetail({ cls, onClose, onBook }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-semibold capitalize">{cls.type}</span>
        <span className="text-gray-500 text-sm">{cls.duration} min</span>
      </div>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-gray-400">Trainer</p>
          <p className="font-semibold">{cls.trainerId?.name}</p>
          <p className="text-gray-500">{cls.trainerId?.specialization}</p>
        </div>
        <div>
          <p className="text-gray-400">Schedule</p>
          <p className="font-semibold">{new Date(cls.schedule).toLocaleString()}</p>
        </div>
        <div>
          <p className="text-gray-400">Capacity</p>
          <p className="font-semibold">{cls.capacity} spots</p>
        </div>
      </div>
      <button onClick={() => onBook(cls)} className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-lg font-semibold transition mt-2">
        Book this Class
      </button>
    </div>
  );
}

export default function ClassesPage() {
  const { user } = useAuth();
  const { filters, setFilter, resetFilters } = useClassFilter();
  const [classes, setClasses] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // 'add' | 'edit' | 'detail'
  const [selected, setSelected] = useState(null);
  const [bookMsg, setBookMsg] = useState('');

  const fetchClasses = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.type) params.type = filters.type;
      if (filters.trainerId) params.trainerId = filters.trainerId;
      if (filters.dateFrom) params.dateFrom = filters.dateFrom;
      if (filters.dateTo) params.dateTo = filters.dateTo;
      if (filters.searchQuery) params.search = filters.searchQuery;
      const { data } = await API.get('/classes', { params });
      setClasses(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchClasses(); }, [filters]);

  useEffect(() => {
    API.get('/trainers').then(r => setTrainers(r.data)).catch(() => {});
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this class?')) return;
    await API.delete(`/classes/${id}`);
    fetchClasses();
  };

  const handleBook = async (cls) => {
    try {
      await API.post('/bookings', { classId: cls._id });
      setBookMsg('✅ Booked successfully!');
      setModal(null);
      setTimeout(() => setBookMsg(''), 3000);
    } catch (err) {
      setBookMsg('❌ ' + (err.response?.data?.message || 'Booking failed'));
      setTimeout(() => setBookMsg(''), 3000);
    }
  };

  const typeColors = { yoga: 'bg-purple-100 text-purple-700', cardio: 'bg-red-100 text-red-700', strength: 'bg-blue-100 text-blue-700', pilates: 'bg-green-100 text-green-700' };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Gym Classes</h1>
        {user?.role === 'admin' && (
          <button onClick={() => { setSelected(null); setModal('add'); }}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-semibold transition">
            + Add Class
          </button>
        )}
      </div>

      {bookMsg && <div className="mb-4 p-3 bg-gray-100 rounded-lg text-sm font-medium">{bookMsg}</div>}

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 shadow mb-6 grid grid-cols-2 md:grid-cols-5 gap-3">
        <input placeholder="Search..." value={filters.searchQuery} onChange={e => setFilter('searchQuery', e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 col-span-2 md:col-span-1" />
        <select value={filters.type} onChange={e => setFilter('type', e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300">
          <option value="">All Types</option>
          {CLASS_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select value={filters.trainerId} onChange={e => setFilter('trainerId', e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300">
          <option value="">All Trainers</option>
          {trainers.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
        </select>
        <input type="date" value={filters.dateFrom} onChange={e => setFilter('dateFrom', e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
        <button onClick={resetFilters} className="border rounded-lg px-3 py-2 text-sm text-gray-500 hover:bg-gray-50 transition">
          Clear Filters
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center mt-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div></div>
      ) : classes.length === 0 ? (
        <p className="text-gray-400 text-center mt-20">No classes found.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {classes.map(cls => (
            <div key={cls._id} className="bg-white rounded-xl shadow hover:shadow-md transition p-5">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-bold text-gray-800 text-lg">{cls.title}</h3>
                <span className={`text-xs px-2 py-1 rounded-full font-semibold capitalize ${typeColors[cls.type] || 'bg-gray-100 text-gray-600'}`}>{cls.type}</span>
              </div>
              <p className="text-sm text-gray-500 mb-1">🧑‍🏫 {cls.trainerId?.name}</p>
              <p className="text-sm text-gray-500 mb-1">📅 {new Date(cls.schedule).toLocaleString()}</p>
              <p className="text-sm text-gray-500 mb-4">⏱ {cls.duration} min · 👥 {cls.capacity} spots</p>
              <div className="flex gap-2">
                <button onClick={() => { setSelected(cls); setModal('detail'); }}
                  className="flex-1 border border-orange-400 text-orange-500 hover:bg-orange-50 py-1.5 rounded-lg text-sm font-medium transition">
                  Details
                </button>
                {user?.role === 'admin' && (
                  <>
                    <button onClick={() => { setSelected(cls); setModal('edit'); }}
                      className="flex-1 border border-blue-400 text-blue-500 hover:bg-blue-50 py-1.5 rounded-lg text-sm font-medium transition">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(cls._id)}
                      className="border border-red-400 text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg text-sm font-medium transition">
                      ✕
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {modal === 'add' && (
        <Modal title="Add New Class" onClose={() => setModal(null)}>
          <ClassForm trainers={trainers} onSave={() => { setModal(null); fetchClasses(); }} onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal === 'edit' && selected && (
        <Modal title="Edit Class" onClose={() => setModal(null)}>
          <ClassForm initial={selected} trainers={trainers} onSave={() => { setModal(null); fetchClasses(); }} onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal === 'detail' && selected && (
        <Modal title={selected.title} onClose={() => setModal(null)}>
          <ClassDetail cls={selected} onClose={() => setModal(null)} onBook={handleBook} />
        </Modal>
      )}
    </div>
  );
}
