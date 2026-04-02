import { FiUsers, FiDollarSign, FiHeart, FiAward, FiTrendingUp } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

const monthlyData = [
  { month: 'Oct', users: 180, revenue: 1798, charity: 180 },
  { month: 'Nov', users: 210, revenue: 2097, charity: 210 },
  { month: 'Dec', users: 235, revenue: 2348, charity: 235 },
  { month: 'Jan', users: 260, revenue: 2597, charity: 260 },
  { month: 'Feb', users: 281, revenue: 2807, charity: 281 },
  { month: 'Mar', users: 312, revenue: 3117, charity: 312 },
];

const charityData = [
  { name: 'Golf for Youth', value: 12450, color: '#6C63FF' },
  { name: 'Veterans', value: 15200, color: '#00D9A6' },
  { name: 'Swing for Hope', value: 9500, color: '#FFD93D' },
  { name: 'Others', value: 8650, color: '#FF6B6B' },
];

const drawStats = [
  { month: 'Jan', pool: 2450, winners: 3 },
  { month: 'Feb', pool: 2675, winners: 3 },
  { month: 'Mar', pool: 2850, winners: 3 },
];

export default function Reports() {
  return (
    <div id="reports-page" style={{animation:'fadeIn 0.4s ease'}}>
      <div className="page-header">
        <h1 className="page-title">Reports & Analytics</h1>
        <p className="page-description">Platform performance metrics and insights.</p>
      </div>

      <div className="stats-grid mb-8">
        <div className="stat-card" style={{'--stat-accent':'var(--gradient-primary)'}}><div className="stat-icon" style={{background:'rgba(108,99,255,0.15)',color:'var(--color-primary-light)'}}><FiUsers/></div><div className="stat-value" style={{color:'var(--color-primary-light)'}}>2,847</div><div className="stat-label">Total Users</div></div>
        <div className="stat-card" style={{'--stat-accent':'var(--gradient-gold)'}}><div className="stat-icon" style={{background:'rgba(255,217,61,0.15)',color:'var(--color-gold)'}}><FiAward/></div><div className="stat-value" style={{color:'var(--color-gold)'}}>£7,975</div><div className="stat-label">Total Prize Pool</div></div>
        <div className="stat-card" style={{'--stat-accent':'linear-gradient(135deg,#00D9A6,#00B88A)'}}><div className="stat-icon" style={{background:'rgba(0,217,166,0.15)',color:'var(--color-secondary)'}}><FiHeart/></div><div className="stat-value" style={{color:'var(--color-secondary)'}}>£45,800</div><div className="stat-label">Charity Total</div></div>
        <div className="stat-card" style={{'--stat-accent':'linear-gradient(135deg,#FF6B6B,#E05555)'}}><div className="stat-icon" style={{background:'rgba(255,107,107,0.15)',color:'var(--color-accent)'}}><FiTrendingUp/></div><div className="stat-value" style={{color:'var(--color-accent)'}}>9</div><div className="stat-label">Draw Winners</div></div>
      </div>

      <div className="grid-2 mb-8">
        <div className="glass-card no-hover">
          <h3 style={{fontSize:'var(--font-size-lg)',fontWeight:700,marginBottom:'var(--space-4)'}}>User Growth</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" stroke="#6B6B8A" fontSize={12} />
              <YAxis stroke="#6B6B8A" fontSize={12} />
              <Tooltip contentStyle={{background:'#16162A',border:'1px solid rgba(255,255,255,0.1)',borderRadius:8,color:'#E8E8F0'}} />
              <Line type="monotone" dataKey="users" stroke="#6C63FF" strokeWidth={3} dot={{fill:'#6C63FF',r:5}} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card no-hover">
          <h3 style={{fontSize:'var(--font-size-lg)',fontWeight:700,marginBottom:'var(--space-4)'}}>Revenue (£)</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" stroke="#6B6B8A" fontSize={12} />
              <YAxis stroke="#6B6B8A" fontSize={12} />
              <Tooltip contentStyle={{background:'#16162A',border:'1px solid rgba(255,255,255,0.1)',borderRadius:8,color:'#E8E8F0'}} />
              <Bar dataKey="revenue" fill="#00D9A6" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid-2">
        <div className="glass-card no-hover">
          <h3 style={{fontSize:'var(--font-size-lg)',fontWeight:700,marginBottom:'var(--space-4)'}}>Charity Distribution</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={charityData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({name,percent})=>`${name} ${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                {charityData.map((entry,i)=>(<Cell key={i} fill={entry.color}/>))}
              </Pie>
              <Tooltip contentStyle={{background:'#16162A',border:'1px solid rgba(255,255,255,0.1)',borderRadius:8,color:'#E8E8F0'}} formatter={(v)=>`£${v.toLocaleString()}`} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card no-hover">
          <h3 style={{fontSize:'var(--font-size-lg)',fontWeight:700,marginBottom:'var(--space-4)'}}>Draw Statistics</h3>
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr><th>Month</th><th>Pool</th><th>Winners</th></tr></thead>
              <tbody>
                {drawStats.map(d=>(<tr key={d.month}><td className="font-semibold">{d.month}</td><td className="font-bold" style={{color:'var(--color-gold)'}}>£{d.pool}</td><td>{d.winners}</td></tr>))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
