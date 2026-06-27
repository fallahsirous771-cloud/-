import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Trash2, Download, Palette, Sparkles, Check } from 'lucide-react';
import { playPop, playCorrect, playBubbleSound } from './SoundManager';

interface MagicPaintProps {
  onBack: () => void;
  onWin: (coins: number, cupcakes: number, xp: number) => void;
}

export const MagicPaint: React.FC<MagicPaintProps> = ({ onBack, onWin }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#f43f5e'); // start pink-500
  const [brushSize, setBrushSize] = useState(10);
  const [brushType, setBrushType] = useState<'marker' | 'glitter' | 'emoji'>('marker');
  const [selectedEmoji, setSelectedEmoji] = useState('💕');

  const paletteColors = [
    '#f43f5e', // Hot pink
    '#ec4899', // Cotton Candy pink
    '#8b5cf6', // Lavender Purple
    '#3b82f6', // Sky Blue
    '#06b6d4', // Magic Cyan
    '#10b981', // Clover Green
    '#f59e0b', // Sunset Orange
    '#eab308', // Shiny Gold
  ];

  const cuteEmojis = ['👑', '🦄', '❤️', '⭐', '🌈', '🍭', '🎈', '🐱', '🦋', '🌸'];

  useEffect(() => {
    // Setup canvas dimension fit to container
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width, height } = entry.contentRect;
        // Keep existing path drawing data by creating temporary cache
        const temp = canvas.toDataURL();
        const img = new Image();
        img.src = temp;
        
        canvas.width = width;
        canvas.height = height || 360;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          img.onload = () => {
            ctx.drawImage(img, 0, 0);
          };
        }
      }
    });

    resizeObserver.observe(container);

    // Initial white background
    const ctx = canvas.getContext('2d');
    if (ctx) {
      setTimeout(() => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }, 50);
    }

    return () => resizeObserver.disconnect();
  }, []);

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;

    if (e.nativeEvent instanceof TouchEvent) {
      if (e.nativeEvent.touches.length > 0) {
        clientX = e.nativeEvent.touches[0].clientX;
        clientY = e.nativeEvent.touches[0].clientY;
      } else {
        return null;
      }
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const coords = getCoordinates(e);
    if (!coords) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    playBubbleSound();

    if (brushType === 'emoji') {
      // Place sticker stamp!
      ctx.font = `${brushSize * 4}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(selectedEmoji, coords.x, coords.y);
      setIsDrawing(false); // only tap to stamp
      return;
    }

    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || brushType === 'emoji') return;
    e.preventDefault();

    const coords = getCoordinates(e);
    if (!coords) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineWidth = brushSize;
    ctx.strokeStyle = color;

    if (brushType === 'glitter') {
      // Create sparkly magical brush effect!
      ctx.shadowBlur = 15;
      ctx.shadowColor = color;
    } else {
      ctx.shadowBlur = 0;
    }

    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const handleClear = () => {
    playPop();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const handleDownload = () => {
    playCorrect();
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = `نقاشی_دختر_دانا_${Date.now()}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  const handleSubmitArtwork = () => {
    playCorrect();
    // Complete drawing quest! Give beautiful awards
    onWin(30, 2, 35);
  };

  return (
    <div id="magic-paint-panel" className="max-w-md mx-auto h-full flex flex-col justify-between bg-gradient-to-b from-rose-50 via-pink-50 to-purple-100 p-5 rounded-3xl border-4 border-pink-300 shadow-inner relative overflow-hidden">
      
      {/* Header bar */}
      <div className="flex items-center justify-between z-10 mb-2">
        <button
          onClick={onBack}
          className="p-3 bg-white rounded-full text-pink-600 shadow-sm border border-pink-200 active:scale-95 transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-1 bg-rose-500 text-white rounded-full px-5 py-2 text-sm font-black shadow-sm font-playful">
          <span>🎨 سرزمین نقاشی و خلاقیت</span>
        </div>
        <button
          onClick={handleClear}
          title="پاک کردن صحنه"
          className="p-3 bg-rose-50 text-rose-600 rounded-full shadow-sm border border-rose-200 active:scale-95 transition-all"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>

      {/* Drawing Space Container */}
      <div ref={containerRef} className="flex-1 w-full bg-white rounded-2xl border-4 border-pink-200 shadow-md relative overflow-hidden cursor-crosshair min-h-[300px]">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="block w-full h-full"
        />
        {/* Helper guide */}
        <div className="absolute bottom-2 left-2 text-[10px] text-pink-400 bg-white/85 px-2 py-0.5 rounded-full pointer-events-none font-bold">
          {brushType === 'emoji' ? 'ضربه بزن تا استیکر گذاشته شود 💖' : 'با انگشت خود نقاشی بکش 🌸'}
        </div>
      </div>

      {/* Brush Customizers & Stamp selection */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-3 border border-pink-100 shadow-sm mt-3 flex flex-col gap-3">
        {/* Palette block */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-rose-800 font-black">رنگ قلمو 🎨</span>
            {brushType === 'emoji' && <span className="text-xs text-purple-600 font-bold">انتخاب استیکر مگنتی 👇</span>}
          </div>

          {brushType === 'emoji' ? (
            <div className="flex gap-2 overflow-x-auto pb-1 justify-between scrollbar-thin">
              {cuteEmojis.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => {
                    playPop();
                    setSelectedEmoji(emoji);
                  }}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-xl border transition-all ${
                    selectedEmoji === emoji ? 'bg-pink-100 border-pink-400 scale-110' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-8 gap-1.5 justify-center">
              {paletteColors.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    playPop();
                    setColor(c);
                  }}
                  style={{ backgroundColor: c }}
                  className={`w-8 h-8 rounded-full border-2 transition-all relative ${
                    color === c ? 'border-amber-400 scale-110 shadow-md' : 'border-white hover:scale-105'
                  }`}
                >
                  {color === c && (
                    <span className="absolute inset-0 flex items-center justify-center text-[10px] text-white">✓</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Brush Type Selector and Size control */}
        <div className="grid grid-cols-3 gap-2">
          {/* Brush Type: Normal */}
          <button
            onClick={() => {
              playPop();
              setBrushType('marker');
            }}
            className={`py-2 rounded-xl text-xs font-black border transition-all ${
              brushType === 'marker' ? 'bg-rose-500 text-white border-rose-600' : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            ✏️ ماژیک ساده
          </button>

          {/* Brush Type: Glitter */}
          <button
            onClick={() => {
              playPop();
              setBrushType('glitter');
            }}
            className={`py-2 rounded-xl text-xs font-black border transition-all flex items-center justify-center gap-1 ${
              brushType === 'glitter' ? 'bg-purple-500 text-white border-purple-600' : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            قلموی جادویی
          </button>

          {/* Brush Type: Emoji Stamps */}
          <button
            onClick={() => {
              playPop();
              setBrushType('emoji');
            }}
            className={`py-2 rounded-xl text-xs font-black border transition-all ${
              brushType === 'emoji' ? 'bg-amber-500 text-white border-amber-600' : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            👑 استیکرهای مگنتی
          </button>
        </div>

        {/* Size Slider */}
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-slate-500 w-12 font-bold font-sans">اندازه قلم:</span>
          <input
            type="range"
            min={brushType === 'emoji' ? 10 : 4}
            max={brushType === 'emoji' ? 24 : 40}
            value={brushSize}
            onChange={(e) => setBrushSize(parseInt(e.target.value))}
            className="flex-1 accent-rose-500 h-2 bg-pink-100 rounded-lg cursor-pointer"
          />
          <span className="text-xs text-rose-500 font-black font-playful w-6">{brushSize}</span>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-4 mt-3">
        <button
          id="paint-download-btn"
          onClick={handleDownload}
          className="flex-1 py-3 bg-emerald-500 text-white font-black text-sm rounded-2xl shadow-md border-b-4 border-emerald-700 flex items-center justify-center gap-2 active:scale-95 transition-all"
        >
          <Download className="w-4 h-4" />
          ذخیره در گالری
        </button>

        <button
          id="paint-submit-btn"
          onClick={handleSubmitArtwork}
          className="flex-grow-[1.5] py-3 bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 text-white font-black text-sm rounded-2xl shadow-md border-b-4 border-rose-700 flex items-center justify-center gap-2 active:scale-95 transition-all font-playful animate-pulse-gentle"
        >
          ✨ ثبت به عنوان شاهکار هنری ✨
        </button>
      </div>
    </div>
  );
};
