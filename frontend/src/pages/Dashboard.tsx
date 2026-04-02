import { useState, useEffect } from 'react';
import { apiClient } from '../api/apiClient';

interface Task {
    id: number;
    title: string;
    description: string;
    dueDate: string;
    priority: 'low' | 'medium' | 'high';
    status: 'todo' | 'in-progress' | 'done';
}

interface DashboardProps {
    onLogout: () => void;
    userEmail: string;
}

export default function Dashboard({ onLogout, userEmail }: DashboardProps) {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
    const [adding, setAdding] = useState(false);

    const [showTutorial, setShowTutorial] = useState(false);

    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const [taskToDelete, setTaskToDelete] = useState<number | null>(null);

    useEffect(() => {
        fetchTasks();
        const hasSeenTutorial = localStorage.getItem('hasSeenTutorial');
        if (!hasSeenTutorial) {
            setShowTutorial(true);
        }
    }, []);

    const dismissTutorial = () => {
        setShowTutorial(false);
        localStorage.setItem('hasSeenTutorial', 'true');
    };

    const showToast = (msg: string) => {
        setToastMessage(msg);
        setTimeout(() => {
            setToastMessage(null);
        }, 3000);
    };

    const fetchTasks = async () => {
        try {
            const data = await apiClient('/tasks');
            setTasks(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title) return;
        setAdding(true);
        try {
            const newTask = await apiClient('/tasks', {
                method: 'POST',
                body: JSON.stringify({ title, description, dueDate, priority, status: 'todo' }),
            });
            setTasks(prev => [newTask, ...prev]);
            setTitle('');
            setDescription('');
            setDueDate('');
            setPriority('medium');
            setIsModalOpen(false);
            showToast('Task added successfully!');
        } catch (err: any) {
            showToast(err.message || 'Failed to add task');
        } finally {
            setAdding(false);
        }
    };

    const handleStatusChange = async (taskId: number, newStatus: string) => {
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus as any } : t));
        try {
            await apiClient(`/tasks/${taskId}`, {
                method: 'PUT',
                body: JSON.stringify({ status: newStatus }),
            });
            showToast(`Task status updated to ${newStatus}`);
        } catch (err: any) {
            showToast(err.message || 'Failed to update status');
            fetchTasks();
        }
    };

    const confirmDelete = async () => {
        if (taskToDelete === null) return;
        const id = taskToDelete;

        setTasks(prev => prev.filter(t => t.id !== id));
        setTaskToDelete(null);

        try {
            await apiClient(`/tasks/${id}`, { method: 'DELETE' });
            showToast('Task deleted');
        } catch (err: any) {
            showToast(err.message || 'Failed to delete task');
            fetchTasks();
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 p-4 md:p-8">

            {toastMessage && (
                <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-[60] bg-gray-900 text-white px-6 py-3 rounded-lg shadow-xl font-medium text-sm transition-all duration-300 animate-fade-in-down">
                    {toastMessage}
                </div>
            )}

            {showTutorial && <div className="fixed inset-0 z-40 bg-gray-900/30 transition-opacity pointer-events-auto" onClick={dismissTutorial} />}

            <div className="max-w-5xl mx-auto space-y-6 relative">

                <div className={`flex flex-col sm:flex-row sm:items-center justify-between bg-white p-6 rounded-lg shadow-sm border border-gray-100 relative gap-4 ${showTutorial ? 'z-[55]' : 'z-10'}`}>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Task Dashboard</h1>
                        <p className="text-sm text-gray-500 mt-1">Welcome back, <span className="font-semibold text-gray-700">{userEmail}</span>!</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className={`relative ${showTutorial ? 'z-50' : 'z-10'}`}>
                            <button
                                onClick={() => {
                                    if (showTutorial) dismissTutorial();
                                    setIsModalOpen(true);
                                }}
                                className={`px-4 py-2 bg-blue-600 font-medium rounded-md text-white text-sm transition ${showTutorial
                                    ? 'ring-4 ring-blue-400 ring-offset-2 animate-pulse shadow-lg'
                                    : 'hover:bg-blue-700'
                                    }`}
                            >
                                + Add Task
                            </button>

                            {showTutorial && (
                                <div className="absolute top-full right-0 mt-4 w-64 bg-white p-4 rounded-lg shadow-2xl border border-gray-200 animate-gentle-bounce">
                                    <div className="absolute -top-2 right-6 w-4 h-4 bg-white rotate-45 border-l border-t border-gray-200"></div>
                                    <h3 className="font-bold text-blue-600 mb-1">Step 1: Start Tracking</h3>
                                    <p className="text-sm text-gray-600 mb-3">Click here to create your very first task and organize your work.</p>
                                    <button onClick={dismissTutorial} className="w-full px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold rounded transition">
                                        Got it, thanks!
                                    </button>
                                </div>
                            )}
                        </div>

                        <button onClick={onLogout} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md text-sm font-medium transition">
                            Log Out
                        </button>
                    </div>
                </div>

                <div className="relative z-10">
                    <h2 className="text-lg font-semibold mb-4 px-1">Your Tasks</h2>
                    {loading ? (
                        <p className="text-gray-500">Loading tasks...</p>
                    ) : tasks.length === 0 ? (
                        <p className="text-gray-500 bg-white p-6 rounded-lg text-center shadow-sm border border-gray-100">No tasks found. Create one above!</p>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {tasks.map(task => (
                                <div key={task.id} className="bg-white px-5 pt-5 pb-4 rounded-lg shadow-sm border border-gray-200 flex flex-col hover:border-gray-300 transition relative overflow-hidden group">

                                    <div className={`absolute top-0 right-0 w-2 h-full ${task.priority === 'high' ? 'bg-red-400' : task.priority === 'medium' ? 'bg-amber-400' : 'bg-emerald-400'}`}></div>

                                    <div className="pr-3 flex-1">
                                        <h3 className="font-semibold text-lg text-gray-800 leading-snug">{task.title}</h3>
                                        <p className="text-gray-600 text-sm mt-1 mb-3 line-clamp-2">{task.description || 'No description provided.'}</p>

                                        {task.dueDate && (
                                            <p className="text-xs text-gray-500 mb-3 bg-gray-100 inline-block px-2 py-1 rounded">
                                                Due: {new Date(task.dueDate).toLocaleDateString()}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-100 pr-3">
                                        <select
                                            className={`text-sm rounded border px-2 py-1 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 ${task.status === 'done' ? 'text-emerald-700 bg-emerald-50 border-emerald-200' : task.status === 'in-progress' ? 'text-blue-700 bg-blue-50 border-blue-200' : 'text-gray-600 bg-gray-50 border-gray-300'}`}
                                            value={task.status}
                                            onChange={(e) => handleStatusChange(task.id, e.target.value)}
                                        >
                                            <option value="todo">To Do</option>
                                            <option value="in-progress">In Progress</option>
                                            <option value="done">Done</option>
                                        </select>

                                        <button onClick={() => setTaskToDelete(task.id)} className="text-red-500 hover:text-red-700 text-sm font-medium transition cursor-pointer opacity-0 group-hover:opacity-100">
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm transition-opacity">
                    <div className="bg-white p-6 md:p-8 rounded-xl shadow-2xl border border-gray-100 w-full max-w-lg transform transition-all relative">
                        <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-5 text-gray-400 hover:text-gray-600 text-2xl font-bold p-1 leading-none transition">&times;</button>
                        <h2 className="text-xl font-bold text-gray-800 mb-6">Create New Task</h2>
                        <form onSubmit={handleCreateTask} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Task Title <span className="text-red-500">*</span></label>
                                <input type="text" placeholder="e.g. Design Homepage" required className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none" value={title} onChange={(e) => setTitle(e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                                <select className="w-full border border-gray-300 rounded-md px-3 py-2 bg-white text-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none" value={priority} onChange={(e) => setPriority(e.target.value as any)}>
                                    <option value="low">Low Priority</option>
                                    <option value="medium">Medium Priority</option>
                                    <option value="high">High Priority</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                                <input type="date" className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea rows={3} placeholder="Add any helpful details..." className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none" value={description} onChange={(e) => setDescription(e.target.value)}></textarea>
                            </div>
                            <div className="md:col-span-2 flex justify-end gap-3 mt-2">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-md transition">Cancel</button>
                                <button type="submit" disabled={adding} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md transition disabled:opacity-50 flex items-center justify-center min-w-[120px]">
                                    {adding ? 'Adding...' : 'Add Task'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {taskToDelete !== null && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm transition-opacity">
                    <div className="bg-white p-6 rounded-xl shadow-2xl border border-gray-100 w-full max-w-sm text-center">
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                        </div>
                        <h2 className="text-xl font-bold text-gray-800 mb-2">Delete Task?</h2>
                        <p className="text-gray-500 text-sm mb-6">Are you sure you want to delete this task? This action cannot be undone.</p>
                        <div className="flex justify-center gap-3">
                            <button onClick={() => setTaskToDelete(null)} className="px-5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-md transition w-full">
                                Cancel
                            </button>
                            <button onClick={confirmDelete} className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-md transition w-full">
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
