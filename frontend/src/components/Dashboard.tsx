import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import TaskList from './TaskList';
import TaskForm from './TaskForm';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

interface Task {
    _id: string;
    title: string;
    description: string;
    status: 'pending' | 'in-progress' | 'completed';
}

interface User {
    name: string;
    role: string;
}

const Dashboard = () => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const navigate = useNavigate();

    const user: User = JSON.parse(localStorage.getItem('user') || '{}');
    const token = localStorage.getItem('token');

    const config = {
        headers: { Authorization: `Bearer ${token}` },
    };

    const handleLogout = useCallback(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    }, [navigate]);

    const fetchTasks = useCallback(async () => {
        try {
            const res = await axios.get(`${API}/tasks`, config);
            setTasks(res.data.data);
        } catch (err: unknown) {
            if (axios.isAxiosError(err) && err.response?.status === 401) {
                handleLogout();
            }
            setError('Failed to load tasks');
        }
    }, [token]);

    useEffect(() => {
        if (!token) {
            navigate('/login');
        } else {
            fetchTasks();
        }
    }, []);

    const addTask = async (task: { title: string; description: string; status: string }) => {
        try {
            await axios.post(`${API}/tasks`, task, config);
            setSuccess('Task added successfully');
            setError('');
            fetchTasks();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) {
                setError(err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Failed to add task');
            } else {
                setError('Failed to add task');
            }
            setSuccess('');
        }
    };

    const deleteTask = async (id: string) => {
        try {
            await axios.delete(`${API}/tasks/${id}`, config);
            setSuccess('Task deleted');
            setError('');
            fetchTasks();
            setTimeout(() => setSuccess(''), 3000);
        } catch {
            setError('Failed to delete task');
        }
    };

    const updateTaskStatus = async (id: string, currentStatus: string) => {
        const statuses = ['pending', 'in-progress', 'completed'];
        const currentIndex = statuses.indexOf(currentStatus);
        const nextStatus = statuses[(currentIndex + 1) % statuses.length];

        try {
            await axios.put(`${API}/tasks/${id}`, { status: nextStatus }, config);
            fetchTasks();
        } catch {
            setError('Failed to update task');
        }
    };

    const startEdit = (task: Task) => {
        setEditingTask(task);
    };

    const updateTask = async (task: { title: string; description: string; status: string }) => {
        if (!editingTask) return;
        try {
            await axios.put(`${API}/tasks/${editingTask._id}`, task, config);
            setSuccess('Task updated successfully');
            setError('');
            setEditingTask(null);
            fetchTasks();
            setTimeout(() => setSuccess(''), 3000);
        } catch {
            setError('Failed to update task');
        }
    };

    const cancelEdit = () => setEditingTask(null);

    return (
        <div className="container">
            <div className="header">
                <div>
                    <h1 style={{ marginBottom: '0.5rem' }}>Dashboard</h1>
                    <p style={{ color: 'var(--text-muted)' }}>
                        Welcome back, <strong>{user.name}</strong>
                        <span style={{
                            marginLeft: '0.5rem',
                            padding: '0.15rem 0.5rem',
                            borderRadius: '4px',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            backgroundColor: user.role === 'admin' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255,255,255,0.1)',
                            color: user.role === 'admin' ? 'var(--primary-color)' : 'var(--text-muted)',
                        }}>
                            {user.role?.toUpperCase()}
                        </span>
                    </p>
                </div>
                <button id="logout-btn" className="button danger" onClick={handleLogout}>
                    Logout
                </button>
            </div>

            {error && <div className="error-text">{error}</div>}
            {success && <div className="success-text">{success}</div>}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
                <div>
                    <div className="glass-panel">
                        <h3>{editingTask ? 'Edit Task' : 'Add New Task'}</h3>
                        <TaskForm
                            onAdd={editingTask ? updateTask : addTask}
                            editingTask={editingTask}
                            onCancel={cancelEdit}
                        />
                    </div>
                </div>
                <div>
                    <div className="glass-panel">
                        <h3 style={{ marginBottom: '1.5rem' }}>Your Tasks</h3>
                        <TaskList
                            tasks={tasks}
                            onDelete={deleteTask}
                            onUpdateStatus={updateTaskStatus}
                            onEdit={startEdit}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
