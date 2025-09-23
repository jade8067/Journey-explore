import React, { useState, useRef } from 'react';
import { Task, TaskType, TaskStatus } from '../types';
import { CameraIcon, CheckCircleIcon, UtensilsIcon, SparklesIcon, PuzzleIcon, MessagesSquareIcon, ChevronDownIcon, UploadCloudIcon, Loader2Icon, AlertTriangleIcon, CalendarIcon } from './icons/Icons';

interface TaskItemProps {
  task: Task;
  isCompleted: boolean;
  onComplete: (task: Task, data: any) => void;
  status: TaskStatus;
}

const getIconForTaskType = (type: TaskType) => {
    const iconClass = "w-6 h-6 text-orange-500";
    switch (type) {
        case TaskType.PHOTO: return <CameraIcon className={iconClass} />;
        case TaskType.FOOD: return <UtensilsIcon className={iconClass} />;
        case TaskType.EXPLORE: return <SparklesIcon className={iconClass} />;
        case TaskType.KNOWLEDGE: return <PuzzleIcon className={iconClass} />;
        case TaskType.INTERACTION: return <MessagesSquareIcon className={iconClass} />;
        case TaskType.DAILY: return <CalendarIcon className={iconClass} />;
        default: return <SparklesIcon className={iconClass} />;
    }
};

const TaskInput: React.FC<{ task: Task; onSubmit: (data: any) => void; status: TaskStatus }> = ({ task, onSubmit, status }) => {
    const [inputValue, setInputValue] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (task.type === TaskType.PHOTO) {
            if (file) onSubmit(file);
        } else {
            if (inputValue) onSubmit(inputValue);
        }
    };
    
    if (task.type === TaskType.PHOTO) {
        return (
            <form onSubmit={handleSubmit} className="mt-4 flex flex-col items-center gap-3">
                <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
                    className="hidden"
                    ref={fileInputRef}
                    disabled={status === 'LOADING'}
                />
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={status === 'LOADING'}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 border-2 border-dashed border-slate-300 rounded-lg text-slate-600 hover:bg-slate-100 hover:border-slate-400 transition-colors disabled:opacity-50"
                >
                    <UploadCloudIcon className="w-5 h-5"/>
                    <span>{file ? file.name : 'Select an image'}</span>
                </button>
                {file && (
                    <button
                        type="submit"
                        disabled={!file || status === 'LOADING'}
                        className="w-full flex items-center justify-center bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-orange-300 disabled:cursor-not-allowed"
                    >
                         {status === 'LOADING' ? <Loader2Icon className="w-5 h-5 animate-spin" /> : 'Validate Photo'}
                    </button>
                )}
            </form>
        );
    }

    const placeholder = task.type === TaskType.KNOWLEDGE ? 'Your answer...' : 'Describe your experience...';
    return (
        <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
            <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={placeholder}
                className="flex-grow bg-white border border-slate-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:outline-none text-slate-800"
                disabled={status === 'LOADING'}
            />
            <button
                type="submit"
                disabled={!inputValue || status === 'LOADING'}
                className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-orange-300 disabled:cursor-not-allowed"
            >
                {status === 'LOADING' ? <Loader2Icon className="w-5 h-5 animate-spin" /> : 'Submit'}
            </button>
        </form>
    );
};


export const TaskItem: React.FC<TaskItemProps> = ({ task, isCompleted, onComplete, status }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const TaskIcon = getIconForTaskType(task.type);

    return (
        <div className={`p-4 rounded-lg transition-all duration-300 shadow-sm ${isCompleted ? 'bg-green-500/10 border-l-4 border-green-500' : 'bg-white border-l-4 border-orange-500'}`}>
            <div className="flex justify-between items-center cursor-pointer" onClick={() => !isCompleted && setIsExpanded(!isExpanded)}>
                <div className="flex items-center gap-4">
                    {TaskIcon}
                    <div className="flex-1">
                        <h4 className={`font-bold ${isCompleted ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{task.title}</h4>
                        <p className="text-xs text-amber-600 font-semibold">{task.xp} XP / {task.score} Score</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    {isCompleted ? (
                        <CheckCircleIcon className="w-7 h-7 text-green-500" />
                    ) : (
                        <ChevronDownIcon className={`w-6 h-6 text-slate-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    )}
                </div>
            </div>

            {isExpanded && !isCompleted && (
                <div className="mt-4 pt-4 border-t border-slate-200">
                    <p className="text-slate-600 mb-4">{task.description}</p>
                    <TaskInput task={task} onSubmit={(data) => onComplete(task, data)} status={status} />
                    {status === 'ERROR' && (
                        <div className="mt-3 flex items-center gap-2 text-sm text-red-600">
                            <AlertTriangleIcon className="w-4 h-4" />
                            <span>Validation failed. Please try again.</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};