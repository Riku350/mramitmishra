import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Backpack, Building2, Coffee, Droplet, LampDesk } from 'lucide-react';
import { HOSTEL_ASSETS } from '../data/hostelRules';

/**
 * Clean White Welcome Screen — NO Skip button, auto-transitions smoothly.
 * Re-appears on every fresh load / refresh.
 */
export function WelcomeScreen({
  greeting,
  subtitle,
  onFinish,
}: {
  greeting: string;
  subtitle: string;
  onFinish: () => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onFinish();
    }, 2900);
    return () => window.clearTimeout(timer);
  }, [onFinish]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center px-6 py-10 select-none"
    >
      <div className="w-full max-w-2xl mx-auto flex flex-col items-center text-center">
        {/* Clean flat hostel illustration with subtle gentle float */}
        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-lg rounded-3xl overflow-hidden border border-slate-100 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.05)] mb-8"
        >
          <img
            src={HOSTEL_ASSETS.welcomeIllustration}
            alt="Students walking and reading outside Student Hostel"
            className="w-full aspect-video object-cover"
            referrerPolicy="no-referrer"
          />
          {/* Subtle floating icon accent (lightweight, non-obstructive) */}
          <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-white/95 backdrop-blur-sm border border-slate-100 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm animate-gentle-float">
            <BookOpen className="w-3.5 h-3.5 text-blue-600" />
            <span>Study · Stay · Grow</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="space-y-2.5 max-w-md"
        >
          <p className="text-xs font-medium text-emerald-700 tracking-wide">
            अमित भैया लॉज · संचालक अमित मिश्रा
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
            {greeting || 'Welcome to Student Hostel'} 🏠
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            “{subtitle || 'Aapka safe, simple aur comfortable stay.'}”
          </p>
        </motion.div>

        {/* Subtle lightweight loading bar (no Skip button) */}
        <div className="mt-8 w-44 h-1 bg-slate-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '0%' }}
            transition={{ duration: 2.7, ease: 'easeInOut' }}
            className="h-full w-full bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full"
          />
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Lightweight animated student-life ambience strip (does not cover content)
 */
export function StudentLifeStrip() {
  const moments = [
    {
      title: 'Study Focus',
      subtitle: 'Book & Study Lamp',
      icon: LampDesk,
      tint: 'bg-blue-50 text-blue-600',
      anim: 'animate-lamp-glow',
    },
    {
      title: 'Hostel Walk',
      subtitle: 'Clean & Quiet Corridor',
      icon: Building2,
      tint: 'bg-emerald-50 text-emerald-600',
      anim: 'animate-walk-sway',
    },
    {
      title: 'Student Room',
      subtitle: 'Bag, Desk & Comfort',
      icon: Backpack,
      tint: 'bg-sky-50 text-sky-600',
      anim: 'animate-gentle-float',
    },
    {
      title: 'Peaceful Break',
      subtitle: 'Calm Common Space',
      icon: Coffee,
      tint: 'bg-teal-50 text-teal-600',
      anim: 'animate-gentle-float',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {moments.map((m) => {
        const Icon = m.icon;
        return (
          <div
            key={m.title}
            className="bg-white border border-slate-200/80 rounded-2xl p-4 flex items-center gap-3.5 transition-shadow hover:shadow-sm"
          >
            <div className={`w-10 h-10 rounded-xl ${m.tint} flex items-center justify-center shrink-0`}>
              <Icon className={`w-5 h-5 ${m.anim}`} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">{m.title}</p>
              <p className="text-xs text-slate-500 truncate">{m.subtitle}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Subtle animated water droplet for Rule 9 (Save Water)
 */
export function AnimatedWaterDrop() {
  return (
    <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
      <Droplet className="w-5 h-5 animate-water-drop" />
    </div>
  );
}
