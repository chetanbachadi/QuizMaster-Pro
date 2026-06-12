import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import AdminLayout from '../../components/admin/AdminLayout';
import { FiRefreshCw, FiTrash2, FiChevronDown, FiChevronUp, FiAward, FiClock, FiActivity, FiUsers } from 'react-icons/fi';

const formatTime = (s) => {
  if (!s) return '0m 0s';
  return `${Math.floor(s / 60)}m ${s % 60}s`;
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = () => {
    api.get('/admin/users')
      .then(r => setUsers(r.data))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  };

  const handleReset = async (userId, quizId, roll) => {
    if (!confirm(`Re-enable attempt for user ${roll}?`)) return;
    try {
      await api.post(`/admin/users/${userId}/quizzes/${quizId}/reset`);
      toast.success('Attempt re-enabled');
      fetchUsers();
    } catch {
      toast.error('Failed to reset');
    }
  };

  const handleDeleteAttempt = async (userId, quizId, roll) => {
    if (!confirm(`Delete attempt for user ${roll}? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/users/${userId}/quizzes/${quizId}/attempt`);
      toast.success('Attempt deleted');
      fetchUsers();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const filtered = users.filter(u =>
    u.roll_number.toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    total: users.length,
    online: users.filter(u => u.isLoggedIn).length,
    attempted: users.filter(u => u.attempts?.length > 0).length,
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="font-display font-bold text-2xl text-white mb-1">Users</h1>
        <p className="text-slate-400 text-sm">{users.length} registered students</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { icon: FiUsers, label: 'Total', value: stats.total, color: 'text-primary-400' },
          { icon: FiActivity, label: 'Online', value: stats.online, color: 'text-green-400' },
          { icon: FiAward, label: 'Attempted', value: stats.attempted, color: 'text-accent-400' },
        ].map(s => (
          <div key={s.label} className="card text-center">
            <s.icon className={`${s.color} text-xl mx-auto mb-1.5`} />
            <div className="font-display font-bold text-2xl text-white">{s.value}</div>
            <div className="text-slate-400 text-xs">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <input type="text" className="input-field mb-4 max-w-xs"
        placeholder="Search by roll number..." value={search}
        onChange={e => setSearch(e.target.value)} />

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <div key={i} className="card shimmer h-16" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-12 text-slate-400">
          <FiUsers className="text-4xl mx-auto mb-3 opacity-30" />
          <p>{search ? 'No users match your search' : 'No students registered yet'}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((user, i) => (
            <motion.div key={user._id}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="card border border-surface-600">
              {/* User row */}
              <div className="flex items-center gap-3 cursor-pointer"
                onClick={() => setExpanded(expanded === user._id ? null : user._id)}>
                <div className="w-9 h-9 bg-surface-700 rounded-xl flex items-center justify-center font-display font-bold text-sm text-primary-400 shrink-0">
                  {user.roll_number.slice(-2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-semibold text-white font-mono">{user.roll_number}</span>
                    {user.isLoggedIn && (
                      <span className="badge bg-green-500/15 text-green-400 text-xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse inline-block mr-1" />
                        Online
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 font-body">
                    {user.attempts?.length || 0} attempt{user.attempts?.length !== 1 ? 's' : ''}
                    {user.lastLogin && ` · Last login: ${new Date(user.lastLogin).toLocaleDateString()}`}
                  </div>
                </div>
                {user.attempts?.length > 0 && (
                  <div className="text-right shrink-0 hidden sm:block">
                    <div className="font-mono text-sm text-white">
                      {Math.round(user.attempts.reduce((s, a) => s + a.percentage, 0) / user.attempts.length)}%
                    </div>
                    <div className="text-xs text-slate-500">avg score</div>
                  </div>
                )}
                <div className="text-slate-500 shrink-0">
                  {expanded === user._id ? <FiChevronUp /> : <FiChevronDown />}
                </div>
              </div>

              {/* Expanded: attempt details */}
              {expanded === user._id && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                  className="mt-4 pt-4 border-t border-surface-700 overflow-hidden">
                  {user.attempts?.length === 0 ? (
                    <p className="text-slate-500 text-sm text-center py-2">No attempts yet</p>
                  ) : (
                    <div className="space-y-2">
                      {user.attempts.map(a => (
                        <div key={a._id}
                          className="flex items-center justify-between bg-surface-700 rounded-xl px-4 py-3 gap-3">
                          <div className="flex-1 min-w-0">
                            <p className="font-display font-medium text-sm text-white truncate">
                              {a.quiz?.title || 'Unknown Quiz'}
                            </p>
                            <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                              <span className="flex items-center gap-1">
                                <FiAward className="text-xs" />
                                <span className={`font-mono font-semibold ${a.percentage >= 75 ? 'text-green-400' : a.percentage >= 50 ? 'text-amber-400' : 'text-red-400'}`}>
                                  {a.score}/{a.quiz?.totalMarks} ({a.percentage}%)
                                </span>
                              </span>
                              <span className="flex items-center gap-1">
                                <FiClock className="text-xs" /> {formatTime(a.timeTaken)}
                              </span>
                              <span>{new Date(a.submittedAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {!a.isResetAllowed && (
                              <button onClick={() => handleReset(user._id, a.quiz?._id, user.roll_number)}
                                className="flex items-center gap-1 text-xs text-primary-400 hover:text-primary-300 transition-colors font-display">
                                <FiRefreshCw className="text-xs" /> Re-enable
                              </button>
                            )}
                            {a.isResetAllowed && (
                              <span className="text-xs text-amber-400 font-display">Reset pending</span>
                            )}
                            <button onClick={() => handleDeleteAttempt(user._id, a.quiz?._id, user.roll_number)}
                              className="p-1.5 text-slate-500 hover:text-red-400 transition-colors">
                              <FiTrash2 className="text-xs" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
