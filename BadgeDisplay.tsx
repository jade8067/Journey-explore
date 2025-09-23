import React, { useState } from 'react';
import { Badge } from '../types';

interface BadgeDisplayProps {
  badges: Badge[];
}

export const BadgeDisplay: React.FC<BadgeDisplayProps> = ({ badges }) => {
  const [hoveredBadge, setHoveredBadge] = useState<Badge | null>(null);

  return (
    <div className="relative flex items-center gap-2">
      {badges.slice(0, 5).map((badge) => (
        <div
          key={badge.id}
          className="relative"
          onMouseEnter={() => setHoveredBadge(badge)}
          onMouseLeave={() => setHoveredBadge(null)}
        >
          <div className={`w-8 h-8 rounded-full flex items-center justify-center bg-slate-200 border-2 border-slate-300 -ml-3 cursor-pointer`}>
            <badge.icon className="w-5 h-5 text-amber-500" />
          </div>
        </div>
      ))}
      {badges.length > 5 && (
        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-300 border-2 border-slate-400 -ml-3 text-xs font-bold text-slate-600">
          +{badges.length - 5}
        </div>
      )}

      {hoveredBadge && (
        <div className="absolute top-full mt-2 -right-4 w-60 bg-white border border-slate-200 rounded-lg shadow-xl p-3 z-50 text-left animate-in fade-in-0 zoom-in-95">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 flex-shrink-0">
                <hoveredBadge.icon className="w-5 h-5 text-amber-500" />
            </div>
            <h4 className="font-bold text-slate-800">{hoveredBadge.name}</h4>
          </div>
          <p className="text-xs text-slate-500">{hoveredBadge.description}</p>
        </div>
      )}
    </div>
  );
};