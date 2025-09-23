import React, { useState, useMemo } from 'react';
import { Journey, Task, TaskStatus } from '../types';
import { AreaMap } from './AreaMap';
import { TaskList } from './TaskList';

interface JourneyScreenProps {
    journey: Journey;
    completedTasks: Set<string>;
    onCompleteTask: (task: Task, data: any) => void;
    taskStatuses: Record<string, TaskStatus>;
}

export const JourneyScreen: React.FC<JourneyScreenProps> = ({ journey, completedTasks, onCompleteTask, taskStatuses }) => {
    const [selectedAreaId, setSelectedAreaId] = useState<string | null>(null);

    const selectedArea = useMemo(() => {
        return journey.areas.find(area => area.id === selectedAreaId) || null;
    }, [selectedAreaId, journey.areas]);

    const completedAreas = useMemo(() => {
        const completed = new Set<string>();
        journey.areas.forEach(area => {
            const allTasksCompleted = area.tasks.every(task => completedTasks.has(task.id));
            if (allTasksCompleted) {
                completed.add(area.id);
            }
        });
        return completed;
    }, [completedTasks, journey.areas]);

    return (
        <div className="flex flex-col md:flex-row gap-8 h-full md:max-h-[calc(100vh-200px)]">
            <div className="md:w-1/2 lg:w-3/5 h-64 md:h-auto">
                <AreaMap 
                    destination={journey.destination}
                    areas={journey.areas}
                    onSelectArea={setSelectedAreaId}
                    selectedAreaId={selectedAreaId}
                    completedAreas={completedAreas}
                />
            </div>
            <div className="md:w-1/2 lg:w-2/5 flex-shrink-0 bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-slate-200">
                <TaskList
                    selectedArea={selectedArea}
                    completedTasks={completedTasks}
                    onCompleteTask={onCompleteTask}
                    taskStatuses={taskStatuses}
                />
            </div>
        </div>
    );
};