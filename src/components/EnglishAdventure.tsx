import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, RefreshCw, Sparkles, Volume2, HelpCircle } from 'lucide-react';
import { playPop, playCorrect, playWrong, playBubbleSound } from './SoundManager';

interface EnglishAdventureProps {
  onBack: () => void;
  onWin: (coins: number, cupcakes: number, xp: number) => void;
}

interface EnglishLevel {
  word: string;
  persianMeaning: string;
  emoji: string;
  category: string;
  speakPhonics: string; // Farsi guidelines for speaking
  options: string[];
}

export const EnglishAdventure: React.FC<EnglishAdventureProps> = ({ onBack, onWin }) => {
  const levels: EnglishLevel[] = [
    { word: 'APPLE', persianMeaning: 'سیب', emoji: '🍎', category: 'میوه‌ها 🍎', speakPhonics: 'اَپِل', options: ['APPLE', 'PEACH', 'BANANA', 'CHERRY'] },
    { word: 'CAT', persianMeaning: 'گربه', emoji: '🐱', category: 'حیوانات ملوس 🐱', speakPhonics: 'کَت', options: ['DOG', 'CAT', 'RABBIT', 'MOUSE'] },
    { word: 'SUN', persianMeaning: 'خورشید', emoji: '☀️', category: 'طبیعت زیبا ☀️', speakPhonics: 'سان', options: ['STAR', 'SUN', 'MOON', 'RAIN'] },
    { word: 'FLOWER', persianMeaning: 'گل', emoji: '🌸', category: 'طبیعت زیبا 🌸', speakPhonics: 'فِلاوِر', options: ['TREE', 'GRASS', 'FLOWER', 'LEAF'] },
    { word: 'RAINBOW', persianMeaning: 'رنگین‌کمان', emoji: '🌈', category: 'طبیعت زیبا 🌈', speakPhonics: 'رِین‌بو', options: ['CLOUD', 'SKY', 'RAINBOW', 'SNOW'] },
    { word: 'QUEEN', persianMeaning: 'ملکه', emoji: '👑', category: 'داستان‌ها 👑', speakPhonics: 'کویین', options: ['KING', 'QUEEN', 'PRINCESS', 'FAIRY'] },
    { word: 'BUTTERFLY', persianMeaning: 'پروانه', emoji: '🦋', category: 'حیوانات ملوس 🦋', speakPhonics: 'باتِرفلای', options: ['BUTTERFLY', 'BEE', 'BIRD', 'LADYBUG'] },
    { word: 'STAR', persianMeaning: 'ستاره', emoji: '⭐', category: 'آسمان شب ⭐', speakPhonics: 'اِستار', options: ['MOON', 'STAR', 'PLANET', 'SUN'] }
  ];

  const [pickedLevels, setPickedLevels] = useState<EnglishLevel[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<'playing' | 'completed'>('playing');

  // Text to speech (using standard browser speech api)
  const speakEnglishWord = (word: string) => {
    playBubbleSound();
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(word);
        utterance.lang = 'en-US';
        utterance.rate = 0.85; // slightly slower for kids
        utterance.pitch = 1.25; // cute excited pitch for kids
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.log('Speech synthesis error:', err);
      }
    }
  };

  useEffect(() => {
    // Select 4 random questions for the game
    const shuffled = [...levels].sort(() => Math.random() - 0.5).slice(0, 4);
    setPickedLevels(shuffled);
    setCurrentIndex(0);
    setSelectedWord(null);
    setIsAnswered(false);
    setScore(0);
    setGameState('playing');
  }, []);

  const handleOptionClick = (option: string) => {
    if (isAnswered) return;
    setSelectedWord(option);
    setIsAnswered(true);

    const currentLevel = pickedLevels[currentIndex];
    
    // Play pronunciation of the correct answer first
    speakEnglishWord(currentLevel.word);

    if (option === currentLevel.word) {
      playCorrect();
      setScore((prev) => prev + 1);
    } else {
      playWrong();
    }
  };

  const handleNext = () => {
    playPop();
    const nextIdx = currentIndex + 1;
    if (nextIdx < pickedLevels.length) {
      setCurrentIndex(nextIdx);
      setSelectedWord(null);
      setIsAnswered(false);
    } else {
      setGameState('completed');
      const finalCoins = score * 15 + 15;
      const finalCupcakes = score >= 3 ? 2 : 1;
      const finalXp = score * 20;
      onWin(finalCoins, finalCupcakes, finalXp);
    }
  };

  const handleRestart = () => {
    playPop();
    const shuffled = [...levels].sort(() => Math.random() - 0.5).slice(0, 4);
    setPickedLevels(shuffled);
    setCurrentIndex(0);
    setSelectedWord(null);
    setIsAnswered(false);
    setScore(0);
    setGameState('playing');
  };

  const currentLevel = pickedLevels[currentIndex];

  return (
    <div id="english-adventure-panel" className="max-w-md mx-auto h-full flex flex-col justify-between bg-gradient-to-b from-sky-50 via-indigo-50 to-sky-100 p-6 rounded-3xl border-4 border-sky-300 shadow-inner relative overflow-hidden">
      {/* Decorative stars and clouds */}
      <div className="absolute top-8 left-4 text-sky-200 text-3xl pointer-events-none opacity-45 animate-float">☁️</div>
      <div className="absolute bottom-16 right-6 text-indigo-200 text-4xl pointer-events-none opacity-35 animate-pulse-gentle">🎈</div>

      {/* Header component */}
      <div className="flex items-center justify-between z-10">
        <button
          onClick={onBack}
          className="p-3 bg-white rounded-full text-sky-600 shadow-sm border border-sky-200 active:scale-95 transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-1 bg-gradient-to-r from-sky-500 to-indigo-500 text-white rounded-full px-5 py-2 text-sm font-black shadow-sm font-playful">
          <span>🇬🇧 کلبه انگلیسی دانا</span>
        </div>
        <div className="bg-sky-100 border border-sky-300 text-sky-800 rounded-full px-3 py-1 text-xs font-bold leading-none">
          سوال {currentIndex + 1} از 4
        </div>
      </div>

      <AnimatePresence mode="wait">
        {gameState === 'playing' && currentLevel && (
          <motion.div
            key={currentLevel.word}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="flex-1 flex flex-col justify-center my-4 z-10"
          >
            {/* Visual word clue card */}
            <div className="bg-white rounded-2xl p-6 border-3 border-sky-200 text-center shadow-md mb-6 relative">
              <span className="absolute -top-3.5 right-6 px-3 py-0.5 bg-indigo-400 text-white font-black text-xs rounded-full shadow-sm">
                دسته: {currentLevel.category}
              </span>

              {/* Large beautiful animal/thing emoji */}
              <motion.div
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                className="text-7xl my-3 select-none filter drop-shadow"
              >
                {currentLevel.emoji}
              </motion.div>

              <h3 className="text-2xl font-black text-indigo-900 leading-relaxed">
                کلمه‌یِ انگلیسی برای <span className="text-pink-500">«{currentLevel.persianMeaning}»</span> چی میشه؟
              </h3>
              
              <button
                onClick={() => speakEnglishWord(currentLevel.word)}
                className="mt-3 inline-flex items-center gap-2 px-4 py-1.5 bg-sky-50 hover:bg-sky-100 active:scale-95 border border-sky-200 text-sky-600 font-bold rounded-full text-xs transition-all"
              >
                <Volume2 className="w-4 h-4" />
                شنیدن تلفظ صوتی انگلیسی
              </button>
            </div>

            {/* Selection buttons */}
            <div className="grid grid-cols-2 gap-4">
              {currentLevel.options.map((option, idx) => {
                const isSelected = selectedWord === option;
                const isCorrect = option === currentLevel.word;

                let btnStyle = 'bg-white border-sky-200 text-slate-800 hover:bg-sky-50';
                if (isAnswered) {
                  if (isCorrect) {
                    btnStyle = 'bg-emerald-400 border-emerald-500 text-white animate-bounce';
                  } else if (isSelected) {
                    btnStyle = 'bg-rose-400 border-rose-500 text-white';
                  } else {
                    btnStyle = 'bg-slate-50 border-slate-200 text-slate-400 opacity-60';
                  }
                }

                return (
                  <motion.button
                    key={option}
                    id={`en-option-${idx}`}
                    whileHover={!isAnswered ? { scale: 1.05 } : {}}
                    whileTap={!isAnswered ? { scale: 0.95 } : {}}
                    disabled={isAnswered}
                    onClick={() => handleOptionClick(option)}
                    className={`py-4 rounded-2xl border-3 text-2xl font-black shadow-sm transition-all flex flex-col items-center justify-center font-playful relative ${btnStyle}`}
                  >
                    <span className="tracking-wide uppercase">{option}</span>
                    <span className="text-[10px] opacity-70 font-sans font-normal mt-1">
                      {isAnswered && isCorrect ? `تلفظ: ${currentLevel.speakPhonics}` : ''}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {/* Feedback Next button */}
            {isAnswered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 text-center"
              >
                <div className="text-indigo-700 font-bold text-sm mb-2">
                  {selectedWord === currentLevel.word ? '🌟 آفرين! کاملاً درسته 🌟' : `💡 پاسخ درست: ${currentLevel.word} (${currentLevel.speakPhonics})`}
                </div>
                <button
                  id="en-next-btn"
                  onClick={handleNext}
                  className="px-8 py-3 bg-gradient-to-r from-sky-500 to-indigo-500 text-white font-black text-lg rounded-full shadow-md hover:shadow-lg border-b-4 border-indigo-700 active:scale-95 transition-all"
                >
                  {currentIndex === pickedLevels.length - 1 ? 'مشاهده کادو نهایی 🎁' : 'سوال بعدی 💖'}
                </button>
              </motion.div>
            )}
          </motion.div>
        )}

        {gameState === 'completed' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-grow flex flex-col justify-center items-center text-center p-6 bg-white rounded-3xl border-3 border-sky-200 shadow-md my-4 z-10"
          >
            <div className="text-6xl mb-3 animate-float font-playful">🇬🇧🌈🍭</div>
            <h3 className="text-2xl font-black text-indigo-800 mb-2">تبریک! دختر زبان‌دان دانا!</h3>
            <p className="text-slate-600 font-bold mb-5 leading-relaxed">
              شما کلمات جدید انگلیسی را با لهجه عالی یاد گرفتید. تو عالی هستی!
            </p>

            <div className="flex gap-4 mt-2 w-full">
              <button
                id="en-try-again-btn"
                onClick={handleRestart}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl border-2 border-slate-300 shadow-sm flex items-center justify-center gap-1 transition-all active:scale-95"
              >
                <RefreshCw className="w-4 h-4 text-slate-500" />
                دوباره بازی کنیم
              </button>
              <button
                id="en-finish-btn"
                onClick={onBack}
                className="flex-1 py-3 bg-gradient-to-r from-indigo-500 to-sky-500 text-white font-bold rounded-2xl border-b-4 border-indigo-700 shadow-sm flex items-center justify-center gap-1 transition-all active:scale-95"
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
