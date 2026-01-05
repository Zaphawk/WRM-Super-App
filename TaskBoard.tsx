import React, { useState, useEffect } from 'react';
import { User, Task, TaskStatus, TaskPriority, Subtask } from '../types';
import { getTasksForUser, updateTaskStatus, createTask, updateTask, deleteTask, getManageableUsers, getAllUsers } from '../services/mockDb';
import { CheckCircle2, Circle, Clock, Tag, Plus, X, Calendar, User as UserIcon, AlertCircle, Pencil, Trash2, CheckSquare, GripVertical, Check } from 'lucide-react';

interface TaskBoardProps {
  currentUser: User;
}

const TaskBoard: React.FC<TaskBoardProps> = ({ currentUser }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [view, setView] = useState<'PERSONAL' | 'TEAM'>('PERSONAL');
  const [filter, setFilter] = useState<TaskStatus | 'ALL'>('ALL');
  
  // Create/Edit Task Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null); // Track if editing
  
  const [assignableUsers, setAssignableUsers] = useState<User[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  
  // Form State
  const [newTask, setNewTask] = useState({
    title: '',
    priority: TaskPriority.MEDIUM,
    dueDate: '',
    assignedToId: '',
    tags: ''
  });
  
  // Subtasks State in Modal
  const [tempSubtasks, setTempSubtasks] = useState<Subtask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  useEffect(() => {
    loadTasks();
    // Load users that the current user can assign tasks to
    setAssignableUsers(getManageableUsers(currentUser));
    setAllUsers(getAllUsers());
  }, [currentUser]);

  const loadTasks = () => {
    const userTasks = getTasksForUser(currentUser);
    setTasks(userTasks);
  };

  const handleStatusToggle = (taskId: string, currentStatus: TaskStatus, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newStatus = currentStatus === TaskStatus.DONE ? TaskStatus.IN_PROGRESS : TaskStatus.DONE;
    updateTaskStatus(taskId, newStatus);
    
    // Optimistic Update
    setTasks(prev => prev.map(t => 
      t.id === taskId ? { ...t, status: newStatus } : t
    ));
  };

  const openCreateModal = () => {
    setEditingId(null);
    setNewTask({
        title: '',
        priority: TaskPriority.MEDIUM,
        dueDate: '',
        assignedToId: currentUser.id,
        tags: ''
    });
    setTempSubtasks([]);
    setNewSubtaskTitle('');
    setIsModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingId(task.id);
    setNewTask({
        title: task.title,
        priority: task.priority,
        dueDate: task.dueDate,
        assignedToId: task.assignedToId,
        tags: task.tags.join(', ')
    });
    setTempSubtasks(JSON.parse(JSON.stringify(task.subtasks || []))); // Deep copy to avoid mutating state directly
    setNewSubtaskTitle('');
    setIsModalOpen(true);
  };

  const handleDeleteTask = (taskId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if(window.confirm('Are you sure you want to delete this task?')) {
        deleteTask(taskId);
        loadTasks();
        if (isModalOpen && editingId === taskId) setIsModalOpen(false);
    }
  };

  // Subtask Handlers
  const addSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    
    const newSub: Subtask = {
        id: `st${Date.now()}`,
        title: newSubtaskTitle,
        isCompleted: false
    };
    
    setTempSubtasks([...tempSubtasks, newSub]);
    setNewSubtaskTitle('');
  };

  const toggleSubtask = (subId: string) => {
      setTempSubtasks(prev => prev.map(s => 
          s.id === subId ? { ...s, isCompleted: !s.isCompleted } : s
      ));
  };

  const removeSubtask = (subId: string) => {
      setTempSubtasks(prev => prev.filter(s => s.id !== subId));
  };

  const handleSaveTask = () => {
    if (!newTask.title || !newTask.dueDate || !newTask.assignedToId) return;

    const isPersonal = newTask.assignedToId === currentUser.id;
    const tagsArray = newTask.tags ? newTask.tags.split(',').map(t => t.trim()) : ['General'];

    if (editingId) {
        // Update existing task
        const existingTask = tasks.find(t => t.id === editingId);
        if (existingTask) {
            const updatedTask: Task = {
                ...existingTask,
                title: newTask.title,
                priority: newTask.priority,
                dueDate: newTask.dueDate,
                assignedToId: newTask.assignedToId,
                isPersonal: isPersonal,
                tags: tagsArray,
                subtasks: tempSubtasks
            };
            updateTask(updatedTask);
        }
    } else {
        // Create new task
        const task: Task = {
            id: `t${Date.now()}`,
            title: newTask.title,
            status: TaskStatus.PENDING,
            priority: newTask.priority,
            dueDate: newTask.dueDate,
            assignedToId: newTask.assignedToId,
            createdById: currentUser.id,
            teamId: currentUser.teamId,
            isPersonal: isPersonal,
            tags: tagsArray,
            subtasks: tempSubtasks
        };
        createTask(task);
    }

    loadTasks();
    setIsModalOpen(false);
  };

  const filteredTasks = tasks.filter(t => {
    const typeMatch = view === 'PERSONAL' ? t.isPersonal : !t.isPersonal;
    const statusMatch = filter === 'ALL' ? true : t.status === filter;
    return typeMatch && statusMatch;
  });

  const getPriorityColor = (p: TaskPriority) => {
    switch(p) {
        case TaskPriority.URGENT: return 'bg-red-100 text-red-700';
        case TaskPriority.HIGH: return 'bg-orange-100 text-orange-700';
        case TaskPriority.MEDIUM: return 'bg-yellow-100 text-yellow-700';
        default: return 'bg-slate-100 text-slate-600';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-full flex flex-col relative">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white z-10 rounded-t-xl">
        <div className="flex space-x-4">
          <button 
            onClick={() => setView('PERSONAL')}
            className={`text-sm font-bold pb-1 border-b-2 transition-colors ${view === 'PERSONAL' ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            My Checklist
          </button>
          <button 
            onClick={() => setView('TEAM')}
            className={`text-sm font-bold pb-1 border-b-2 transition-colors ${view === 'TEAM' ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            Team Assignments
          </button>
        </div>
        
        <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value as any)}
            className="text-xs font-medium border border-slate-200 rounded-md p-1.5 bg-slate-50 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 text-slate-600"
        >
            <option value="ALL">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="DONE">Done</option>
        </select>
      </div>

      {/* Add Task Button */}
      <div className="px-4 pt-4">
        <button 
            onClick={openCreateModal}
            className="w-full py-2.5 border-2 border-dashed border-slate-200 rounded-lg text-slate-500 text-sm font-medium hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-all flex items-center justify-center gap-2 group"
        >
            <div className="bg-slate-100 text-slate-400 rounded-full p-0.5 group-hover:bg-blue-100 group-hover:text-blue-500 transition-colors">
                <Plus size={14} /> 
            </div>
            <span>Add New Task</span>
        </button>
      </div>

      {/* Task List */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {filteredTasks.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
                <p>No tasks found in this view.</p>
            </div>
        ) : (
            filteredTasks.map(task => {
            const assignee = allUsers.find(u => u.id === task.assignedToId);
            const completedSubtasks = task.subtasks?.filter(s => s.isCompleted).length || 0;
            const totalSubtasks = task.subtasks?.length || 0;

            return (
            <div 
                key={task.id} 
                onClick={() => openEditModal(task)}
                className="relative flex items-start gap-3 p-4 bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group"
            >
                <button 
                    onClick={(e) => handleStatusToggle(task.id, task.status, e)}
                    className={`mt-0.5 transition-colors ${task.status === TaskStatus.DONE ? 'text-green-500' : 'text-slate-300 hover:text-blue-500'}`}
                >
                    {task.status === TaskStatus.DONE ? <CheckCircle2 size={22} className="fill-green-50" /> : <Circle size={22} />}
                </button>
                
                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                        <h4 className={`text-sm font-bold truncate ${task.status === TaskStatus.DONE ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                        {task.title}
                        </h4>
                        <span className={`flex-shrink-0 text-[10px] px-2 py-0.5 rounded-full uppercase font-bold tracking-wider ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                        </span>
                    </div>
                    
                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                        {/* Subtasks Indicator */}
                        {totalSubtasks > 0 && (
                             <div className={`flex items-center text-xs font-medium ${completedSubtasks === totalSubtasks ? 'text-green-600 bg-green-50' : 'text-slate-500 bg-slate-100'} px-1.5 py-0.5 rounded`}>
                                <CheckSquare size={12} className="mr-1" />
                                {completedSubtasks}/{totalSubtasks}
                             </div>
                        )}

                        <div className="flex items-center text-xs text-slate-400 font-medium">
                            <Clock size={12} className="mr-1" />
                            {task.dueDate}
                        </div>
                        
                        {/* Assignee Badge */}
                        <div className="flex items-center gap-1.5 pl-1 pr-2 py-0.5 bg-slate-50 border border-slate-100 rounded-full" title={`Assigned to ${assignee?.name || 'Unknown'}`}>
                            {assignee?.avatarUrl ? (
                                <img src={assignee.avatarUrl} alt={assignee.name} className="w-4 h-4 rounded-full" />
                            ) : (
                                <div className="w-4 h-4 rounded-full bg-slate-300 flex items-center justify-center text-[8px] text-white font-bold">
                                    {assignee?.name?.charAt(0) || '?'}
                                </div>
                            )}
                            <span className="text-[10px] font-bold text-slate-600">
                                {assignee?.id === currentUser.id ? 'Me' : assignee?.name.split(' ')[0] || 'Unassigned'}
                            </span>
                        </div>

                        {task.tags.map(tag => (
                            <span key={tag} className="flex items-center text-[10px] bg-white border border-slate-200 text-slate-500 px-1.5 py-0.5 rounded">
                                <Tag size={10} className="mr-1" />
                                {tag}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
            )})
        )}
      </div>

      {/* Unified Create/Edit Task Modal */}
      {isModalOpen && (
        <div 
            className="absolute inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 rounded-xl backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
        >
            <div 
                className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90%]"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Modal Header */}
                <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-white sticky top-0 z-10">
                    <div>
                        <h3 className="text-lg font-bold text-slate-800">{editingId ? 'Edit Task Details' : 'New Task'}</h3>
                        <p className="text-xs text-slate-400 font-medium">Fill in the details below</p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                        {editingId && (
                            <button 
                                onClick={(e) => handleDeleteTask(editingId, e)}
                                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                                title="Delete Task"
                            >
                                <Trash2 size={18} />
                            </button>
                        )}
                        <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                            <X size={20} />
                        </button>
                    </div>
                </div>
                
                <div className="p-6 space-y-6 overflow-y-auto">
                    {/* Main Input */}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Task Description</label>
                        <input 
                            type="text" 
                            value={newTask.title}
                            onChange={e => setNewTask({...newTask, title: e.target.value})}
                            placeholder="What needs to be done?"
                            className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-transparent outline-none transition-all placeholder:text-slate-400"
                            autoFocus
                        />
                    </div>

                    {/* Metadata Grid */}
                    <div className="grid grid-cols-2 gap-5">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Assign To</label>
                            <div className="relative">
                                <select
                                    value={newTask.assignedToId}
                                    onChange={e => setNewTask({...newTask, assignedToId: e.target.value})}
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 appearance-none focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all"
                                >
                                    {assignableUsers.map(u => (
                                        <option key={u.id} value={u.id}>
                                            {u.id === currentUser.id ? 'Me' : u.name}
                                        </option>
                                    ))}
                                </select>
                                <UserIcon className="absolute right-3 top-3 text-slate-400 pointer-events-none" size={16} />
                            </div>
                        </div>
                        
                        <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Priority</label>
                             <div className="relative">
                                <select 
                                    value={newTask.priority}
                                    onChange={e => setNewTask({...newTask, priority: e.target.value as TaskPriority})}
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 appearance-none focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all"
                                >
                                    <option value={TaskPriority.LOW}>Low Priority</option>
                                    <option value={TaskPriority.MEDIUM}>Medium Priority</option>
                                    <option value={TaskPriority.HIGH}>High Priority</option>
                                    <option value={TaskPriority.URGENT}>Urgent</option>
                                </select>
                                <AlertCircle className="absolute right-3 top-3 text-slate-400 pointer-events-none" size={16} />
                             </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-5">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Due Date</label>
                            <input 
                                type="date" 
                                value={newTask.dueDate}
                                onChange={e => setNewTask({...newTask, dueDate: e.target.value})}
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Tags</label>
                            <input 
                                type="text"
                                value={newTask.tags}
                                onChange={e => setNewTask({...newTask, tags: e.target.value})}
                                placeholder="e.g. Design, HR"
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all placeholder:text-slate-400"
                            />
                        </div>
                    </div>

                    {/* Subtasks Section */}
                    <div className="pt-2 border-t border-slate-100">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">Subtasks / Checklist</label>
                        
                        <div className="space-y-2 mb-3">
                            {tempSubtasks.map(sub => (
                                <div key={sub.id} className="flex items-center gap-2 group">
                                    <button 
                                        onClick={() => toggleSubtask(sub.id)}
                                        className={`p-0.5 rounded ${sub.isCompleted ? 'text-blue-500' : 'text-slate-300 hover:text-slate-500'}`}
                                    >
                                        {sub.isCompleted ? <CheckSquare size={18} /> : <div className="w-[18px] h-[18px] border-2 border-current rounded" />}
                                    </button>
                                    <span className={`flex-1 text-sm ${sub.isCompleted ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                                        {sub.title}
                                    </span>
                                    <button 
                                        onClick={() => removeSubtask(sub.id)}
                                        className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-opacity"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>

                        <form onSubmit={addSubtask} className="flex gap-2">
                            <input 
                                type="text"
                                value={newSubtaskTitle}
                                onChange={e => setNewSubtaskTitle(e.target.value)}
                                placeholder="Add a step..."
                                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none"
                            />
                            <button 
                                type="submit"
                                disabled={!newSubtaskTitle.trim()}
                                className="px-3 py-2 bg-slate-100 text-slate-600 font-bold rounded-lg hover:bg-slate-200 disabled:opacity-50 text-xs"
                            >
                                Add
                            </button>
                        </form>
                    </div>

                </div>

                <div className="flex gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50 sticky bottom-0">
                        <button 
                        onClick={() => setIsModalOpen(false)}
                        className="flex-1 py-3 border border-slate-200 bg-white text-slate-600 font-bold rounded-lg hover:bg-slate-50 transition-colors shadow-sm"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleSaveTask}
                        disabled={!newTask.title || !newTask.dueDate}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-md shadow-blue-500/20"
                    >
                        {editingId ? (
                            <>Save Changes</>
                        ) : (
                            <><Plus size={18} /> Create Task</>
                        )}
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default TaskBoard;