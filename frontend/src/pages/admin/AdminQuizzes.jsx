import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import AdminLayout from '../../components/admin/AdminLayout';
import { FiPlus, FiEdit2, FiTrash2, FiBookOpen, FiClock, FiAward, FiToggleLeft, FiToggleRight } from 'react-icons/fi';

export default function AdminQuizzes() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = () => {
    api.get('/admin/quizzes')
      .then(r => setQuizzes(r.data))
      .catch(() => toast.error('Failed to load quizzes'))
      .finally(() => setLoading(false));
  };

  const handleDelete = async (id, title) => {
    if (!confirm(`Delete "${title}"? This will also remove all attempts.`)) return;
    try {
      await api.delete(`/admin/quizzes/${id}`);
      toast.success('Quiz deleted');
      setQuizzes(prev => prev.filter(q => q._id !== id));
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleToggleActive = async (quiz) => {
    try {
      const updated = await api.put(`/admin/quizzes/${quiz._id}`, { isActive: !quiz.isActive });
      setQuizzes(prev => prev.map(q => q._id === quiz._id ? updated.data : q));
      toast.success(`Quiz ${!quiz.isActive ? 'activated' : 'deactivated'}`);
    } catch {
      toast.error('Failed to update');
    }
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl text-white">Quizzes</h1>
          <p className="text-slate-400 text-sm mt-1">{quizzes.length} quiz{quizzes.length !== 1 ? 'zes' : ''} total</p>
        </div>
        <Link to="/admin/quizzes/new" className="btn-primary flex items-center gap-2">
          <FiPlus /> Create Quiz
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <div key={i} className="card shimmer h-28" />)}
        </div>
      ) : quizzes.length === 0 ? (
        <div className="card text-center py-16">
          <FiBookOpen className="text-5xl text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 font-display font-semibold mb-2">No quizzes yet</p>
          <p className="text-slate-500 text-sm mb-6">Create your first quiz to get started</p>
          <Link to="/admin/quizzes/new" className="btn-primary inline-flex items-center gap-2">
            <FiPlus /> Create Quiz
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {quizzes.map((quiz, i) => (
            <motion.div key={quiz._id}
              initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="card-hover flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-display font-semibold text-white truncate">{quiz.title}</h3>
                  {quiz.category && (
                    <span className="badge bg-primary-500/15 text-primary-400">{quiz.category}</span>
                  )}
                  <span className={`badge ${quiz.isActive ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'}`}>
                    {quiz.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                {quiz.description && (
                  <p className="text-slate-400 text-sm truncate mb-2">{quiz.description}</p>
                )}
                <div className="flex items-center gap-4 text-sm text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <FiBookOpen className="text-xs" /> {quiz.questions?.length || 0} questions
                  </span>
                  <span className="flex items-center gap-1.5">
                    <FiClock className="text-xs" /> {quiz.timerMinutes} min
                  </span>
                  <span className="flex items-center gap-1.5">
                    <FiAward className="text-xs" /> {quiz.totalMarks} marks
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => handleToggleActive(quiz)}
                  className="p-2 text-slate-400 hover:text-primary-400 transition-colors" title="Toggle active">
                  {quiz.isActive ? <FiToggleRight className="text-xl text-primary-400" /> : <FiToggleLeft className="text-xl" />}
                </button>
                <Link to={`/admin/quizzes/${quiz._id}/edit`}
                  className="p-2 text-slate-400 hover:text-primary-400 transition-colors" title="Edit">
                  <FiEdit2 />
                </Link>
                <button onClick={() => handleDelete(quiz._id, quiz.title)}
                  className="p-2 text-slate-400 hover:text-red-400 transition-colors" title="Delete">
                  <FiTrash2 />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
