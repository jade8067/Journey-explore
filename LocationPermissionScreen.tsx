import React, { useState } from 'react';
import { LandmarkIcon, AlertTriangleIcon, ArrowRightIcon } from './icons/Icons';

interface DestinationScreenProps {
  onGenerate: (destination: string) => void;
  error?: string | null;
}

export const LocationPermissionScreen: React.FC<DestinationScreenProps> = ({ onGenerate, error }) => {
  const [destination, setDestination] = useState('');
  const [validationError, setValidationError] = useState(false);

  const handleDestinationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (destination.trim()) {
      onGenerate(destination.trim());
    } else {
      setValidationError(true);
      setTimeout(() => setValidationError(false), 3000);
    }
  };
  
  const backgroundImageUrl = `https://picsum.photos/seed/${encodeURIComponent(destination) || 'adventure'}/1920/1080`;

  return (
    <div 
      className="min-h-screen flex flex-col items-center justify-center bg-cover bg-center text-slate-800 p-4 transition-all duration-1000"
      style={{backgroundImage: `url('${backgroundImageUrl}')`}}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/50 via-sky-100/80 to-white/70 backdrop-blur-sm"></div>
      
      <div className="relative z-10 text-center max-w-2xl w-full animate-in fade-in-0 zoom-in-95 duration-500">
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-white/30 rounded-full border-2 border-white/50 shadow-lg">
              <LandmarkIcon className="w-16 h-16 text-orange-500" />
          </div>
        </div>
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-slate-900 mb-4" style={{textShadow: '0 2px 10px rgba(255,255,255,0.5)'}}>
          Where will your <span className="text-orange-500">dreams</span> take you?
        </h1>
        <p className="text-lg md:text-xl text-slate-600 mb-8 max-w-lg mx-auto">
         Tell us your dream destination to begin your personalized journey.
        </p>

        <form onSubmit={handleDestinationSubmit} className="max-w-md mx-auto">
          <div className="flex items-center bg-white/50 border border-white/80 rounded-full p-2 shadow-lg backdrop-blur-xl">
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="e.g., Tokyo, The Grand Canyon, Kyoto..."
              className="flex-grow bg-transparent text-slate-800 placeholder-slate-500 text-lg px-4 focus:outline-none"
            />
            <button
              type="submit"
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold p-3 rounded-full transition-all duration-300 transform hover:scale-110 shadow-lg"
              aria-label="Generate Journey"
            >
              <ArrowRightIcon className="w-6 h-6" />
            </button>
          </div>
           {validationError && <p className="text-red-600 mt-3 font-semibold">Please enter a destination!</p>}
        </form>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-800 p-4 rounded-lg max-w-md mx-auto mt-8">
              <div className="flex items-center justify-center gap-3">
                  <AlertTriangleIcon className="w-6 h-6"/>
                  <p className="text-left font-medium">{error}</p>
              </div>
          </div>
        )}
      </div>
    </div>
  );
};