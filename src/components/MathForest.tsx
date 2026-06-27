import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, ArrowLeft, RefreshCw, CheckCircle, HelpCircle, Heart } from 'lucide-react';
import { playPop, playCorrect, playWrong, playBubbleSound } from './SoundManager';
import { MathQuestion } from '../types';

interface MathForestProps {
  onBack: () => void;
  onWin: (coins: number, cupcakes: number, xp: number) => void;
}

export const MathForest: React.FC<MathForestProps> = ({ onBack, onWin }) => {
  const [question, setQuestion] = useState<MathQuestion | null>(null);
  const [currentRound, setCurrentRound] = useState(1);
  const [totalRounds] = useState(5);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [gameState, setGameState] = useState<'playing' | 'completed'>('playing');

  // Interactive icon for visualization helpers
  const emojis = ['🎈', '🍓', '⭐', '🧁', '🍪', '🍎', '🐱', '🌸'];
  const [helperEmoji, setHelperEmoji] = useState('🎈');

  // Function to generate age-appropriate math puzzles (for 8-year-olds)
  const generateQuestion = (): MathQuestion => {
    const isSubtraction = Math.random() > 0.4;
    const isMultiplication = !isSubtraction && Math.random() > 0.6; // Simple 2s / 3s / 4s table
    
    let problem = '';
    let valA = 0;
    let valB = 0;
    let answer = 0;
    let helper = '';

    if (isMultiplication) {
      valA = Math.floor(Math.random() * 4) + 2; // 2 to 5
      valB = Math.floor(Math.random() * 5) + 1; // 1 to 5
      answer = valA * valB;
      problem = `${valA} ✕ ${valB}`;
      helper = `شکل‌ها به صورت ${valA} دسته‌یِ ${valB}تایی چیده شده‌اند!`;
    } else if (isSubtraction) {
      valA = Math.floor(Math.random() * 12) + 6; // 6 to 17
      valB = Math.floor(Math.random() * (valA - 1)) + 1; // smaller than A
      answer = valA - valB;
      problem = `${valA} ➖ ${valB}`;
      helper = `از ${valA} شکل زیبا، تعداد ${valB} تا را خط می‌زنیم! Сколько باقی می‌ماند؟`;
    } else {
      valA = Math.floor(Math.random() * 9) + 2; // 2 to 10
      valB = Math.floor(Math.random() * 9) + 2; // 2 to 10
      answer = valA + valB;
      problem = `${valA} ➕ ${valB}`;
      helper = `تعداد ${valA} شکل را با ${valB} شکل دیگر جمع می‌کنیم!`;
    }

    // Generate cute visual options
    const options = [answer];
    while (options.length < 4) {
      let offset = Math.floor(Math.random() * 6) - 3;
      if (isMultiplication) offset = Math.floor(Math.random() * 6) - 3 * 2;
      const fake = answer + (offset === 0 ? 1 : offset);
      if (fake >= 0 && !options.includes(fake)) {
        options.push(fake);
      }
    }
    // Shuffle options
    options.sort(() => Math.random() - 0.5);

    return {
      id: Math.random().toString(),
      problem,
      options,
      answer,
      visualCount: valA, // Draw valA items 
      helperText: helper,
    };
  };

  useEffect(() => {
    setQuestion(generateQuestion());
    setHelperEmoji(emojis[Math.floor(Math.random() * emojis.length)]);
  }, [currentRound]);

  const handleOptionClick = (option: number) => {
    if (isAnswered) return;
    setSelectedAnswer(option);
    setIsAnswered(true);

    if (option === question?.answer) {
      playCorrect();
      setScore((prev) => prev + 1);
    } else {
      playWrong();
    }
  };

  const handleNextGame = () => {
    playPop();
    if (currentRound < totalRounds) {
      setSelectedAnswer(null);
      setIsAnswered(false);
      setCurrentRound((prev) => prev + 1);
    } else {
      setGameState('completed');
      // Calculate reward coefficients
      const earnedCoins = score * 10 + 10;
      const earnedCupcakes = score >= 3 ? Math.floor(score / 2) : 1;
      const earnedXp = score * 15;
      onWin(earnedCoins, earnedCupcakes, earnedXp);
    }
  };

  const handleRestart = () => {
    playPop();
    setScore(0);
    setCurrentRound(1);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setGameState('playing');
    setQuestion(generateQuestion());
  };

  const aValueOfSubtraction = question ? parseInt(question.problem.split(' ')[0], 10) : 0;
  const bValueOfSubtraction = question ? parseInt(question.problem.split(' ')[2], 10) : 0;
  const isSub = question?.problem.includes('➖');
  const isMult = question?.problem.includes('✕');

  return (
    <div id="math-forest-panel" className="max-w-md mx-auto h-full flex flex-col justify-between bg-gradient-to-b from-emerald-50 via-teal-50 to-emerald-100 p-6 rounded-3xl border-4 border-emerald-300 shadow-inner relative overflow-hidden">
      {/* Decorative floral backgrounds */}
      <div className="absolute top-2 left-2 text-emerald-200 text-3xl pointer-events-none opacity-40 animate-spin-slow">🌸</div>
      <div className="absolute bottom-10 right-4 text-emerald-200 text-4xl pointer-events-none opacity-40 animate-float">🍀</div>

      {/* Top Header Row */}
      <div className="flex items-center justify-between z-10">
        <button
          onClick={onBack}
          className="p-3 bg-white rounded-full text-emerald-600 shadow-sm border border-emerald-200 active:scale-95 transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-1 bg-emerald-500 text-white rounded-full px-5 py-2 text-sm font-black shadow-sm font-playful">
          <span>🌿 جنگل جادویی اعداد</span>
        </div>
        <div className="bg-amber-100 border border-amber-300 text-amber-800 rounded-full px-3 py-1 text-xs font-bold leading-none">
          امتیاز: {score} از {totalRounds}
        </div>
      </div>

      {/* Middle Arena */}
      <AnimatePresence mode="wait">
        {gameState === 'playing' && question && (
          <motion.div
            key={question.id}
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            transition={{ type: 'spring', damping: 15 }}
            className="flex-1 flex flex-col justify-center my-4 z-10"
          >
            {/* Progress cloud bar */}
            <div className="w-full bg-emerald-200/50 rounded-full h-3 mb-6 p-0.5 overflow-hidden">
              <div
                className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(currentRound / totalRounds) * 100}%` }}
              />
            </div>

            {/* Display Question */}
            <div className="bg-white rounded-2xl p-6 border-3 border-emerald-200 text-center shadow-md relative">
              <span className="absolute -top-3.5 right-6 px-3 py-0.5 bg-yellow-300 text-amber-950 font-black text-xs rounded-full shadow-sm">
                مرحله {currentRound} از {totalRounds}
              </span>
              
              <div className="text-5xl font-black text-emerald-700 tracking-wider mb-2 font-playful">
                {question.problem} = ?
              </div>
              <p className="text-xs text-slate-500 font-medium">
                {question.helperText}
              </p>

              {/* Kid Visual Counting Helpers */}
              <div className="mt-5 flex flex-wrap gap-2 justify-center items-center bg-teal-50/50 rounded-xl p-3 border border-emerald-100 max-h-36 overflow-y-auto">
                {isSub ? (
                  // For Subtraction, draw full minus slashed ones
                  Array.from({ length: aValueOfSubtraction }).map((_, i) => (
                    <span
                      key={i}
                      className={`text-2xl transition-all duration-100 ${
                        i >= aValueOfSubtraction - bValueOfSubtraction ? 'opacity-25 line-through saturate-50' : 'animate-pulse-gentle'
                      }`}
                    >
                      {helperEmoji}
                    </span>
                  ))
                ) : isMult ? (
                  // For Multiplication, draw sets
                  Array.from({ length: aValueOfSubtraction }).map((_, setIdx) => (
                    <div key={setIdx} className="bg-emerald-100/50 border border-emerald-300 rounded-lg p-1 px-1.5 flex gap-0.5 items-center">
                      {Array.from({ length: bValueOfSubtraction }).map((_, itemIdx) => (
                        <span key={itemIdx} className="text-lg">{helperEmoji}</span>
                      ))}
                    </div>
                  ))
                ) : (
                  // For addition, draw both sets together!
                  <>
                    <div className="flex gap-1 bg-blue-50/70 border border-blue-200 p-1.5 rounded-lg">
                      {Array.from({ length: aValueOfSubtraction }).map((_, i) => (
                        <span key={i} className="text-lg">{helperEmoji}</span>
                      ))}
                    </div>
                    <span className="text-emerald-500 font-black text-xl">+</span>
                    <div className="flex gap-1 bg-pink-50/70 border border-pink-200 p-1.5 rounded-lg">
                      {Array.from({ length: bValueOfSubtraction }).map((_, i) => (
                        <span key={i} className="text-lg">{helperEmoji}</span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Answer Options Grid */}
            <div className="grid grid-cols-2 gap-4 mt-6">
              {question.options.map((option, idx) => {
                const isSelected = selectedAnswer === option;
                const isCorrect = option === question.answer;

                let btnBg = 'bg-white border-emerald-200 text-slate-800 hover:bg-emerald-50';
                if (isAnswered) {
                  if (isCorrect) {
                     btnBg = 'bg-emerald-400 border-emerald-500 text-white animate-bounce';
                  } else if (isSelected) {
                     btnBg = 'bg-rose-400 border-rose-500 text-white';
                  } else {
                     btnBg = 'bg-slate-50 border-slate-200 text-slate-400 opacity-60';
                  }
                }

                return (
                  <motion.button
                    key={idx}
                    id={`math-option-${idx}`}
                    whileHover={!isAnswered ? { scale: 1.05 } : {}}
                    whileTap={!isAnswered ? { scale: 0.95 } : {}}
                    disabled={isAnswered}
                    onClick={() => handleOptionClick(option)}
                    className={`py-4 rounded-2xl border-3 text-3xl font-black shadow-sm transition-all flex items-center justify-center font-playful relative ${btnBg}`}
                  >
                    {option}
                    {isAnswered && isCorrect && (
                      <span className="absolute top-1 right-2 text-sm">✅</span>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Success Next action */}
            {isAnswered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 text-center"
              >
                <button
                  id="math-next-round-btn"
                  onClick={handleNextGame}
                  className="px-8 py-3 bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-black text-lg rounded-full shadow-md hover:shadow-lg border-b-4 border-emerald-700 active:scale-95 transition-all"
                >
                  {currentRound === totalRounds ? 'دریافت جایزه نهایی 🏆' : 'مسئله بعدی 🌸'}
                </button>
              </motion.div>
            )}
          </motion.div>
        )}

        {gameState === 'completed' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-grow flex flex-col justify-center items-center text-center p-6 bg-white rounded-2xl border-3 border-emerald-200 shadow-md my-4 z-10"
          >
            <div className="text-6xl mb-3 animate-float">🎉🏆🌿</div>
            <h3 className="text-2xl font-black text-emerald-800 mb-2">چالش به پایان رسید!</h3>
            <p className="text-slate-600 font-bold mb-4">
              تو توانستی به <span className="text-emerald-500 text-xl font-black">{score}</span> مسئله از {totalRounds} پاسخ درست بدهی!
            </p>

            <div className="flex gap-4 mt-4 w-full">
              <button
                id="math-try-again-btn"
                onClick={handleRestart}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl border-3 border-slate-300 shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <RefreshCw className="w-5 h-5 text-slate-500" />
                دوباره بازی کنیم
              </button>
              <button
                id="math-finish-btn"
                onClick={onBack}
                className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold rounded-2xl border-b-4 border-emerald-700 shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                بازگشت به خانه 🏠
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
