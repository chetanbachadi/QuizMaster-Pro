import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { FiClock, FiChevronLeft, FiChevronRight, FiSend, FiAlertTriangle } from 'react-icons/fi';

export default function QuizAttemptPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [attemptId, setAttemptId] = useState(null);
  const [answers, setAnswers] = useState({});
  const [current, setCurrent] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [totalTime, setTotalTime] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const startedAt = useRef(Date.now());

  // Load quiz and start attempt
  useEffect(() => {
    const init = async () => {
      try {
        const quizRes = await api.get(`/quiz/${id}`);
        const attemptRes = await api.post(`/quiz/${id}/start`);
        setQuiz(quizRes.data);
        setAttemptId(attemptRes.data.attemptId);
        const seconds = quizRes.data.timerMinutes * 60;
        setTimeLeft(seconds);
        setTotalTime(seconds);
        startedAt.current = Date.now();
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load quiz');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [id]);

  // Timer
  useEffect(() => {
    if (!quiz || timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(interval); handleSubmit(true); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [quiz]);

  const handleSubmit = useCallback(async (autoSubmit = false) => {
    if (submitting) return;
    setSubmitting(true);
    const timeTaken = Math.floor((Date.now() - startedAt.current) / 1000);
    const answersArray = quiz.questions.map((_, i) => answers[i] !== undefined ? answers[i] : null);
    try {
      await api.post(`/quiz/${id}/submit`, { answers: answersArray, timeTaken, attemptId });
      if (autoSubmit) toast('⏰ Time\'s up! Quiz auto-submitted');
      else toast.success('Quiz submitted!');
      navigate(`/quiz/${id}/result`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
      setSubmitting(false);
    }
  }, [answers, quiz, attemptId, submitting]);

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const timerPercent = totalTime ? (timeLeft / totalTime) * 100 : 0;
  const timerColor = timeLeft < 60 ? '#f87171' : timeLeft < 180 ? '#fb923c' : '#0ea5e9';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!quiz) return null;

  const q = quiz.questions[current];
  const answered = Object.keys(answers).length;
  const unanswered = quiz.questions.length - answered;

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-4xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-xl text-white">{quiz.title}</h1>
          <p className="text-slate-400 text-sm">{quiz.questions.length} questions · {quiz.totalMarks} marks</p>
        </div>

        {/* Timer */}
        <div className="flex items-center gap-3">
          <div className="relative w-14 h-14">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 56 56">
              <circle cx="28" cy="28" r="24" fill="none" stroke="#1e293b" strokeWidth="4" />
              <circle cx="28" cy="28" r="24" fill="none" stroke={timerColor} strokeWidth="4"
                strokeDasharray={`${2 * Math.PI * 24}`}
                strokeDashoffset={`${2 * Math.PI * 24 * (1 - timerPercent / 100)}`}
                className="transition-all duration-1000" strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className={`font-mono font-bold text-xs ${timeLeft < 60 ? 'text-red-400' : 'text-white'}`}>
                {formatTime(timeLeft)}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Progress bar */}
      <div className="flex gap-1 mb-6">
        {quiz.questions.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)}
            className={`h-1.5 flex-1 rounded-full transition-all duration-200 cursor-pointer ${
              answers[i] !== undefined ? 'bg-primary-500' : i === current ? 'bg-primary-500/50' : 'bg-surface-700'
            }`} />
        ))}
      </div>

      {/* Question card */}
      <AnimatePresence mode="wait">
        <motion.div key={current}
          initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.25 }}
          className="card mb-6">
          <div className="flex items-start gap-4 mb-6">
            <span className="badge bg-primary-500/15 text-primary-400 shrink-0 font-mono">
              Q{current + 1}
            </span>
            <p className="font-body text-white leading-relaxed text-lg">{q.questionText}</p>
          </div>

          <div className="space-y-3">
            {q.options.map((opt, i) => (
              <motion.button key={i} onClick={() => setAnswers(prev => ({ ...prev, [current]: i }))}
                whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                className={`w-full text-left px-5 py-4 rounded-xl border transition-all duration-200 font-body ${
                  answers[current] === i
                    ? 'bg-primary-500/15 border-primary-500 text-primary-300'
                    : 'bg-surface-700 border-surface-600 text-slate-300 hover:border-slate-500'
                }`}>
                <span className="font-mono text-sm mr-3 text-slate-500">
                  {String.fromCharCode(65 + i)}.
                </span>
                {opt}
              </motion.button>
            ))}
          </div>

          <div className="flex items-center justify-between mt-4 pt-4 border-t border-surface-700">
            <span className="text-slate-500 text-sm font-display">
              {q.marks} mark{q.marks !== 1 ? 's' : ''}
            </span>
            {answers[current] !== undefined && (
              <button onClick={() => {
                const a = { ...answers };
                delete a[current];
                setAnswers(a);
              }} className="text-xs text-slate-500 hover:text-red-400 transition-colors font-display">
                Clear answer
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button onClick={() => setCurrent(c => Math.max(0, c - 1))} disabled={current === 0}
          className="btn-secondary flex items-center gap-2 py-2 px-4 text-sm disabled:opacity-30">
          <FiChevronLeft /> Previous
        </button>

        <div className="text-center text-slate-400 text-sm font-display">
          <span className="text-primary-400 font-semibold">{answered}</span>/{quiz.questions.length} answered
          {unanswered > 0 && <span className="text-slate-600 ml-2">({unanswered} left)</span>}
        </div>

        {current < quiz.questions.length - 1 ? (
          <button onClick={() => setCurrent(c => c + 1)}
            className="btn-primary flex items-center gap-2 py-2 px-4 text-sm">
            Next <FiChevronRight />
          </button>
        ) : (
          <button onClick={() => setShowConfirm(true)}
            className="bg-green-500 hover:bg-green-600 text-white font-display font-semibold px-5 py-2 rounded-xl transition-all flex items-center gap-2 text-sm">
            <FiSend /> Submit Quiz
          </button>
        )}
      </div>

      {/* Confirm modal */}
      <AnimatePresence>
        {showConfirm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowConfirm(false)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="card max-w-sm w-full glow-border" onClick={e => e.stopPropagation()}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-accent-500/15 rounded-xl flex items-center justify-center">
                  <FiAlertTriangle className="text-accent-400 text-lg" />
                </div>
                <h3 className="font-display font-semibold text-white">Submit Quiz?</h3>
              </div>
              <p className="text-slate-400 text-sm mb-4 font-body">
                You've answered <strong className="text-white">{answered}</strong> of {quiz.questions.length} questions.
                {unanswered > 0 && <span className="text-amber-400"> {unanswered} question{unanswered > 1 ? 's' : ''} unanswered.</span>}
              </p>
              <div className="flex gap-3">
                <button onClick={() => setShowConfirm(false)} className="btn-secondary flex-1 py-2 text-sm">Cancel</button>
                <button onClick={() => { setShowConfirm(false); handleSubmit(); }}
                  disabled={submitting}
                  className="btn-primary flex-1 py-2 text-sm flex items-center justify-center gap-2">
                  {submitting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><FiSend /> Confirm</>}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
