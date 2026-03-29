import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import TaskList from './TaskList';
import TaskForm from './TaskForm';

const Dashboard = () => {
    const [tasks, setTasks] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const token = localStorage.getItem('token');

    const config = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    const fetchTasks = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/v1/tasks', config);
            setTasks(res.data.data);
        } catch (err: any) {
            if (err.response?.status === 401) {
                handleLogout();
            }
            setError('Failed to load tasks');
        }
    };

    useEffect(() => {
        if (!token) {
            navigate('/login');
        } else {
            fetchTasks();
        }
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const addTask = async (task: any) => {
        try {
            await axios.post('http://localhost:5000/api/v1/tasks', task, config);
            setSuccess('Task added successfully');
            setError('');
            fetchTasks();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err.response?.data?.errors?.[0]?.msg || 'Failed to add task');
            setSuccess('');
        }
    };

    const deleteTask = async (id: string) => {
        try {
            await axios.delete(`http://localhost:5000/api/v1/tasks/${id}`, config);
            setSuccess('Task deleted');
            setError('');
            fetchTasks();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError('Failed to delete task');
        }
    };

    const updateTaskStatus = async (id: string, currentStatus: string) => {
        const statuses = ['pending', 'in-progress', 'completed'];
        const currentIndex = statuses.indexOf(currentStatus);
        const nextStatus = statuses[(currentIndex + 1) % statuses.length];

        try {
            await axios.put(`http://localhost:5000/api/v1/tasks/${id}`, { status: nextStatus }, config);
            fetchTasks();
        } catch (err) {
            setError('Failed to update task');
        }
    };

    return (
        <div className="container">
            <div className="header">
                <div>
                    <h1 style={{ marginBottom: '0.5rem' }}>Dashboard</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Welcome back, {user.name} ({user.role})</p>
                </div>
                <button className="button danger" onClick={handleLogout}>
                    Logout
                </button>
            </div>

            {error && <div className="error-text">{error}</div>}
            {success && <div className="success-text">{success}</div>}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
                <div>
                    <div className="glass-panel">
                        <h3>Add New Task</h3>
                        <TaskForm onAdd={addTask} />
                    </div>
                </div>
                <div>
                    <div className="glass-panel">
                        <h3 style={{ marginBottom: '1.5rem' }}>Your Tasks</h3>
                        <TaskList tasks={tasks} onDelete={deleteTask} onUpdateStatus={updateTaskStatus} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
