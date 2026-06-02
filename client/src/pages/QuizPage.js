import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import ScoreBoard from '../components/ScoreBoard';

const QuizPage = () => {
  const [searchParams] = useSearchParams();
  const difficulty = searchParams.get('difficulty') || 'easy';
  const navigate = useNavigate();
  const { user } = useAuth();

  const [phase, setPhase] = useState('loading'); // loading, playing, feedback, complete
  const [questions, setQuestions] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [totalScore, setTotalScore] = useState(0);
  const [scorecard, setScorecard] = useState(null);
  const [error,          setError]          = useState('');
  const [questionTimeLeft, setQuestionTimeLeft] = useState(20); // 20s per question
  const [gameTimeLeft,     setGameTimeLeft]     = useState(120); // 120s total
  const questionTimerRef = useRef(null);
  const gameTimerRef     = useRef(null);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    initGame();
    return () => { clearInterval(gameTimerRef.current); clearInterval(questionTimerRef.current); };
  }, []);

  const initGame = async () => {
    try {
      // Start session
      const sessionRes = await axios.post('/api/game/session/start', {
        difficulty,
        game_type: 'quiz',
      });
      const sid = sessionRes.data.session_id;
      setSessionId(sid);

      // Get questions
      const qRes = await axios.get(`/api/game/quiz/questions?difficulty=${difficulty}&limit=5`);
      setQuestions(qRes.data.questions);
      setPhase('playing');
      // Start overall game countdown
      gameTimerRef.current = setInterval(() => {
        setGameTimeLeft(t => {
          if (t <= 1) {
            clearInterval(gameTimerRef.current);
            clearInterval(questionTimerRef.current);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    } catch (err) {
      setError('Failed to load quiz. Please try again.');
      setPhase('error');
    }
  };

  const handleAnswer = async (option) => {
    if (selectedOption) return;
    setSelectedOption(option);
    const q = questions[currentIndex];
    try {
      const res = await axios.post('/api/game/quiz/answer', {
        session_id: sessionId,
        question_id: q.id,
        selected_option: option,
      });
      setFeedback(res.data);
      if (res.data.is_correct) setTotalScore(prev => prev + res.data.points_earned);
      setPhase('feedback');
    } catch {
      setError('Failed to submit answer');
    }
  };

  // Per-question countdown
  useEffect(() => {
    if (phase !== 'playing') { clearInterval(questionTimerRef.current); return; }
    setQuestionTimeLeft(20);
    clearInterval(questionTimerRef.current);
    questionTimerRef.current = setInterval(() => {
      setQuestionTimeLeft(t => {
        if (t <= 1) {
          clearInterval(questionTimerRef.current);
          // Auto-submit a wrong answer when time runs out
          if (!selectedOption) {
            handleAnswer('x'); // 'x' is never a valid option, so it counts as wrong
          }
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(questionTimerRef.current);
  }, [phase, currentIndex]);

  // Auto-finish when overall game time runs out
  useEffect(() => {
    if (gameTimeLeft === 0 && phase === 'playing') {
      clearInterval(gameTimerRef.current);
      clearInterval(questionTimerRef.current);
      finishGame();
    }
  }, [gameTimeLeft]);

  const handleNext = () => {
    if (currentIndex + 1 >= questions.length) {
      finishGame();
    } else {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setFeedback(null);
      setQuestionTimeLeft(20);
      setPhase('playing');
    }
  };

  const finishGame = async () => {
    try {
      const res = await axios.post('/api/game/session/complete', { session_id: sessionId });
      setScorecard(res.data.scorecard);
      setPhase('complete');
    } catch {
      setPhase('complete');
    }
  };

  const optionLabels = ['a', 'b', 'c', 'd'];
  const optionTexts = (q) => [q.option_a, q.option_b, q.option_c, q.option_d];
  const difficultyColor = { easy: '#00ff88', medium: '#ffd700', hard: '#ff8c00', very_hard: '#ff4757' };

  if (phase === 'loading') return (
    <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div style={{ textAlign: 'center' }}>
        <div className="spinner" />
        <p style={{ color: 'var(--text-muted)', marginTop: 16 }}>Loading quiz...</p>
      </div>
    </div>
  );

  if (phase === 'error') return (
    <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div className="card" style={{ padding: 40, textAlign: 'center', maxWidth: 400 }}>
        <p style={{ color: 'var(--danger)', marginBottom: 20 }}>❌ {error}</p>
        <Link to="/games"><button className="btn btn-primary">Back to Games</button></Link>
      </div>
    </div>
  );

  if (phase === 'complete' && scorecard) return (
    <ScoreBoard
      gameType="quiz"
      score={scorecard.score}
      maxScore={scorecard.max_score}
      username={user?.username}
      stats={[
        { label: 'Correct',    value: `${scorecard.correct_answers}/${scorecard.total_answers}`, color: 'var(--neon-green)'       },
        { label: 'Difficulty', value: difficulty,                                                  color: difficultyColor[difficulty] },
        { label: 'Grade',      value: scorecard.grade,                                             color: 'var(--solar-yellow)'     },
      ]}
      onPlayAgain={() => window.location.reload()}
    />
  );

  const q = questions[currentIndex];
  if (!q) return null;

  return (
    <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 640 }}>
        {/* Progress */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Question {currentIndex + 1} of {questions.length}
          </span>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            {/* Per-question timer */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '4px 12px', borderRadius: 8,
              background: questionTimeLeft <= 5 ? 'rgba(255,71,87,0.15)' : 'rgba(0,207,255,0.08)',
              border: `1px solid ${questionTimeLeft <= 5 ? 'rgba(255,71,87,0.5)' : 'rgba(0,207,255,0.3)'}`,
            }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Q TIME</span>
              <span style={{
                color: questionTimeLeft <= 5 ? '#ff4757' : 'var(--neon-blue)',
                fontFamily: 'Orbitron', fontWeight: 700, fontSize: '1rem',
                animation: questionTimeLeft <= 5 ? 'blink 0.5s infinite' : 'none',
              }}>{questionTimeLeft}s</span>
            </div>
            {/* Overall game timer */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '4px 12px', borderRadius: 8,
              background: gameTimeLeft <= 20 ? 'rgba(255,107,53,0.15)' : 'rgba(255,215,0,0.08)',
              border: `1px solid ${gameTimeLeft <= 20 ? 'rgba(255,107,53,0.5)' : 'rgba(255,215,0,0.3)'}`,
            }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>TOTAL</span>
              <span style={{
                color: gameTimeLeft <= 20 ? '#ff6b35' : 'var(--solar-yellow)',
                fontFamily: 'Orbitron', fontWeight: 700, fontSize: '1rem',
                animation: gameTimeLeft <= 10 ? 'blink 0.5s infinite' : 'none',
              }}>{gameTimeLeft}s</span>
            </div>
            <span style={{ color: 'var(--neon-green)', fontFamily: 'Orbitron', fontWeight: 700 }}>
              {totalScore} pts
            </span>
          </div>
        </div>
        <div style={{ height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2, marginBottom: 32 }}>
          <div style={{
            height: '100%',
            width: `${((currentIndex + 1) / questions.length) * 100}%`,
            background: 'linear-gradient(90deg, var(--neon-green), var(--neon-blue))',
            borderRadius: 2, transition: 'width 0.3s',
          }} />
        </div>

        <div className="card" style={{ padding: 36 }}>
          <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
            <span className="badge badge-blue">{q.category?.replace('_', ' ')}</span>
            <span className={`badge badge-${difficulty === 'easy' ? 'green' : difficulty === 'medium' ? 'yellow' : 'orange'}`}>
              {difficulty}
            </span>
          </div>

          <h2 style={{ fontFamily: 'Orbitron', fontSize: '1.1rem', color: 'var(--text-bright)', lineHeight: 1.5, marginBottom: 28 }}>
            {q.question}
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {optionLabels.map((opt, i) => {
              let bg = 'rgba(255,255,255,0.03)';
              let border = 'rgba(255,255,255,0.1)';
              let color = 'var(--text-bright)';

              if (phase === 'feedback') {
                if (opt === feedback.correct_option) { bg = 'rgba(0,255,136,0.1)'; border = 'rgba(0,255,136,0.5)'; color = 'var(--neon-green)'; }
                else if (opt === selectedOption && !feedback.is_correct) { bg = 'rgba(255,71,87,0.1)'; border = 'rgba(255,71,87,0.5)'; color = '#ff6b7a'; }
              } else if (opt === selectedOption) {
                bg = 'rgba(0,207,255,0.1)'; border = 'rgba(0,207,255,0.5)'; color = 'var(--neon-blue)';
              }

              return (
                <button key={opt} onClick={() => handleAnswer(opt)} disabled={phase === 'feedback'}
                  style={{
                    background: bg, border: `1px solid ${border}`, borderRadius: 10,
                    padding: '14px 18px', textAlign: 'left', cursor: phase === 'feedback' ? 'default' : 'pointer',
                    color, display: 'flex', alignItems: 'center', gap: 12,
                    transition: 'all 0.2s', fontFamily: 'Exo 2, sans-serif', fontSize: '0.95rem',
                  }}>
                  <span style={{
                    width: 28, height: 28, borderRadius: '50%', background: border,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.8rem', fontWeight: 700, flexShrink: 0,
                    color: 'inherit', border: `1px solid ${border}`,
                  }}>
                    {opt.toUpperCase()}
                  </span>
                  {optionTexts(q)[i]}
                </button>
              );
            })}
          </div>

          {phase === 'feedback' && (
            <div style={{
              marginTop: 20, padding: 16,
              background: feedback.is_correct ? 'rgba(0,255,136,0.08)' : 'rgba(255,71,87,0.08)',
              border: `1px solid ${feedback.is_correct ? 'rgba(0,255,136,0.3)' : 'rgba(255,71,87,0.3)'}`,
              borderRadius: 10,
            }}>
              <div style={{ color: feedback.is_correct ? 'var(--neon-green)' : '#ff6b7a', fontWeight: 600, marginBottom: 8 }}>
                {feedback.is_correct ? `✅ Correct! +${feedback.points_earned} points` : '❌ Incorrect'}
              </div>
              {feedback.explanation && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>{feedback.explanation}</p>
              )}
              <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={handleNext}>
                {currentIndex + 1 >= questions.length ? '📊 See Results' : 'Next Question →'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuizPage;
