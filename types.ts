import React from 'react';

export enum TaskType {
  PHOTO = 'PHOTO',
  FOOD = 'FOOD',
  EXPLORE = 'EXPLORE',
  INTERACTION = 'INTERACTION',
  KNOWLEDGE = 'KNOWLEDGE',
  DAILY = 'DAILY',
}

export interface Task {
  id: string;
  title: string;
  description: string;
  type: TaskType;
  xp: number;
  score: number;
  areaId: string;
  badgeId?: string;
  validation: {
    landmark?: string;
    correctAnswer?: string;
  };
}

export interface Area {
  id: string;
  name: string;
  description: string;
  coords?: { x: number; y: number };
  tasks: Task[];
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: React.FC<{className?: string}>;
}

export interface Journey {
  id: string;
  title: string;
  destination: string;
  areas: Area[];
  badges: Badge[];
}

export enum TaskStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}