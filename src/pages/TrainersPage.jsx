import { useEffect, useState } from 'react';
import API from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import Modal from '../components/Modal';

function TrainerForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial || { name: '', specialization: '', bio: '', phone: '', email: '' });
  const [error, setError] = useState('');

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    try {
      if (initial?._id) {
        await API.put(`/trainers/${initial._id}`, form);
      } else {
        await API.post('/trainers', form);
      }
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving trainer');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="text-red-500 text-sm">{error}</div>}
      <div>
        <label className="block text-sm font-medium mb-1">Name *</label>
        <input name="name" value={form.name} onChange={handleChange} required
          className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Specialization</label>
        <input name="specialization" value={form.specialization} onChange={handleChange}
          className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400" placeholder="e.g. Yoga, CrossFit" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Bio</label>
        <textarea name="bio" value={form.bio} onChange={handleChange} rows={3}
          className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">Phone</label>
          <input name="phone" value={form.phone} onChange={handleChange}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input name="email" type="email" value={form.email} onChange={handleChange}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400" />
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-semibold transition">
          {initial?._id ? 'Update' : 'Add Trainer'}
        </button>
        <button type="button" onClick={onClose} className="flex-1 border py-2 rounded-lg text-gray-600 hover:bg-gray-50 transition">Cancel</button>
      </div>
    </form>
  );
}

export default function TrainersPage() {
  const { user } = useAuth();
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);

  const fetchTrainers = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/trainers');
      setTrainers(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTrainers(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this trainer?')) return;
    await API.delete(`/trainers/${id}`);
    fetchTrainers();
  };

  const specializationColors = {
    'Yoga': 'bg-purple-100 text-purple-700',
    'CrossFit': 'bg-red-100 text-red-700',
    'Pilates': 'bg-green-100 text-green-700',
    'Cardio': 'bg-orange-100 text-orange-700',
    'Strength': 'bg-blue-100 text-blue-700',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Trainers</h1>
        {user?.role === 'admin' && (
          <button onClick={() => { setSelected(null); setModal('form'); }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold transition">
            + Add Trainer
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center mt-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>
      ) : trainers.length === 0 ? (
        <p className="text-gray-400 text-center mt-20">No trainers found.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {trainers.map(t => (
            <div key={t._id} className="bg-white rounded-xl shadow hover:shadow-md transition p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-2xl font-bold text-gray-600">
                  {t.name.charAt(0)}
                </div>
                {t.specialization && (
                  <span className={`text-xs px-2 py-1 rounded-full font-semibold ${specializationColors[t.specialization] || 'bg-gray-100 text-gray-600'}`}>
                    {t.specialization}
                  </span>
                )}
              </div>
              <h3 className="font-bold text-gray-800 text-lg mt-2">{t.name}</h3>
              {t.bio && <p className="text-sm text-gray-500 mt-1 line-clamp-2">{t.bio}</p>}
              {t.email && <p className="text-xs text-gray-400 mt-2">✉️ {t.email}</p>}
              {t.phone && <p className="text-xs text-gray-400">📞 {t.phone}</p>}
              {user?.role === 'admin' && (
                <div className="flex gap-2 mt-4">
                  <button onClick={() => { setSelected(t); setModal('form'); }}
                    className="flex-1 border border-blue-400 text-blue-500 hover:bg-blue-50 py-1.5 rounded-lg text-sm font-medium transition">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(t._id)}
                    className="border border-red-400 text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg text-sm font-medium transition">
                    ✕
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {modal === 'form' && (
        <Modal title={selected ? 'Edit Trainer' : 'Add Trainer'} onClose={() => setModal(null)}>
          <TrainerForm initial={selected} onSave={() => { setModal(null); fetchTrainers(); }} onClose={() => setModal(null)} />
        </Modal>
      )}
    </div>
  );
}
