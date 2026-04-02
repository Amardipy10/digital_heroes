import { useState } from 'react';
import { FiSearch, FiEdit2, FiTrash2, FiEye, FiFilter } from 'react-icons/fi';

const DEMO_USERS = [
  { id: 'u1', full_name: 'James Wilson', email: 'james@example.com', role: 'user', status: 'active', plan: 'monthly', scores: 5, joined: '2026-01-15' },
  { id: 'u2', full_name: 'Sarah Knight', email: 'sarah@example.com', role: 'user', status: 'active', plan: 'yearly', scores: 5, joined: '2025-11-20' },
  { id: 'u3', full_name: 'Michael Turner', email: 'michael@example.com', role: 'user', status: 'active', plan: 'monthly', scores: 3, joined: '2026-02-08' },
  { id: 'u4', full_name: 'Emma Roberts', email: 'emma@example.com', role: 'user', status: 'lapsed', plan: 'monthly', scores: 5, joined: '2025-09-12' },
  { id: 'u5', full_name: 'David Palmer', email: 'david@example.com', role: 'user', status: 'active', plan: 'yearly', scores: 4, joined: '2026-03-01' },
  { id: 'u6', full_name: 'Lucy Harris', email: 'lucy@example.com', role: 'user', status: 'cancelled', plan: 'monthly', scores: 5, joined: '2025-10-05' },
  { id: 'u7', full_name: 'Tom Brown', email: 'tom@example.com', role: 'user', status: 'active', plan: 'monthly', scores: 2, joined: '2026-03-20' },
  { id: 'u8', full_name: 'Sarah Admin', email: 'admin@golfcharity.com', role: 'admin', status: 'active', plan: 'yearly', scores: 5, joined: '2025-01-01' },
];

export default function UserManagement() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [editUser, setEditUser] = useState(null);

  const filtered = DEMO_USERS.filter(u => {
    const matchSearch = u.full_name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || u.status === filter || u.role === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="user-mgmt" id="user-management-page">
      <div className="page-header">
        <h1 className="page-title">User Management</h1>
        <p className="page-description">View and manage all registered users, their profiles, and subscriptions.</p>
      </div>

      {/* Search & Filter */}
      <div className="flex gap-4 mb-6 flex-wrap" style={{ alignItems: 'center' }}>
        <div className="search-box" style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
          <FiSearch style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
          <input
            type="text"
            className="form-input"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '40px' }}
            id="user-search"
          />
        </div>
        <div className="tabs" style={{ marginBottom: 0 }}>
          {['all', 'active', 'lapsed', 'cancelled', 'admin'].map(f => (
            <button key={f} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="table-wrapper glass-card no-hover" style={{ padding: 0 }}>
        <table className="data-table" id="users-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Status</th>
              <th>Plan</th>
              <th>Scores</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(u => (
              <tr key={u.id}>
                <td>
                  <div>
                    <p className="font-semibold">{u.full_name}</p>
                    <p className="text-xs text-muted">{u.email}</p>
                  </div>
                </td>
                <td><span className={`badge ${u.role === 'admin' ? 'badge-gold' : 'badge-primary'}`}>{u.role}</span></td>
                <td><span className={`badge badge-${u.status === 'active' ? 'success' : u.status === 'lapsed' ? 'danger' : 'warning'}`}>{u.status}</span></td>
                <td className="text-sm" style={{ textTransform: 'capitalize' }}>{u.plan}</td>
                <td className="text-sm">{u.scores}/5</td>
                <td className="text-sm text-muted">{u.joined}</td>
                <td>
                  <div className="flex gap-1">
                    <button className="btn btn-icon btn-secondary btn-sm" title="View" onClick={() => setEditUser(u)}><FiEye /></button>
                    <button className="btn btn-icon btn-secondary btn-sm" title="Edit" onClick={() => setEditUser(u)}><FiEdit2 /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-sm text-muted mt-4">{filtered.length} user{filtered.length !== 1 ? 's' : ''} found</p>

      {/* Edit Modal */}
      {editUser && (
        <div className="modal-overlay" onClick={() => setEditUser(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>User Details — {editUser.full_name}</h3>
              <button className="btn btn-icon btn-secondary" onClick={() => setEditUser(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input type="text" className="form-input" defaultValue={editUser.full_name} />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input type="email" className="form-input" defaultValue={editUser.email} disabled />
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <select className="form-select" defaultValue={editUser.role}>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Subscription Status</label>
                <select className="form-select" defaultValue={editUser.status}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="lapsed">Lapsed</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setEditUser(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => setEditUser(null)}>Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
