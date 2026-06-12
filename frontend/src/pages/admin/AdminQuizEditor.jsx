import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import AdminLayout from '../../components/admin/AdminLayout';
import { FiPlus, FiTrash2, FiSave, FiArrowLeft, FiChevronDown, FiChevronUp, FiCheckCircle } from 'react-icons/fi';

const emptyQuestion = () => ({
  questionText: '',
  options: ['', '', '', ''],
  correctAnswer: 0,
  marks: 1,
});

export default function AdminQuizEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [quiz, setQuiz] = useState({
    title: '',
    description: '',
    category: '',
    timerMinutes: 30,
    isActive: true,
    questions: [emptyQuestion()],
  });
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(0);

  useEffect(() => {
    if (isEdit) {
      api.get(`/admin/quizzes/${id}`)
        .then(r => {
          setQuiz(r.data);
          setExpanded(0);
        })
        .catch(() => toast.error('Failed to load quiz'))
        .finally(() => setLoading(false));
    }
  }, [id]);

  const updateQuiz = (field, value) => setQuiz(prev => ({ ...prev, [field]: value }));

  const addQuestion = () => {
    setQuiz(prev => ({ ...prev, questions: [...prev.questions, emptyQuestion()] }));
    setExpanded(quiz.questions.length);
  };

  const removeQuestion = (idx) => {
    if (quiz.questions.length === 1) return toast.error('Quiz must have at least one question');
    setQuiz(prev => ({ ...prev, questions: prev.questions.filter((_, i) => i !== idx) }));
    setExpanded(Math.max(0, idx - 1));
  };

  const updateQuestion = (idx, field, value) => {
    setQuiz(prev => {
      const qs = [...prev.questions];
      qs[idx] = { ...qs[idx], [field]: value };
      return { ...prev, questions: qs };
    });
  };

  const updateOption = (qIdx, optIdx, value) => {
    setQuiz(prev => {
      const qs = [...prev.questions];
      const opts = [...qs[qIdx].options];
      opts[optIdx] = value;
      qs[qIdx] = { ...qs[qIdx], options: opts };
      return { ...prev, questions: qs };
    });
  };

  const validate = () => {
    if (!quiz.title.trim()) return 'Quiz title is required';
    if (quiz.timerMinutes < 1) return 'Timer must be at least 1 minute';
    for (let i = 0; i < quiz.questions.length; i++) {
      const q = quiz.questions[i];
      if (!q.questionText.trim()) return `Question ${i + 1} text is required`;
      if (q.options.some(o => !o.trim())) return `Question ${i + 1} has empty options`;
      if (q.marks < 1) return `Question ${i + 1} must have at least 1 mark`;
    }
    return null;
  };

  const handleSave = async () => {
    const err = validate();
    if (err) return toast.error(err);
    setSaving(true);
    try {
      if (isEdit) {
        await api.put(`/admin/quizzes/${id}`, quiz);
        toast.success('Quiz updated!');
      } else {
        await api.post('/admin/quizzes', quiz);
        toast.success('Quiz created!');
      }
      navigate('/admin/quizzes');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <AdminLayout>
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </AdminLayout>
  );

  return (
    <AdminLayout>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/admin/quizzes')}
            className="p-2 text-slate-400 hover:text-white transition-colors">
            <FiArrowLeft className="text-lg" />
          </button>
          <div>
            <h1 className="font-display font-bold text-2xl text-white">
              {isEdit ? 'Edit Quiz' : 'Create Quiz'}
            </h1>
            <p className="text-slate-400 text-sm">{quiz.questions.length} question{quiz.questions.length !== 1 ? 's' : ''}</p>
          </div>
        </div>
        <button onClick={handleSave} disabled={saving}
          className="btn-primary flex items-center gap-2">
          {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : <FiSave />}
          {isEdit ? 'Save Changes' : 'Create Quiz'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quiz settings */}
        <div className="lg:col-span-1">
          <div className="card sticky top-0">
            <h2 className="font-display font-semibold text-white mb-4">Quiz Settings</h2>
            <div className="space-y-4">
              <div>
                <label className="label">Title *</label>
                <input type="text" className="input-field" placeholder="Quiz title"
                  value={quiz.title} onChange={e => updateQuiz('title', e.target.value)} />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea className="input-field resize-none" rows={3} placeholder="Optional description"
                  value={quiz.description} onChange={e => updateQuiz('description', e.target.value)} />
              </div>
              <div>
                <label className="label">Category</label>
                <input type="text" className="input-field" placeholder="e.g. Math, Science"
                  value={quiz.category} onChange={e => updateQuiz('category', e.target.value)} />
              </div>
              <div>
                <label className="label">Timer (minutes) *</label>
                <input type="number" className="input-field" min={1} max={300}
                  value={quiz.timerMinutes} onChange={e => updateQuiz('timerMinutes', parseInt(e.target.value) || 30)} />
              </div>
              <div className="flex items-center justify-between">
                <label className="label mb-0">Active</label>
                <button onClick={() => updateQuiz('isActive', !quiz.isActive)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${quiz.isActive ? 'bg-primary-500' : 'bg-surface-600'}`}>
                  <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${quiz.isActive ? 'translate-x-7' : 'translate-x-1'}`} />
                </button>
              </div>
              <div className="pt-2 border-t border-surface-700 text-sm text-slate-400 font-display">
                Total marks:{' '}
                <span className="text-white font-semibold">
                  {quiz.questions.reduce((s, q) => s + (parseInt(q.marks) || 0), 0)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Questions */}
        <div className="lg:col-span-2 space-y-3">
          <AnimatePresence>
            {quiz.questions.map((q, qIdx) => (
              <motion.div key={qIdx}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="card border border-surface-600">
                {/* Question header */}
                <div className="flex items-center gap-3 cursor-pointer"
                  onClick={() => setExpanded(expanded === qIdx ? -1 : qIdx)}>
                  <span className="badge bg-primary-500/15 text-primary-400 font-mono shrink-0">Q{qIdx + 1}</span>
                  <span className="flex-1 font-display text-sm text-slate-300 truncate">
                    {q.questionText || 'Untitled question'}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-slate-500 font-mono">{q.marks}mk</span>
                    <button onClick={e => { e.stopPropagation(); removeQuestion(qIdx); }}
                      className="p-1 text-slate-500 hover:text-red-400 transition-colors">
                      <FiTrash2 className="text-sm" />
                    </button>
                    {expanded === qIdx ? <FiChevronUp className="text-slate-400" /> : <FiChevronDown className="text-slate-400" />}
                  </div>
                </div>

                {/* Expanded question editor */}
                <AnimatePresence>
                  {expanded === qIdx && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <div className="pt-4 mt-4 border-t border-surface-700 space-y-4">
                        <div>
                          <label className="label">Question Text *</label>
                          <textarea className="input-field resize-none" rows={2}
                            placeholder="Enter question text"
                            value={q.questionText}
                            onChange={e => updateQuestion(qIdx, 'questionText', e.target.value)} />
                        </div>

                        <div>
                          <label className="label">Options (select correct answer)</label>
                          <div className="space-y-2">
                            {q.options.map((opt, optIdx) => (
                              <div key={optIdx} className="flex items-center gap-2">
                                <button onClick={() => updateQuestion(qIdx, 'correctAnswer', optIdx)}
                                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                                    q.correctAnswer === optIdx
                                      ? 'border-green-500 bg-green-500/20'
                                      : 'border-surface-500 hover:border-green-500/50'
                                  }`}>
                                  {q.correctAnswer === optIdx && <FiCheckCircle className="text-green-400 text-xs" />}
                                </button>
                                <span className="font-mono text-sm text-slate-500 w-5">{String.fromCharCode(65 + optIdx)}.</span>
                                <input type="text" className="input-field flex-1 py-2"
                                  placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                                  value={opt} onChange={e => updateOption(qIdx, optIdx, e.target.value)} />
                              </div>
                            ))}
                          </div>
                          <p className="text-xs text-slate-500 mt-2">Click circle to set as correct answer</p>
                        </div>

                        <div className="w-32">
                          <label className="label">Marks *</label>
                          <input type="number" className="input-field" min={1}
                            value={q.marks} onChange={e => updateQuestion(qIdx, 'marks', parseInt(e.target.value) || 1)} />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>

          <button onClick={addQuestion}
            className="btn-secondary w-full flex items-center justify-center gap-2 border border-dashed border-surface-600 hover:border-primary-500/50">
            <FiPlus /> Add Question
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}
