import { useEffect, useState } from 'react';
import API from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import Modal from '../components/Modal';

function MembershipForm({ initial, onSave, onClose }) {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(initial || { userId: '', plan: 'basic', startDate: '', endDate: '', isActive: true });
  const [error, setError] = useState('');

  useEffect(() => {
    API.get('/users').then(r => setUsers(r.data.filter(u => u.role === 'member'))).catch(() => {});
  }, []);

  const handleChange = e => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm({ ...form, [e.target.name]: val });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    try {
      if (initial?._id) {
        await API.put(`/memberships/${initial._id}`, form);
      } else {
        await API.post('/memberships', form);
      }
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || 'Error');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="text-red-500 text-sm">{error}</div>}
      {!initial && (
        <div>
          <label className="block text-sm font-medium mb-1">Member</label>
          <select name="userId" value={form.userId} onChange={handleChange} required
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400">
            <option value="">Select member</option>
            {users.map(u => <option key={u._id} value={u._id}>{u.username} ({u.email})</option>)}
          </select>
        </div>
      )}
      <div>
        <label className="block text-sm font-medium mb-1">Plan</label>
        <select name="plan" value={form.plan} onChange={handleChange}
          className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400">
          <option value="basic">Basic</option>
          <option value="standard">Standard</option>
          <option value="premium">Premium</option>
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">Start Date</label>
          <input name="startDate" type="date" value={form.startDate ? form.startDate.slice(0,10) : ''} onChange={handleChange} required
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">End Date</label>
          <input name="endDate" type="date" value={form.endDate ? form.endDate.slice(0,10) : ''} onChange={handleChange} required
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400" />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <input type="checkbox" name="isActive" id="isActive" checked={form.isActive} onChange={handleChange} className="w-4 h-4" />
        <label htmlFor="isActive" className="text-sm">Active</label>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" className="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-lg font-semibold transition">
          {initial?._id ? 'Update' : 'Create'}
        </button>
        <button type="button" onClick={onClose} className="flex-1 border py-2 rounded-lg text-gray-600 hover:bg-gray-50 transition">Cancel</button>
      </div>
    </form>
  );
}

const planBadge = { basic: 'bg-gray-100 text-gray-700', standard: 'bg-blue-100 text-blue-700', premium: 'bg-yellow-100 text-yellow-700' };

export default function MembershipsPage() {
  const { user } = useAuth();
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);

  const fetchMemberships = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/memberships');
      setMemberships(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchMemberships(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete membership?')) return;
    await API.delete(`/memberships/${id}`);
    fetchMemberships();
  };

  if (loading) return <div className="flex justify-center mt-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div></div>;

  // Member view — just their own membership
  if (user?.role === 'member') {
    const m = memberships[0];
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">My Membership</h1>
        {m ? (
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="text-center mb-6">
              <span className={`inline-block px-4 py-2 rounded-full text-lg font-bold capitalize ${planBadge[m.plan]}`}>{m.plan} Plan</span>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Start date</span><strong>{new Date(m.startDate).toLocaleDateString()}</strong></div>
              <div className="flex justify-between"><span className="text-gray-500">End date</span><strong>{new Date(m.endDate).toLocaleDateString()}</strong></div>
              <div className="flex justify-between"><span className="text-gray-500">Status</span>
                <span className={m.isActive ? 'text-green-600 font-semibold' : 'text-red-500 font-semibold'}>
                  {m.isActive ? '✅ Active' : '❌ Inactive'}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow p-8 text-center text-gray-400">
            No membership found. Contact an admin to get started.
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Memberships</h1>
        <button onClick={() => { setSelected(null); setModal('form'); }}
          className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-semibold transition">
          + Add Membership
        </button>
      </div>

      {memberships.length === 0 ? (
        <p className="text-gray-400 text-center mt-20">No memberships found.</p>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Member</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Plan</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Start</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">End</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Status</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {memberships.map(m => (
                <tr key={m._id} className="border-b hover:bg-gray-50">
                  <td className="px-5 py-3">
                    <p className="font-medium">{m.userId?.username}</p>
                    <p className="text-xs text-gray-400">{m.userId?.email}</p>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${planBadge[m.plan]}`}>{m.plan}</span>
                  </td>
                  <td className="px-5 py-3 text-gray-500">{new Date(m.startDate).toLocaleDateString()}</td>
                  <td className="px-5 py-3 text-gray-500">{new Date(m.endDate).toLocaleDateString()}</td>
                  <td className="px-5 py-3">
                    <span className={m.isActive ? 'text-green-600' : 'text-red-500'}>{m.isActive ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => { setSelected(m); setModal('form'); }}
                        className="text-blue-500 border border-blue-300 px-2 py-1 rounded text-xs hover:bg-blue-50 transition">Edit</button>
                      <button onClick={() => handleDelete(m._id)}
                        className="text-red-500 border border-red-300 px-2 py-1 rounded text-xs hover:bg-red-50 transition">Del</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal === 'form' && (
        <Modal title={selected ? 'Edit Membership' : 'Add Membership'} onClose={() => setModal(null)}>
          <MembershipForm initial={selected} onSave={() => { setModal(null); fetchMemberships(); }} onClose={() => setModal(null)} />
        </Modal>
      )}
    </div>
  );
}
