/**
 * DATABASE SCHEMA & TYPES
 * 
 * This file represents the core data structure supporting the "500 teams" scale.
 * In a real backend, these would be PostgreSQL tables.
 */

// --- ENUMS ---

export enum UserRole {
  CEO = 'CEO',
  ACCOUNT_MANAGER = 'AM', // Senior
  INTERN = 'INTERN', // Junior
}

export enum TaskStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
  BLOCKED = 'BLOCKED'
}

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT'
}

// --- ENTITIES ---

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl: string;
  teamId: string;
  // Hierarchy logic: IDs of users this user manages
  manages: string[]; 
  // Hierarchy logic: ID of the user this user reports to
  reportsTo?: string; 
}

export interface Subtask {
  id: string;
  title: string;
  isCompleted: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string; // ISO Date string
  
  // Ownership
  assignedToId: string; // Who is doing the work
  createdById: string; // Who assigned it
  teamId: string;
  
  // Distinction: Personal To-Do vs Team Task
  isPersonal: boolean; 
  
  // Interaction
  tags: string[];
  subtasks: Subtask[];
}

export interface Booking {
  id: string;
  resource: 'MEETING_ROOM' | 'PARTY_HALL';
  date: string;
  slot: string; // e.g., "10:00 - 11:00"
  bookedById: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}