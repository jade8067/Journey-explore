import React from 'react';
import { Badge } from '../types';
import { SparklesIcon, XIcon } from './icons/Icons';

interface AchievementModalProps {
  badge: Badge | null;
  isOpen: boolean;
  onClose: () => void;
}

export const AchievementModal: React.FC<AchievementModalProps> = ({ badge, isOpen, onClose }) => {
  if (!isOpen || !badge) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-in fade-in-0">
      <div className="bg-white border-2 border-orange-400 rounded-2xl shadow-2xl shadow-orange-500/20 max-w-sm w-full p-8 text-center relative transform transition-all animate-in zoom-in-95">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-800">
          <XIcon className="w-6 h-6" />
        </button>

        <div className="flex justify-center mb-4">
            <SparklesIcon className="w-16 h-16 text-orange-400" />
        </div>
        
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Achievement Unlocked!</h2>
        
        <div className="flex flex-col items-center my-6">
            <div className="w-24 h-24 rounded-full bg-slate-100 border-4 border-slate-200 flex items-center justify-center mb-4">
                <badge.icon className="w-14 h-14 text-orange-400" />
            </div>
            <h3 className="text-xl font-bold text-orange-500">{badge.name}</h3>
            <p className="text-slate-500 mt-1">{badge.description}</p>
        </div>

        <button 
          onClick={onClose}
          className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-6 rounded-lg w-full transition-colors"
        >
          Awesome!
        </button>
      </div>
    </div>
  );
};