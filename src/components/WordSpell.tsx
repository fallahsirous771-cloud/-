import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { playPop, playCorrect, playWrong, playBubbleSound } from './SoundManager';
import { SpellingWord } from '../types';

interface WordSpellProps {
  onBack: () => void;
  onWin: (coins: number, cupcakes: number, xp: number) => void;
}

export const WordSpell: React.FC<WordSpellProps> = ({ onBack, onWin }) => {
  const wordsCollection: SpellingWord[] = [
    { word: 'ستاره', hint: 'شب‌ها در آسمان می‌درخشد ⭐', scrambled: ['س', 'ت', 'ا', 'ر', 'ه'] },
    { word: 'پروانه', hint: 'بال‌های خوشگل دارد و روی گل‌ها می‌نشیند 🦋', scrambled: ['پ', 'ر', 'و', 'ا', 'ن', 'ه'] },
    { word: 'خرگوش', hint: 'یک حیوان شیطون با گوش‌های دراز و دوست‌داشتنی 🐰', scrambled: ['خ', 'ر', 'گ', 'و', 'ش'] },
    { word: 'لبخند', hint: 'زیباترین حالت صورت تو وقتی خوشحال و خندانی 😄', scrambled: ['ل', 'ب', 'خ', 'ن', 'د'] },
    { word: 'باران', hint: 'قطره‌های آب که از هوای ابری می‌بارد 🌧', scrambled: ['ب', 'ا', 'ر', 'ا', 'ن'] },
    { word: 'شکلات', hint: 'خوراکی شیرین و خوشمزه کاکائویی که عاشقشیم 🍫', scrambled: ['ش', 'ک', 'ل', 'ا', 'ت'] },
    { word: 'خورشید', hint: 'روزها به زمین نور طلایی و گرما می‌بخشد ☀️', scrambled: ['خ', 'و', 'ر', 'ش', 'ی', 'د'] },
    { word: 'عروسک', hint: 'اسباب‌بازی خیلی خوشگل و دوست تو در اتاق 🧸', scrambled: ['ع', 'ر', 'و', 'س', 'ک'] }
  ];

  const [levelWords, setLevelWords] = useState<SpellingWord[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedLetters, setSelectedLetters] = useState<string[]>([]);
  const [shuffledLetters, setShuffledLetters] = useState<{ id: string; letter: string; used: boolean }[]>([]);
  const [isCorrectWord, setIsCorrectWord] = useState<boolean | null>(null);
  const [gameState, setGameState] = useState<'playing' | 'completed'>('playing');
  const [score, setScore] = useState(0);

  useEffect(() => {
    // Select 4 random words for the session
    const picked = [...wordsCollection].sort(() => Math.random() - 0.5).slice(0, 4);
    setLevelWords(picked);
    setupWord(picked[0]);
  }, []);

  const setupWord = (wordObj: SpellingWord) => {
    setSelectedLetters([]);
    setIsCorrectWord(null);
    if (!wordObj) return;

    // Scramble letters and attach unique IDs
    const prepared = [...wordObj.scrambled]
      .sort(() => Math.random() - 0.5)
      .map((letter, index) => ({
        id: `letter-${index}-${Date.now()}`,
        letter,
        used: false,
      }));
    setShuffledLetters(prepared);
  };

  const handleLetterTap = (item: { id: string; letter: string; used: boolean }) => {
    if (isCorrectWord || item.used) return;
    playPop();

    // Mark as used in shuffled
    setShuffledLetters((prev) =>
      prev.map((p) => (p.id === item.id ? { ...p, used: true } : p))
    );

    // Add to selection
    const updated = [...selectedLetters, item.letter];
    setSelectedLetters(updated);

    const currentTarget = levelWords[currentIndex];
    if (updated.length === currentTarget.word.length) {
      const isMatch = updated.join('') === currentTarget.word;
      if (isMatch) {
        setIsCorrectWord(true);
        playCorrect();
        setScore((prev) => prev + 1);
      } else {
        setIsCorrectWord(false);
        playWrong();
        // Auto reset after 1 second to help the child
        setTimeout(() => {
          handleResetLetters();
        }, 1200);
      }
    }
  };

  const handleResetLetters = () => {
    playBubbleSound();
    setSelectedLetters([]);
    setIsCorrectWord(null);
    setShuffledLetters((prev) => prev.map((p) => ({ ...p, used: false })));
  };

  const handleNext = () => {
    playPop();
    const nextIdx = currentIndex + 1;
    if (nextIdx < levelWords.length) {
      setCurrentIndex(nextIdx);
      setupWord(levelWords[nextIdx]);
    } else {
      setGameState('completed');
      const finalCoins = score * 15 + 10;
      const finalCupcakes = score >= 3 ? 2 : 1;
      const finalXp = score * 20;
      onWin(finalCoins, finalCupcakes, finalXp);
    }
  };

  const handleRestart = () => {
    playPop();
    setScore(0);
    setCurrentIndex(0);
    setGameState('playing');
    const picked = [...wordsCollection].sort(() => Math.random() - 0.5).slice(0, 4);
    setLevelWords(picked);
    setupWord(picked[0]);
  };

  const currentWord = levelWords[currentIndex];

  return (
    <div id="word-spell-panel" className="max-w-md mx-auto h-full flex flex-col justify-between bg-gradient-to-b from-purple-50 via-pink-50 to-purple-100 p-6 rounded-3xl border-4 border-purple-300 shadow-inner relative overflow-hidden">
      {/* Visual background sparkles */}
      <div className="absolute top-10 right-4 text-purple-200 text-3xl pointer-events-none opacity-40 animate-float">✨</div>
      <div className="absolute bottom-4 left-6 text-pink-200 text-4xl pointer-events-none opacity-40 animate-pulse-gentle">🦋</div>

      {/* Header element */}
      <div className="flex items-center justify-between z-10">
        <button
          onClick={onBack}
          className="p-3 bg-white rounded-full text-purple-600 shadow-sm border border-purple-200 active:scale-95 transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-1 bg-purple-500 text-white rounded-full px-5 py-2 text-sm font-black shadow-sm font-playful">
          <span>🔮 جادوی واژه‌ها</span>
        </div>
        <div className="bg-purple-100 border border-purple-300 text-purple-800 rounded-full px-3 py-1 text-xs font-bold leading-none">
          پیشرفت: {currentIndex + 1} از 4
        </div>
      </div>

      <AnimatePresence mode="wait">
        {gameState === 'playing' && currentWord && (
          <motion.div
            key={currentWord.word}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex-1 flex flex-col justify-center my-4 z-10"
          >
            {/* Visual Word Prompt container */}
            <div className="bg-white rounded-2xl p-5 border-3 border-purple-200 text-center shadow-md mb-6 relative">
              <span className="absolute -top-3.5 right-6 px-3 py-0.5 bg-pink-400 text-white font-black text-xs rounded-full shadow-sm">
                راهنمای کلمه 💡
              </span>
              <p className="text-xl font-black text-slate-700 leading-relaxed mt-2 px-1">
                {currentWord.hint}
              </p>
            </div>

            {/* Showcase area for built word */}
            <div className="flex flex-row-reverse justify-center gap-2 mb-6 h-16 items-center bg-purple-100/40 border-2 border-dashed border-purple-300 rounded-2xl p-2">
              {Array.from({ length: currentWord.word.length }).map((_, idx) => {
                const filledLetter = selectedLetters[idx];
                return (
                  <motion.div
                    key={idx}
                    layoutId={`word-slot-${idx}`}
                    className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-2xl shadow-sm border-2 transition-all ${
                      isCorrectWord === true
                        ? 'bg-emerald-400 border-emerald-500 text-white animate-bounce'
                        : isCorrectWord === false
                        ? 'bg-rose-400 border-rose-500 text-white animate-shake'
                        : filledLetter
                        ? 'bg-white border-purple-400 text-purple-700'
                        : 'bg-white/40 border-purple-200 text-transparent'
                    }`}
                  >
                    {filledLetter || ''}
                  </motion.div>
                );
              })}
            </div>

            {/* Bubble Letter Tray */}
            <p className="text-center text-xs text-purple-600 font-bold mb-3 animate-pulse">
              روی حباب‌های زیر به ترتیب ضربه بزن تا کلمه کامل شود!
            </p>

            <div className="flex flex-wrap justify-center gap-3 py-3 px-2 bg-white/60 rounded-3xl border-2 border-purple-100 shadow-sm max-w-sm mx-auto">
              {shuffledLetters.map((item) => (
                <motion.button
                  key={item.id}
                  id={item.id}
                  whileHover={!item.used ? { scale: 1.12 } : {}}
                  whileTap={!item.used ? { scale: 0.85 } : {}}
                  disabled={item.used || isCorrectWord === true}
                  onClick={() => handleLetterTap(item)}
                  className={`w-14 h-14 rounded-full flex items-center justify-center font-black text-2xl border-3 shadow-md transition-all ${
                    item.used
                      ? 'bg-purple-100/30 border-purple-200 text-purple-300 scale-90 cursor-not-allowed opacity-30 shadow-none'
                      : 'bg-gradient-to-tr from-pink-300 to-purple-300 border-pink-400 text-white cursor-pointer active:from-pink-400'
                  }`}
                >
                  {item.letter}
                </motion.button>
              ))}
            </div>

            {/* Clear option */}
            <div className="flex justify-center mt-5">
              <button
                id="spell-reset-btn"
                onClick={handleResetLetters}
                disabled={selectedLetters.length === 0 || isCorrectWord === true}
                className="px-5 py-2 bg-rose-100 border border-rose-300 text-rose-700 rounded-full font-bold text-sm flex items-center gap-1.5 shadow-sm hover:bg-rose-200 active:scale-95 disabled:opacity-50 disabled:pointer-events-none transition-all"
              >
                <Trash2 className="w-4 h-4" />
                پاک کردن آخرین پاسخ‌ها
              </button>
            </div>

            {/* Feedback / Transition bar */}
            {isCorrectWord === true && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 text-center"
              >
                <div className="text-emerald-600 font-black text-lg mb-2">🎉 محشر بود! کلمه درست است 🎉</div>
                <button
                  id="spell-next-word-btn"
                  onClick={handleNext}
                  className="px-8 py-3.5 bg-gradient-to-r from-pink-500 to-purple-500 text-white font-black text-lg rounded-full shadow-md hover:shadow-lg border-b-4 border-purple-700 active:scale-95 transition-all"
                >
                  {currentIndex === levelWords.length - 1 ? 'پایان چالش شگفت‌انگیز 🌟' : 'کلمه بعدی 👈'}
                </button>
              </motion.div>
            )}
          </motion.div>
        )}

        {gameState === 'completed' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-grow flex flex-col justify-center items-center text-center p-6 bg-white rounded-3xl border-3 border-purple-200 shadow-md my-4 z-10"
          >
            <div className="text-6xl mb-3 animate-float">🤩🦄🔮</div>
            <h3 className="text-2xl font-black text-purple-800 mb-2">دختر دانا کلمه‌ها را بلده!</h3>
            <p className="text-slate-600 font-bold mb-5 leading-relaxed">
              شما تمام کلمات جادویی را با موفقیت مرتب کردید و یاد گرفتید! باز هم امتحان کنیم؟
            </p>

            <div className="flex gap-4 mt-2 w-full">
              <button
                id="spell-try-again-btn"
                onClick={handleRestart}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl border-2 border-slate-300 shadow-sm flex items-center justify-center gap-1 transition-all active:scale-95"
              >
                <RefreshCw className="w-4 h-4 text-slate-500" />
                دوباره بازی کنیم
              </button>
              <button
                id="spell-finish-btn"
                onClick={onBack}
                className="flex-1 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-2xl border-b-4 border-purple-700 shadow-sm flex items-center justify-center gap-1 transition-all active:scale-95"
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
