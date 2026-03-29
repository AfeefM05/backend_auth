import React, { useState } from 'react';

const TaskForm = ({ onAdd }: { onAdd: (task: any) => void }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title) {
            alert('Please add a task title');
            return;
        }
        onAdd({ title, description, status: 'pending' });
        setTitle('');
        setDescription('');
    };

    return (
        <form onSubmit={onSubmit}>
            <div>
                <input
                    type="text"
                    className="input"
                    placeholder="Task Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />
            </div>
            <div>
                <textarea
                    className="input"
                    placeholder="Task Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    style={{ height: '100px', resize: 'vertical' }}
                />
            </div>
            <button type="submit" className="button" style={{ width: '100%' }}>
                Save Task
            </button>
        </form>
    );
};

export default TaskForm;
