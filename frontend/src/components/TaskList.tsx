import React from 'react';

const TaskList = ({ tasks, onDelete, onUpdateStatus }: any) => {
    if (tasks.length === 0) {
        return <p style={{ color: 'var(--text-muted)' }}>No tasks found.</p>;
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed': return 'var(--success)';
            case 'in-progress': return '#f59e0b';
            case 'pending': return 'var(--danger)';
            default: return 'var(--text-muted)';
        }
    };

    return (
        <div>
            {tasks.map((task: any) => (
                <div key={task._id} className="task-card">
                    <div style={{ flex: 1 }}>
                        <h4 style={{ marginBottom: '0.25rem' }}>{task.title}</h4>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                            {task.description}
                        </p>
                        <span
                            style={{
                                display: 'inline-block',
                                padding: '0.25rem 0.5rem',
                                borderRadius: '4px',
                                fontSize: '0.8rem',
                                fontWeight: 600,
                                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                color: getStatusColor(task.status),
                                cursor: 'pointer'
                            }}
                            onClick={() => onUpdateStatus(task._id, task.status)}
                        >
                            {task.status.toUpperCase()}
                        </span>
                    </div>
                    <button
                        className="button danger"
                        style={{ padding: '0.5rem', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        onClick={() => onDelete(task._id)}
                    >
                        ×
                    </button>
                </div>
            ))}
        </div>
    );
};

export default TaskList;
