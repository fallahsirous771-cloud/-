import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star, Sparkles, Trophy, Plus, HelpCircle } from 'lucide-react';
import { playLevelUp, playCoin } from './SoundManager';

interface RewardModalProps {
  isOpen: boolean;
  onClose: () => void;
  coinsEarned: number;
  cupcakesEarned: number;
  xpEarned: number;
  message: string;
  isLevelUp?: boolean;
}

export const RewardModal: React.FC<RewardModalProps> = ({
  isOpen,
  onClose,
  coinsEarned,
  cupcakesEarned,
  xpEarned,
  message,
  isLevelUp = false,
}) => {
  useEffect(() => {
    if (isOpen) {
      if (isLevelUp) {
        playLevelUp();
      } else {
        playCoin();
      }
    }
  }, [isOpen, isLevelUp]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div id="reward-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            id="reward-modal-card"
            initial={{ scale: 0.3, y: 100, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.5, y: -50, opacity: 0 }}
            transition={{ type: 'spring', damping: 20, stiffness: 200 }}
            className="w-full max-w-sm overflow-hidden bg-white rounded-3xl border-4 border-pink-400 shadow-2xl relative"
          >
            {/* Playful Colorful Header Pattern */}
            <div className={`p-6 text-center ${isLevelUp ? 'bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400' : 'bg-gradient-to-r from-amber-300 via-pink-300 to-rose-300'}`}>
              <div className="relative inline-block">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
                  className="absolute inset-0 bg-white/20 rounded-full scale-110"
                />
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg border-4 border-pink-100 z-10 relative">
                  {isLevelUp ? (
                    <Trophy className="w-10 h-10 text-purple-500" />
                  ) : (
                    <Star className="w-10 h-10 text-amber-400 fill-amber-400 animate-pulse-gentle" />
                  )}
                </div>
              </div>
              <h2 className="mt-4 text-2xl font-black text-rose-800 drop-shadow-sm font-playful">
                {isLevelUp ? '✨ صعود به مرحله بعدی! ✨' : '🎉 آفرین دختر باهوش! 🎉'}
              </h2>
            </div>

            {/* Content Panel */}
            <div className="p-6 text-center bg-pink-50/50">
              <p className="text-xl font-bold text-slate-700 mb-6 px-2 leading-relaxed">
                {message}
              </p>

              {/* Reward stats display */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                {/* Coins */}
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="bg-amber-100 border-2 border-amber-300 rounded-2xl p-3 flex flex-col items-center justify-center shadow-sm"
                >
                  <div className="text-2xl">🪙</div>
                  <div className="font-black text-amber-700 text-lg mt-1 font-playful">+{coinsEarned}</div>
                  <div className="text-xs text-amber-600 font-medium">سکه طلا</div>
                </motion.div>

                {/* Cupcakes */}
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="bg-pink-100 border-2 border-pink-300 rounded-2xl p-3 flex flex-col items-center justify-center shadow-sm"
                >
                  <div className="text-2xl">🧁</div>
                  <div className="font-black text-pink-700 text-lg mt-1 font-playful">+{cupcakesEarned}</div>
                  <div className="text-xs text-pink-600 font-medium">کاپ‌کیک</div>
                </motion.div>

                {/* XP */}
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="bg-indigo-100 border-2 border-indigo-300 rounded-2xl p-3 flex flex-col items-center justify-center shadow-sm"
                >
                  <div className="text-2xl">✨</div>
                  <div className="font-black text-indigo-700 text-lg mt-1 font-playful">+{xpEarned}</div>
                  <div className="text-xs text-indigo-600 font-medium">پت لول</div>
                </motion.div>
              </div>

              {/* Cute sparkles floating */}
              <div className="flex justify-center gap-1 mb-6 text-pink-400">
                <Sparkles className="w-5 h-5 animate-bounce" />
                <span className="text-sm font-semibold text-pink-500">جایزه‌های تو اضافه شدند!</span>
                <Sparkles className="w-5 h-5 animate-bounce [animation-delay:0.3s]" />
              </div>

              {/* Action Button */}
              <motion.button
                id="modal-close-button"
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.95 }}
                onClick={onClose}
                className="w-full py-4 text-lg font-black text-white bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 rounded-2xl shadow-lg hover:shadow-xl border-b-4 border-rose-700 transition-all font-playful"
              >
                {isLevelUp ? 'ایول! بزن بریم 🚀' : 'هوراا! ادامه‌ی بازی 💖'}
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
