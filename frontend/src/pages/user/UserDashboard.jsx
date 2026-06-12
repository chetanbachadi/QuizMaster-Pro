import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { FiLogOut, FiClock, FiCheckCircle, FiPlayCircle, FiAward, FiBookOpen, FiLock } from 'react-icons/fi';
import { HiSparkles } from 'react-icons/hi';

const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
};

export default function UserDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/user/dashboard')
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const stats = {
    total: data.length,
    completed: data.filter(d => d.attempt?.status === 'completed').length,
    avgScore: data.filter(d => d.attempt?.status === 'completed').length > 0
      ? Math.round(data.filter(d => d.attempt?.status === 'completed').reduce((s, d) => s + d.attempt.percentage, 0) /
          data.filter(d => d.attempt?.status === 'completed').length)
      : 0,
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/30">
            <HiSparkles className="text-white text-xl" />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl text-white">QuizMaster Pro</h1>
            <p className="text-slate-400 text-sm">Roll No: <span className="text-primary-400 font-mono">{user.roll_number}</span></p>
          </div>
        </div>
        <button onClick={handleLogout} className="flex items-center gap-2 text-slate-400 hover:text-red-400 transition-colors text-sm font-display">
          <FiLogOut /> Logout
        </button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total Quizzes', value: stats.total, icon: FiBookOpen, color: 'text-primary-400' },
          { label: 'Completed', value: stats.completed, icon: FiCheckCircle, color: 'text-green-400' },
          { label: 'Avg Score', value: `${stats.avgScore}%`, icon: FiAward, color: 'text-accent-400' },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }} className="card text-center">
            <s.icon className={`${s.color} text-2xl mx-auto mb-2`} />
            <div className="font-display font-bold text-2xl text-white">{s.value}</div>
            <div className="text-slate-400 text-xs mt-1">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Quiz List */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
        <h2 className="font-display font-semibold text-lg text-white mb-4">Available Quizzes</h2>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="card shimmer h-24" />)}
          </div>
        ) : data.length === 0 ? (
          <div className="card text-center py-12 text-slate-400">
            <FiBookOpen className="text-4xl mx-auto mb-3 opacity-30" />
            <p>No quizzes available yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {data.map(({ quiz, attempt }, i) => {
              const completed = attempt?.status === 'completed';
              const canAttempt = !completed || attempt?.isResetAllowed;
              return (
                <motion.div key={quiz._id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="card-hover flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-display font-semibold text-white truncate">{quiz.title}</h3>
                      {quiz.category && (
                        <span className="badge bg-primary-500/15 text-primary-400">{quiz.category}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-slate-400">
                      <span className="flex items-center gap-1"><FiClock className="text-xs" /> {quiz.timerMinutes}min</span>
                      <span className="flex items-center gap-1"><FiBookOpen className="text-xs" /> {quiz.questions?.length || 0} Qs</span>
                      <span className="flex items-center gap-1"><FiAward className="text-xs" /> {quiz.totalMarks} marks</span>
                    </div>
                    {completed && (
                      <div className="mt-2 flex items-center gap-3 text-sm">
                        <span className="text-green-400 font-mono font-semibold">{attempt.score}/{attempt.totalMarks}</span>
                        <span className="text-slate-400">({attempt.percentage}%)</span>
                        <span className="text-slate-500 flex items-center gap-1">
                          <FiClock className="text-xs" /> {formatTime(attempt.timeTaken)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    {completed ? (
                      <>
                        <span className="badge bg-green-500/15 text-green-400">
                          <FiCheckCircle className="text-xs" /> Completed
                        </span>
                        <div className="flex gap-2">
                          <Link to={`/quiz/${quiz._id}/result`}
                            className="text-xs text-primary-400 hover:text-primary-300 transition-colors font-display">
                            View Result
                          </Link>
                          {attempt?.isResetAllowed && (
                            <Link to={`/quiz/${quiz._id}`}
                              className="text-xs text-accent-400 hover:text-accent-300 transition-colors font-display">
                              Retry
                            </Link>
                          )}
                        </div>
                      </>
                    ) : (
                      <Link to={`/quiz/${quiz._id}`}
                        className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
                        <FiPlayCircle /> Start Quiz
                      </Link>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}
