import React from 'react';
import { Area } from '../types';
import { MapPinIcon } from './icons/Icons';

interface AreaMapProps {
    destination: string;
    areas: Area[];
    onSelectArea: (areaId: string) => void;
    selectedAreaId: string | null;
    completedAreas: Set<string>;
}

export const AreaMap: React.FC<AreaMapProps> = ({ destination, areas, onSelectArea, selectedAreaId, completedAreas }) => {
    const backgroundImageUrl = `https://picsum.photos/seed/${encodeURIComponent(destination)}/800/600`;

    return (
        <div className="w-full h-full rounded-2xl shadow-lg border border-slate-200 bg-cover bg-center relative overflow-hidden animate-in fade-in-0 zoom-in-95" style={{ backgroundImage: `url('${backgroundImageUrl}')` }}>
            <div className="absolute inset-0 bg-white/30 backdrop-blur-sm"></div>
            {areas.map(area => {
                const isSelected = area.id === selectedAreaId;
                const isCompleted = completedAreas.has(area.id);
                let pinColor = 'text-orange-500';
                let pulseColor = 'bg-orange-500';
                if (isSelected) {
                    pinColor = 'text-blue-600';
                    pulseColor = 'bg-blue-600';
                } else if (isCompleted) {
                    pinColor = 'text-green-600';
                    pulseColor = 'bg-green-600';
                }

                return (
                    <div 
                        key={area.id} 
                        className="absolute transform -translate-x-1/2 -translate-y-1/2" 
                        style={{ top: `${area.coords?.y || 50}%`, left: `${area.coords?.x || 50}%` }}
                    >
                        <button 
                            onClick={() => onSelectArea(area.id)}
                            className="group relative flex flex-col items-center focus:outline-none"
                            aria-label={`Select area: ${area.name}`}
                        >
                            <span className={`absolute bottom-full mb-2 w-max bg-slate-800 text-white text-xs font-bold px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-300`}>
                                {area.name}
                            </span>
                            {!isCompleted && <span className={`absolute inline-flex h-full w-full rounded-full ${pulseColor} opacity-75 animate-ping`}></span>}
                            <MapPinIcon className={`relative inline-flex w-10 h-10 transition-all duration-300 transform group-hover:scale-125 ${pinColor}`} />
                        </button>
                    </div>
                );
            })}
        </div>
    );
};