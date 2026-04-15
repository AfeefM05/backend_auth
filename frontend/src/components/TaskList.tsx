interface Task {
    _id: string;
    title: string;
    description: string;
    status: 'pending' | 'in-progress' | 'completed';
}

interface TaskListProps {
    tasks: Task[];
    onDelete: (id: string) => void;
    onUpdateStatus: (id: string, currentStatus: string) => void;
    onEdit: (task: Task) => void;
}

const TaskList = ({ tasks, onDelete, onUpdateStatus, onEdit }: TaskListProps) => {
    if (tasks.length === 0) {
        return <p style={{ color: 'var(--text-muted)' }}>No tasks yet. Create one to get started!</p>;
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
            {tasks.map((task) => (
                <div key={task._id} className="task-card">
                    <div style={{ flex: 1 }}>
                        <h4 style={{ marginBottom: '0.25rem' }}>{task.title}</h4>
                        {task.description && (
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                                {task.description}
                            </p>
                        )}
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
                            title="Click to cycle status"
                            onClick={() => onUpdateStatus(task._id, task.status)}
                        >
                            {task.status.toUpperCase()}
                        </span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <button
                            className="button"
                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                            onClick={() => onEdit(task)}
                        >
                            Edit
                        </button>
                        <button
                            className="button danger"
                            style={{ padding: '0.5rem', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            onClick={() => onDelete(task._id)}
                        >
                            ×
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default TaskList;
