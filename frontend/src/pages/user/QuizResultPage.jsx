import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { FiCheckCircle, FiXCircle, FiClock, FiAward, FiArrowLeft, FiTarget } from 'react-icons/fi';

export default function QuizResultPage() {
  const { id } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showReview, setShowReview] = useState(false);

  useEffect(() => {
    api.get(`/quiz/${id}/result`)
      .then(r => setResult(r.data))
      .catch(() => toast.error('Failed to load result'))
      .finally(() => setLoading(false));
  }, [id]);

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}m ${sec}s`;
  };

  const getGrade = (pct) => {
    if (pct >= 90) return { label: 'Excellent!', color: 'text-green-400', bg: 'bg-green-500/10' };
    if (pct >= 75) return { label: 'Good Job!', color: 'text-primary-400', bg: 'bg-primary-500/10' };
    if (pct >= 50) return { label: 'Pass', color: 'text-amber-400', bg: 'bg-amber-500/10' };
    return { label: 'Needs Improvement', color: 'text-red-400', bg: 'bg-red-500/10' };
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!result) return null;

  const grade = getGrade(result.percentage);
  const correct = result.questions?.filter(q => q.isCorrect).length || 0;
  const incorrect = result.questions?.filter(q => !q.isCorrect && q.selectedOption !== null).length || 0;
  const skipped = result.questions?.filter(q => q.selectedOption === null || q.selectedOption === undefined).length || 0;

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-3xl mx-auto">
      <Link to="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-slate-200 mb-6 text-sm font-display transition-colors">
        <FiArrowLeft /> Back to Dashboard
      </Link>

      {/* Score card */}
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        className="card glow-border text-center mb-6">
        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4 ${grade.bg}`}>
          <span className={`font-display font-bold text-sm ${grade.color}`}>{grade.label}</span>
        </div>

        {/* Circular score */}
        <div className="relative w-36 h-36 mx-auto mb-4">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 144 144">
            <circle cx="72" cy="72" r="60" fill="none" stroke="#1e293b" strokeWidth="8" />
            <motion.circle cx="72" cy="72" r="60" fill="none" stroke="#0ea5e9" strokeWidth="8"
              strokeDasharray={`${2 * Math.PI * 60}`}
              initial={{ strokeDashoffset: 2 * Math.PI * 60 }}
              animate={{ strokeDashoffset: 2 * Math.PI * 60 * (1 - result.percentage / 100) }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
              strokeLinecap="round" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display font-bold text-3xl text-white">{result.percentage}%</span>
            <span className="font-mono text-xs text-slate-400">{result.score}/{result.totalMarks}</span>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mt-4">
          {[
            { icon: FiCheckCircle, label: 'Correct', value: correct, color: 'text-green-400' },
            { icon: FiXCircle, label: 'Incorrect', value: incorrect, color: 'text-red-400' },
            { icon: FiClock, label: 'Time Taken', value: formatTime(result.timeTaken), color: 'text-primary-400' },
          ].map(s => (
            <div key={s.label} className="bg-surface-700 rounded-xl p-3">
              <s.icon className={`${s.color} text-xl mx-auto mb-1`} />
              <div className={`font-display font-bold text-lg ${s.color}`}>{s.value}</div>
              <div className="text-slate-500 text-xs">{s.label}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Review toggle */}
      <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
        onClick={() => setShowReview(!showReview)}
        className="btn-secondary w-full flex items-center justify-center gap-2 mb-4">
        <FiTarget /> {showReview ? 'Hide' : 'Show'} Answer Review
      </motion.button>

      {/* Questions review */}
      {showReview && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          {result.questions.map((q, i) => (
            <div key={i} className={`card border ${q.isCorrect ? 'border-green-500/30' : 'border-red-500/20'}`}>
              <div className="flex items-start gap-3 mb-4">
                <span className={`badge shrink-0 ${q.isCorrect ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'}`}>
                  {q.isCorrect ? <FiCheckCircle /> : <FiXCircle />} Q{i + 1}
                </span>
                <p className="font-body text-slate-200">{q.questionText}</p>
              </div>
              <div className="space-y-2 pl-4">
                {q.options.map((opt, j) => (
                  <div key={j} className={`px-4 py-2.5 rounded-lg text-sm font-body border transition-all ${
                    j === q.correctAnswer ? 'bg-green-500/10 border-green-500/40 text-green-300'
                      : j === q.selectedOption && !q.isCorrect ? 'bg-red-500/10 border-red-500/30 text-red-300'
                        : 'bg-surface-700 border-surface-600 text-slate-400'
                  }`}>
                    <span className="font-mono text-xs mr-2 opacity-60">{String.fromCharCode(65 + j)}.</span>
                    {opt}
                    {j === q.correctAnswer && <span className="ml-2 text-green-400 font-display text-xs">✓ Correct</span>}
                    {j === q.selectedOption && !q.isCorrect && <span className="ml-2 text-red-400 font-display text-xs">✗ Your answer</span>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
