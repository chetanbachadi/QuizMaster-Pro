import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import AdminLayout from '../../components/admin/AdminLayout';
import {
  FiUsers, FiBookOpen, FiCheckSquare, FiActivity, FiAward, FiTrendingUp, FiClock, FiPlus
} from 'react-icons/fi';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

const StatCard = ({ icon: Icon, label, value, color, delay = 0 }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
    transition={{ delay }} className="stat-card">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-slate-400 text-sm font-display mb-1">{label}</p>
        <p className="font-display font-bold text-3xl text-white">{value}</p>
      </div>
      <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center shrink-0`}>
        <Icon className="text-white text-xl" />
      </div>
    </div>
  </motion.div>
);

const COLORS = ['#0ea5e9', '#f97316', '#22c55e', '#a855f7', '#f43f5e'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-700 border border-surface-600 rounded-xl px-4 py-3 text-sm">
      <p className="font-display font-semibold text-white mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }} className="font-mono">
          {p.name}: {p.value}{p.name.includes('Score') || p.name.includes('%') ? '%' : ''}
        </p>
      ))}
    </div>
  );
};

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <AdminLayout>
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </AdminLayout>
  );

  const pieData = data ? [
    { name: 'Attempted', value: data.usersAttempted },
    { name: 'Not Attempted', value: data.usersNotAttempted },
  ] : [];

  const formatAvgTime = (s) => {
    if (!s) return '0m';
    return `${Math.floor(s / 60)}m ${s % 60}s`;
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="font-display font-bold text-2xl text-white">Dashboard</h1>
        <p className="text-slate-400 text-sm mt-1">Overview of quiz platform activity</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={FiUsers} label="Total Students" value={data?.totalUsers || 0} color="bg-primary-500" delay={0} />
        <StatCard icon={FiBookOpen} label="Total Quizzes" value={data?.totalQuizzes || 0} color="bg-accent-500" delay={0.05} />
        <StatCard icon={FiCheckSquare} label="Total Attempts" value={data?.totalAttempts || 0} color="bg-green-500" delay={0.1} />
        <StatCard icon={FiActivity} label="Online Users" value={data?.activeUsers || 0} color="bg-purple-500" delay={0.15} />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={FiTrendingUp} label="Avg Score" value={`${data?.avgScore || 0}%`} color="bg-sky-500" delay={0.2} />
        <StatCard icon={FiAward} label="Highest Score" value={`${data?.highestScore || 0}%`} color="bg-yellow-500" delay={0.25} />
        <StatCard icon={FiUsers} label="Attempted" value={data?.usersAttempted || 0} color="bg-emerald-500" delay={0.3} />
        <StatCard icon={FiUsers} label="Not Attempted" value={data?.usersNotAttempted || 0} color="bg-red-500" delay={0.35} />
      </div>

      {/* Charts */}
      {/* <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
   
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="card">
          <h3 className="font-display font-semibold text-white mb-4">Participation</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
                paddingAngle={4} dataKey="value">
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', fontFamily: 'DM Sans' }} />
              <Legend formatter={(v) => <span style={{ color: '#94a3b8', fontFamily: 'DM Sans', fontSize: '12px' }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

    
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="card lg:col-span-2">
          <h3 className="font-display font-semibold text-white mb-4">Quiz Performance</h3>
          {data?.quizStats?.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data.quizStats} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="title" tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'DM Sans' }}
                  tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="avgScore" name="Avg Score %" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                <Bar dataKey="attempts" name="Attempts" fill="#f97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-slate-500 text-sm">No quiz data yet</div>
          )}
        </motion.div>
      </div> */}

      {/* Quiz stats table */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-white">Quiz Overview</h3>
          <Link to="/admin/quizzes/new" className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
            <FiPlus /> New Quiz
          </Link>
        </div>

        {data?.quizStats?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-400 font-display border-b border-surface-700">
                  <th className="text-left pb-3 font-medium">Quiz</th>
                  <th className="text-center pb-3 font-medium">Attempts</th>
                  <th className="text-center pb-3 font-medium">Avg Score</th>
                  <th className="text-center pb-3 font-medium">Avg Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-700">
                {data.quizStats.map(q => (
                  <tr key={q.quizId} className="text-slate-300">
                    <td className="py-3 font-display font-medium text-white">{q.title}</td>
                    <td className="py-3 text-center font-mono">{q.attempts}</td>
                    <td className="py-3 text-center">
                      <span className={`font-mono font-semibold ${q.avgScore >= 75 ? 'text-green-400' : q.avgScore >= 50 ? 'text-amber-400' : 'text-red-400'}`}>
                        {q.avgScore}%
                      </span>
                    </td>
                    <td className="py-3 text-center text-slate-400 font-mono">{formatAvgTime(q.avgTime)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-slate-500 text-sm">
            No quiz data yet. <Link to="/admin/quizzes/new" className="text-primary-400 hover:text-primary-300">Create your first quiz</Link>
          </div>
        )}
      </motion.div>
    </AdminLayout>
  );
}
