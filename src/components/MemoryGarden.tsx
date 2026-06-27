import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, RefreshCw, Star } from 'lucide-react';
import { playPop, playCorrect, playWrong, playBubbleSound } from './SoundManager';

interface MemoryGardenProps {
  onBack: () => void;
  onWin: (coins: number, cupcakes: number, xp: number) => void;
}

interface CardItem {
  id: number;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export const MemoryGarden: React.FC<MemoryGardenProps> = ({ onBack, onWin }) => {
  const possibleEmojis = ['🐱', '🦄', '🎈', '🧁', '👑', '🌈', '🌻', '🎨'];
  const [cards, setCards] = useState<CardItem[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [gameState, setGameState] = useState<'playing' | 'completed'>('playing');

  useEffect(() => {
    initializeBoard();
  }, []);

  const initializeBoard = () => {
    // Duplicate, shuffle, and assign
    const duplicated = [...possibleEmojis, ...possibleEmojis];
    const shuffled = duplicated
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({
        id: index,
        emoji,
        isFlipped: false,
        isMatched: false,
      }));
    setCards(shuffled);
    setSelectedIndices([]);
    setMoves(0);
    setGameState('playing');
  };

  const handleCardClick = (index: number) => {
    if (gameState === 'completed') return;
    const card = cards[index];

    // Ignore if card is already flipped/matched or already 2 cards selected
    if (card.isFlipped || card.isMatched || selectedIndices.length >= 2) return;

    playPop();

    // Flip card
    const updatedCards = [...cards];
    updatedCards[index].isFlipped = true;
    setCards(updatedCards);

    const newSelections = [...selectedIndices, index];
    setSelectedIndices(newSelections);

    if (newSelections.length === 2) {
      setMoves((prev) => prev + 1);
      const [firstIdx, secondIdx] = newSelections;
      const firstCard = cards[firstIdx];
      const secondCard = cards[secondIdx];

      if (firstCard.emoji === secondCard.emoji) {
        // MATCH!
        setTimeout(() => {
          playCorrect();
          const matchedSet = [...cards];
          matchedSet[firstIdx].isMatched = true;
          matchedSet[secondIdx].isMatched = true;
          setCards(matchedSet);
          setSelectedIndices([]);

          // Check if all matched
          const allFound = matchedSet.every((c) => c.isMatched);
          if (allFound) {
            setGameState('completed');
            // Calculate scores based on speed/moves
            const perfectBonus = moves <= 10 ? 15 : moves <= 14 ? 10 : 5;
            onWin(20 + perfectBonus, 2, 25);
          }
        }, 400);
      } else {
        // NO MATCH! Flip back
        setTimeout(() => {
          playWrong();
          const resetSet = [...cards];
          resetSet[firstIdx].isFlipped = false;
          resetSet[secondIdx].isFlipped = false;
          setCards(resetSet);
          setSelectedIndices([]);
        }, 1000);
      }
    }
  };

  return (
    <div id="memory-garden-panel" className="max-w-md mx-auto h-full flex flex-col justify-between bg-gradient-to-b from-pink-50 via-rose-50 to-pink-100 p-6 rounded-3xl border-4 border-pink-300 shadow-inner relative overflow-hidden">
      {/* Visual background sparkles */}
      <div className="absolute top-4 left-6 text-pink-200 text-3xl pointer-events-none opacity-40 animate-float">🌸</div>
      <div className="absolute bottom-12 right-6 text-rose-200 text-4xl pointer-events-none opacity-40 animate-pulse-gentle">⭐</div>

      {/* Header bar */}
      <div className="flex items-center justify-between z-10">
        <button
          onClick={onBack}
          className="p-3 bg-white rounded-full text-pink-600 shadow-sm border border-pink-200 active:scale-95 transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-1 bg-pink-500 text-white rounded-full px-5 py-2 text-sm font-black shadow-sm font-playful">
          <span>🌸 باغچه جادویی حافظه</span>
        </div>
        <div className="bg-pink-100 border border-pink-300 text-pink-800 rounded-full px-3 py-1 text-xs font-bold leading-none">
          حرکت‌ها: {moves}
        </div>
      </div>

      {/* Arena Grid */}
      <div className="flex-1 flex flex-col justify-center my-4 z-10">
        {gameState === 'playing' ? (
          <>
            <p className="text-center text-xs text-pink-600 font-bold mb-4 animate-pulse">
              کارت‌های همرنگ و جفت را پیدا کن تا برنده شوی!
            </p>
            <div className="grid grid-cols-4 gap-3 max-w-sm mx-auto">
              {cards.map((card, idx) => {
                const showContent = card.isFlipped || card.isMatched;
                return (
                  <motion.div
                    key={card.id}
                    id={`memory-card-${idx}`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => handleCardClick(idx)}
                    className="aspect-square cursor-pointer relative"
                  >
                    {/* Inner wrapper for 3D flip effect */}
                    <div className="w-full h-full relative transition-all duration-300 transform [transform-style:preserve-3d]">
                      {showContent ? (
                        <div className="absolute inset-0 bg-pink-100 border-3 border-pink-300 rounded-2xl flex items-center justify-center text-3xl shadow-sm">
                          {card.emoji}
                        </div>
                      ) : (
                        <div className="absolute inset-0 bg-gradient-to-tr from-rose-400 to-pink-400 border-3 border-white rounded-2xl flex items-center justify-center shadow-md hover:brightness-105 active:scale-95">
                          <span className="text-white text-2xl font-black">🌸</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center p-6 bg-white rounded-3xl border-3 border-pink-300 shadow-md my-4 flex flex-col items-center justify-center"
          >
            <div className="text-6xl mb-3 animate-bounce">🌻🦋👑</div>
            <h3 className="text-2xl font-black text-pink-800 mb-2">وای! تو حافظه شگفت‌انگیزی داری!</h3>
            <p className="text-slate-600 font-bold mb-4">
              تو توانستی تمام جفت کارت‌ها را در <span className="text-pink-500 text-xl font-black">{moves}</span> حرکت زیبای ذهنی پیدا کنی!
            </p>

            <div className="flex gap-4 mt-2 w-full">
              <button
                id="mem-try-again-btn"
                onClick={initializeBoard}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl border-2 border-slate-300 shadow-sm flex items-center justify-center gap-1 transition-all active:scale-95"
              >
                <RefreshCw className="w-4 h-4 text-slate-500" />
                دوباره بازی کنیم
              </button>
              <button
                id="mem-finish-btn"
                onClick={onBack}
                className="flex-1 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold rounded-2xl border-b-4 border-rose-700 shadow-sm flex items-center justify-center gap-1 transition-all active:scale-95"
              >
                بازگشت به خانه 🏠
              </button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Footer statistics */}
      <div className="text-center text-[10px] text-pink-400 font-bold">
        با تطبیق دادن کارت‌ها در تعداد حرکت کمتر، سکه و کاپ‌کیک طلایی بیشتری دریافت کن!
      </div>
    </div>
  );
};
