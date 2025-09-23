import React from 'react';
import { Area, Task, TaskStatus } from '../types';
import { TaskItem } from './TaskItem';
import { MapPinIcon, CompassIcon } from './icons/Icons';

interface TaskListProps {
  selectedArea: Area | null;
  completedTasks: Set<string>;
  onCompleteTask: (task: Task, data: any) => void;
  taskStatuses: Record<string, TaskStatus>;
}

export const TaskList: React.FC<TaskListProps> = ({ selectedArea, completedTasks, onCompleteTask, taskStatuses }) => {
  if (!selectedArea) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-slate-100/50 rounded-2xl">
        <CompassIcon className="w-24 h-24 text-slate-400 mb-4" />
        <h3 className="text-xl font-bold text-slate-700">Begin Your Exploration</h3>
        <p className="text-slate-500 mt-2 max-w-xs">Select a highlighted district on the map to discover its hidden challenges and secrets.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6 px-1">
        <div className="flex items-center gap-3">
          <MapPinIcon className="w-8 h-8 text-orange-500"/>
          <h2 className="text-3xl font-bold text-slate-800">{selectedArea.name}</h2>
        </div>
        <p className="text-slate-600 mt-2">{selectedArea.description}</p>
      </div>
      <div className="flex-grow overflow-y-auto -mr-3 pr-3 space-y-3">
        {selectedArea.tasks.map(task => (
          <TaskItem
            key={task.id}
            task={task}
            isCompleted={completedTasks.has(task.id)}
            onComplete={onCompleteTask}
            status={taskStatuses[task.id] || TaskStatus.IDLE}
          />
        ))}
      </div>
    </div>
  );
};