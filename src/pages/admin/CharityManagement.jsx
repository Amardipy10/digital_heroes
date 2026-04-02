import { useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiStar, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';

const INITIAL_CHARITIES = [
  { id: 'c1', name: 'Golf for Youth', description: 'Introducing underprivileged children to golf through free coaching and equipment.', category: 'Youth', is_featured: true, total_received: 1245000 },
  { id: 'c2', name: 'Green Earth Foundation', description: 'Preserving golf course ecosystems and surrounding natural habitats.', category: 'Environment', is_featured: false, total_received: 890000 },
  { id: 'c3', name: 'Veterans on the Green', description: 'Therapeutic golf experiences for military veterans.', category: 'Veterans', is_featured: true, total_received: 1520000 },
  { id: 'c4', name: 'Community Golf Trust', description: 'Building accessible golf facilities in underserved communities.', category: 'Community', is_featured: false, total_received: 675000 },
  { id: 'c5', name: 'Swing for Hope', description: 'Using golf as therapy for mental health challenges.', category: 'Mental Health', is_featured: true, total_received: 950000 },
  { id: 'c6', name: 'Fairway Future', description: 'Scholarships for talented young golfers from disadvantaged backgrounds.', category: 'Education', is_featured: false, total_received: 430000 },
];

export default function CharityManagement() {
  const [charities, setCharities] = useState(INITIAL_CHARITIES);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '', category: '', is_featured: false });
  const [editing, setEditing] = useState(null);

  const filtered = charities.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.description) {
      toast.error('Name and description are required');
      return;
    }
    if (editing) {
      setCharities(prev => prev.map(c => c.id === editing.id ? { ...c, ...formData } : c));
      toast.success('Charity updated!');
    } else {
      setCharities(prev => [...prev, { id: 'c' + Date.now(), ...formData, total_received: 0 }]);
      toast.success('Charity added!');
    }
    setShowForm(false);
    setEditing(null);
    setFormData({ name: '', description: '', category: '', is_featured: false });
  };

  const handleEdit = (charity) => {
    setEditing(charity);
    setFormData({ name: charity.name, description: charity.description, category: charity.category, is_featured: charity.is_featured });
    setShowForm(true);
  };

  const handleDelete = (id) => {
    setCharities(prev => prev.filter(c => c.id !== id));
    toast.success('Charity removed');
  };

  const toggleFeatured = (id) => {
    setCharities(prev => prev.map(c => c.id === id ? { ...c, is_featured: !c.is_featured } : c));
  };

  return (
    <div className="charity-mgmt" id="charity-management-page">
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title">Charity Management</h1>
          <p className="page-description">Add, edit, and manage charities on the platform.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setShowForm(true); setEditing(null); setFormData({ name: '', description: '', category: '', is_featured: false }); }} id="add-charity-btn">
          <FiPlus /> Add Charity
        </button>
      </div>

      <div className="flex gap-4 mb-6" style={{ position: 'relative' }}>
        <FiSearch style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
        <input type="text" className="form-input" placeholder="Search charities..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: '40px' }} />
      </div>

      <div className="table-wrapper glass-card no-hover" style={{ padding: 0 }}>
        <table className="data-table" id="charities-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Total Received</th>
              <th>Featured</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id}>
                <td>
                  <div>
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-xs text-muted" style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.description}</p>
                  </div>
                </td>
                <td><span className="badge badge-primary">{c.category}</span></td>
                <td className="font-bold text-success">£{(c.total_received / 100).toLocaleString()}</td>
                <td>
                  <button
                    className={`btn btn-icon btn-sm ${c.is_featured ? 'btn-gold' : 'btn-secondary'}`}
                    onClick={() => toggleFeatured(c.id)}
                    title={c.is_featured ? 'Remove featured' : 'Make featured'}
                  >
                    <FiStar />
                  </button>
                </td>
                <td>
                  <div className="flex gap-1">
                    <button className="btn btn-icon btn-secondary btn-sm" onClick={() => handleEdit(c)}><FiEdit2 /></button>
                    <button className="btn btn-icon btn-danger btn-sm" onClick={() => handleDelete(c.id)}><FiTrash2 /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editing ? 'Edit Charity' : 'Add New Charity'}</h3>
              <button className="btn btn-icon btn-secondary" onClick={() => setShowForm(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Charity Name</label>
                  <input type="text" className="form-input" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Enter charity name" id="charity-name-input" />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-input" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Describe the charity..." id="charity-desc-input" />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-select" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} id="charity-category-input">
                    <option value="">Select category</option>
                    <option value="Youth">Youth</option>
                    <option value="Environment">Environment</option>
                    <option value="Veterans">Veterans</option>
                    <option value="Community">Community</option>
                    <option value="Mental Health">Mental Health</option>
                    <option value="Education">Education</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="flex items-center gap-2" style={{ cursor: 'pointer' }}>
                    <input type="checkbox" checked={formData.is_featured} onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })} />
                    <span className="text-sm">Featured on homepage</span>
                  </label>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Add Charity'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
