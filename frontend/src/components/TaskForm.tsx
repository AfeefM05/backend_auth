import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';

interface TaskFormProps {
    onAdd: (task: { title: string; description: string; status: string }) => void;
    editingTask?: { title: string; description: string; status: string } | null;
    onCancel?: () => void;
}

const TaskForm = ({ onAdd, editingTask, onCancel }: TaskFormProps) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    useEffect(() => {
        if (editingTask) {
            setTitle(editingTask.title);
            setDescription(editingTask.description);
        } else {
            setTitle('');
            setDescription('');
        }
    }, [editingTask]);

    const onSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!title) return;
        onAdd({ title, description, status: editingTask?.status || 'pending' });
        if (!editingTask) {
            setTitle('');
            setDescription('');
        }
    };

    return (
        <form onSubmit={onSubmit}>
            <div>
                <input
                    id="task-title"
                    type="text"
                    className="input"
                    placeholder="Task Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />
            </div>
            <div>
                <textarea
                    id="task-description"
                    className="input"
                    placeholder="Task Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    style={{ height: '100px', resize: 'vertical' }}
                />
            </div>
            <button id="task-submit-btn" type="submit" className="button" style={{ width: '100%' }}>
                {editingTask ? 'Update Task' : 'Save Task'}
            </button>
            {editingTask && onCancel && (
                <button
                    type="button"
                    className="button"
                    style={{ width: '100%', marginTop: '0.5rem', background: 'transparent', border: '1px solid var(--glass-border)' }}
                    onClick={onCancel}
                >
                    Cancel
                </button>
            )}
        </form>
    );
};

export default TaskForm;
