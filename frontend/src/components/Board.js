import React, { useEffect, useState } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import TaskCard from './TaskCard';

let socket;

export default function Board({ project }) {
  const [tasks, setTasks] = useState([]);
  const [taskTitle, setTaskTitle] = useState('');

  useEffect(() => {
    socket = io('http://localhost:5000');
    socket.emit('joinProject', project._id);

    const fetchTasks = async () => {
      const res = await axios.get(`http://localhost:5000/api/tasks/${project._id}`);
      setTasks(res.data);
    };
    fetchTasks();

    socket.on('taskCreated', (newTask) => {
      setTasks((prev) => [...prev.filter(t => t._id !== newTask._id), newTask]);
    });

    socket.on('taskUpdated', (updatedTask) => {
      setTasks((prev) => prev.map(t => t._id === updatedTask._id ? updatedTask : t));
    });

    return () => {
      socket.disconnect();
    };
  }, [project]);

  const addTask = async (e) => {
    e.preventDefault();
    if (!taskTitle) return;
    await axios.post('http://localhost:5000/api/tasks', { projectId: project._id, title: taskTitle });
    setTaskTitle('');
  };

  const columns = ['To Do', 'In Progress', 'Done'];

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center mb-4 bg-white p-4 shadow rounded">
        <h2 className="text-xl font-bold text-indigo-600">{project.name} Workspace</h2>
        <form onSubmit={addTask} className="flex gap-2">
          <input type="text" placeholder="Add rapid task..." value={taskTitle} onChange={e => setTaskTitle(e.target.value)} className="border p-2 rounded text-sm w-64" required />
          <button type="submit" className="bg-indigo-600 text-white px-4 rounded text-sm font-medium">Add Task</button>
        </form>
      </div>

      <div className="grid grid-cols-3 gap-4 flex-1 overflow-y-auto">
        {columns.map(col => (
          <div key={col} className="bg-gray-200 p-4 rounded-lg shadow-sm flex flex-col min-h-[400px]">
            <h3 className="font-bold mb-3 text-gray-700 tracking-wide">{col}</h3>
            <div className="space-y-3 flex-1">
              {tasks.filter(t => t.status === col).map(task => (
                <TaskCard key={task._id} task={task} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}