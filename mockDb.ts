import { User, UserRole, Task, TaskStatus, TaskPriority, Booking } from '../types';

// --- MOCK DATA SEEDING ---

const MOCK_USERS: User[] = [
  {
    id: 'u1',
    name: 'Sarah Chief',
    email: 'sarah@wrm.com',
    role: UserRole.CEO,
    avatarUrl: 'https://picsum.photos/id/64/200/200',
    teamId: 't1',
    manages: ['u2', 'u3'],
  },
  {
    id: 'u2',
    name: 'Mike Manager',
    email: 'mike@wrm.com',
    role: UserRole.ACCOUNT_MANAGER,
    avatarUrl: 'https://picsum.photos/id/91/200/200',
    teamId: 't1',
    reportsTo: 'u1',
    manages: ['u4', 'u5'],
  },
  {
    id: 'u3',
    name: 'Alex Designer',
    email: 'alex@wrm.com',
    role: UserRole.ACCOUNT_MANAGER,
    avatarUrl: 'https://picsum.photos/id/65/200/200',
    teamId: 't1',
    reportsTo: 'u1',
    manages: [],
  },
  {
    id: 'u4',
    name: 'Jessica Intern',
    email: 'jess@wrm.com',
    role: UserRole.INTERN,
    avatarUrl: 'https://picsum.photos/id/129/200/200',
    teamId: 't1',
    reportsTo: 'u2',
    manages: [],
  },
  {
    id: 'u5',
    name: 'Ryan Copywriter',
    email: 'ryan@wrm.com',
    role: UserRole.INTERN,
    avatarUrl: 'https://picsum.photos/id/100/200/200',
    teamId: 't1',
    reportsTo: 'u2',
    manages: [],
  }
];

const INITIAL_TASKS: Task[] = [
  {
    id: 't1',
    title: 'Review Q3 Financials',
    status: TaskStatus.IN_PROGRESS,
    priority: TaskPriority.HIGH,
    dueDate: '2023-11-01',
    assignedToId: 'u1',
    createdById: 'u1',
    teamId: 't1',
    isPersonal: true,
    tags: ['Finance'],
    subtasks: [
      { id: 'st1', title: 'Collect expense reports', isCompleted: true },
      { id: 'st2', title: 'Review P&L statement', isCompleted: false },
    ]
  },
  {
    id: 't2',
    title: 'Finalize Client Pitch Deck',
    status: TaskStatus.PENDING,
    priority: TaskPriority.URGENT,
    dueDate: '2023-10-28',
    assignedToId: 'u4', // Intern
    createdById: 'u2', // Manager
    teamId: 't1',
    isPersonal: false,
    tags: ['Client A', 'Design'],
    subtasks: []
  },
  {
    id: 't3',
    title: 'Approve Vacation Requests',
    status: TaskStatus.DONE,
    priority: TaskPriority.MEDIUM,
    dueDate: '2023-10-25',
    assignedToId: 'u2',
    createdById: 'u1',
    teamId: 't1',
    isPersonal: false,
    tags: ['HR'],
    subtasks: [
        { id: 'st3', title: 'Check calendar overlap', isCompleted: true },
        { id: 'st4', title: 'Email confirmation', isCompleted: true },
    ]
  },
  {
    id: 't4',
    title: 'Research Competitor Trends',
    status: TaskStatus.IN_PROGRESS,
    priority: TaskPriority.LOW,
    dueDate: '2023-11-05',
    assignedToId: 'u4',
    createdById: 'u4',
    teamId: 't1',
    isPersonal: true,
    tags: ['Learning'],
    subtasks: []
  }
];

// --- SERVICE METHODS ---

/**
 * Authenticate User
 * Logic: Checks if user exists (by Name, First Name, or Email) and if password matches their Full Name.
 */
export const authenticate = (identifier: string, password: string): User | null => {
    const normalizedInput = identifier.trim().toLowerCase();
    const normalizedPass = password.trim().toLowerCase();

    // 1. Find User by Email, Full Name, or First Name
    const user = MOCK_USERS.find(u => 
        u.email.toLowerCase() === normalizedInput || 
        u.name.toLowerCase() === normalizedInput ||
        u.name.toLowerCase().startsWith(normalizedInput) // Allow "Sarah" to match "Sarah Chief"
    );
    
    if (!user) return null;

    // 2. Check Password
    // Password must be the User's Full Name (case-insensitive)
    // OR we allow the "Name" property itself as valid if they typed it exactly.
    if (normalizedPass === user.name.toLowerCase()) {
        return user;
    }
    
    return null;
};

/**
 * Simulates sending a password reset email.
 */
export const sendPasswordResetEmail = async (email: string): Promise<{ success: boolean; message: string }> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    const user = MOCK_USERS.find(u => u.email.toLowerCase() === email.trim().toLowerCase());

    if (user) {
        console.log(`[EMAIL SERVICE] Sending password reset link to ${user.email} for user ${user.name}`);
        return { success: true, message: `Reset link sent to ${email}. Check your inbox!` };
    } else {
        return { success: false, message: "Email address not found in the system." };
    }
};

export const getAllUsers = () => MOCK_USERS;

/**
 * Returns a list of users that the current user can assign tasks to.
 */
export const getManageableUsers = (currentUser: User): User[] => {
    // CEO can assign to anyone
    if (currentUser.role === UserRole.CEO) {
        return MOCK_USERS;
    }
    
    // AM can assign to themselves and their direct reports
    if (currentUser.role === UserRole.ACCOUNT_MANAGER) {
        return MOCK_USERS.filter(u => 
            u.id === currentUser.id || 
            currentUser.manages.includes(u.id)
        );
    }
    
    // Interns can only assign to themselves
    return [currentUser];
};

/**
 * RBAC Logic for Tasks:
 * - INTERN: Sees own tasks (personal + assigned).
 * - AM: Sees own tasks + tasks of people they manage directly.
 * - CEO: Sees everything in the team.
 */
export const getTasksForUser = (user: User): Task[] => {
  const allTasks = [...INITIAL_TASKS];
  
  if (user.role === UserRole.CEO) {
    return allTasks; // God mode
  }
  
  if (user.role === UserRole.ACCOUNT_MANAGER) {
    // See own tasks OR tasks assigned to reports
    return allTasks.filter(t => 
      t.assignedToId === user.id || user.manages.includes(t.assignedToId)
    );
  }
  
  // Intern / Default
  return allTasks.filter(t => t.assignedToId === user.id);
};

export const updateTaskStatus = (taskId: string, status: TaskStatus): void => {
  const task = INITIAL_TASKS.find(t => t.id === taskId);
  if (task) {
    task.status = status;
    console.log(`Updated task ${taskId} to ${status}`);
  }
};

export const createTask = (task: Task): void => {
    INITIAL_TASKS.push(task);
};

export const updateTask = (updatedTask: Task): void => {
    const index = INITIAL_TASKS.findIndex(t => t.id === updatedTask.id);
    if (index !== -1) {
        INITIAL_TASKS[index] = updatedTask;
    }
};

export const deleteTask = (taskId: string): void => {
    const index = INITIAL_TASKS.findIndex(t => t.id === taskId);
    if (index !== -1) {
        INITIAL_TASKS.splice(index, 1);
    }
};

export const getQuoteOfTheDay = (): string => {
  const quotes = [
    "Creativity is intelligence having fun.",
    "Data beats opinion.",
    "Make it simple, but significant.",
    "Marketing is no longer about the stuff that you make, but about the stories you tell.",
    "Good design is good business."
  ];
  return quotes[Math.floor(Math.random() * quotes.length)];
};