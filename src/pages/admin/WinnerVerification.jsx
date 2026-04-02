import { useState } from 'react';
import { FiCheck, FiX, FiEye, FiDollarSign } from 'react-icons/fi';
import { formatCurrency } from '../../utils/prizeCalculator';
import toast from 'react-hot-toast';

const DEMO = [
  { id: 'v1', user_name: 'James Wilson', draw: 'Mar 2026', match: '3-Match', prize: 2375, status: 'pending', date: '2026-03-31', pay: null },
  { id: 'v2', user_name: 'Sarah Knight', draw: 'Mar 2026', match: '3-Match', prize: 2375, status: 'pending', date: '2026-03-31', pay: null },
  { id: 'v3', user_name: 'Emma Roberts', draw: 'Feb 2026', match: '5-Match', prize: 107000, status: 'approved', date: '2026-03-01', pay: 'paid' },
  { id: 'v4', user_name: 'David Palmer', draw: 'Feb 2026', match: '4-Match', prize: 31208, status: 'approved', date: '2026-03-02', pay: 'pending' },
  { id: 'v5', user_name: 'Tom Brown', draw: 'Jan 2026', match: '4-Match', prize: 28583, status: 'approved', date: '2026-02-01', pay: 'paid' },
];

export default function WinnerVerification() {
  const [items, setItems] = useState(DEMO);
  const [filter, setFilter] = useState('all');
  const filtered = items.filter(v => filter === 'all' || v.status === filter);

  const verify = (id, action) => {
    setItems(p => p.map(v => v.id === id ? { ...v, status: action === 'approve' ? 'approved' : 'rejected', pay: action === 'approve' ? 'pending' : null } : v));
    toast.success(action === 'approve' ? 'Approved!' : 'Rejected');
  };

  const markPaid = (id) => {
    setItems(p => p.map(v => v.id === id ? { ...v, pay: 'paid' } : v));
    toast.success('Marked as paid!');
  };

  return (
    <div id="winner-verification-page">
      <div className="page-header">
        <h1 className="page-title">Winner Verification</h1>
        <p className="page-description">Review submissions, approve/reject, and manage payouts.</p>
      </div>
      <div className="stats-grid mb-6">
        <div className="stat-card" style={{'--stat-accent':'var(--gradient-gold)'}}><div className="stat-value" style={{color:'var(--color-gold)'}}>{items.filter(v=>v.status==='pending').length}</div><div className="stat-label">Pending</div></div>
        <div className="stat-card" style={{'--stat-accent':'linear-gradient(135deg,#00D9A6,#00B88A)'}}><div className="stat-value" style={{color:'var(--color-secondary)'}}>{items.filter(v=>v.status==='approved').length}</div><div className="stat-label">Approved</div></div>
        <div className="stat-card" style={{'--stat-accent':'linear-gradient(135deg,#FF6B6B,#E05555)'}}><div className="stat-value" style={{color:'var(--color-accent)'}}>{formatCurrency(items.filter(v=>v.pay==='pending').reduce((s,v)=>s+v.prize,0))}</div><div className="stat-label">Outstanding</div></div>
      </div>
      <div className="tabs mb-6">{['all','pending','approved','rejected'].map(f=>(<button key={f} className={`tab ${filter===f?'active':''}`} onClick={()=>setFilter(f)}>{f.charAt(0).toUpperCase()+f.slice(1)}</button>))}</div>
      <div style={{display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
        {filtered.map(v=>(
          <div key={v.id} className="glass-card no-hover">
            <div className="flex justify-between items-start flex-wrap gap-4">
              <div><h3 className="font-bold">{v.user_name}</h3><p className="text-sm text-muted">{v.draw}</p><div className="flex gap-2 mt-2"><span className={`badge ${v.match.includes('5')?'badge-gold':v.match.includes('4')?'badge-primary':'badge-success'}`}>{v.match}</span><span className={`badge badge-${v.status==='approved'?'success':v.status==='rejected'?'danger':'warning'}`}>{v.status}</span></div></div>
              <div className="text-right"><p className="text-xs text-muted">Prize</p><p className="text-2xl font-bold" style={{color:'var(--color-gold)'}}>{formatCurrency(v.prize)}</p>{v.pay&&<span className={`badge badge-${v.pay==='paid'?'success':'warning'} mt-1`}>{v.pay}</span>}</div>
            </div>
            <div className="flex gap-2 mt-4 pt-4" style={{borderTop:'1px solid var(--color-border)'}}>
              <span className="text-xs text-muted" style={{flex:1}}>Submitted: {v.date}</span>
              {v.status==='pending'&&<><button className="btn btn-success btn-sm" onClick={()=>verify(v.id,'approve')}><FiCheck/> Approve</button><button className="btn btn-danger btn-sm" onClick={()=>verify(v.id,'reject')}><FiX/> Reject</button></>}
              {v.status==='approved'&&v.pay==='pending'&&<button className="btn btn-gold btn-sm" onClick={()=>markPaid(v.id)}><FiDollarSign/> Mark Paid</button>}
            </div>
          </div>
        ))}
        {filtered.length===0&&<div className="empty-state"><div className="empty-icon">✅</div><h3 className="empty-title">All caught up!</h3></div>}
      </div>
    </div>
  );
}
