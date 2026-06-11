import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Board from '../components/Board';

export default function Dashboard() {
  const { token } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectName, setProjectName] = useState('');
  const navigate = useNavigate();

 useEffect(() => {
  if (!token) {
    return navigate('/login');
  }

  const fetchProjects = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/projects');
      setProjects(res.data);
      if (res.data.length > 0) {
        setSelectedProject(res.data[0]);
      }
    } catch (err) {
      console.error("Failed to fetch projects:", err);
      // If the token is invalid or expired, clear it and send them back to login
      if (err.response && err.response.status === 401) {
        navigate('/login');
      }
    }
  };
  
  fetchProjects();
}, [token, navigate]);

  const createProject = async (e) => {
    e.preventDefault();
    const res = await axios.post('http://localhost:5000/api/projects', { name: projectName });
    setProjects([...projects, res.data]);
    setSelectedProject(res.data);
    setProjectName('');
  };

  return (
    <div className="grid grid-cols-4 gap-4 h-[calc(100vh-100px)]">
      <div className="bg-white p-4 shadow rounded space-y-4">
        <h3 className="font-bold text-lg border-b pb-2">Your Projects</h3>
        <form onSubmit={createProject} className="flex gap-2">
          <input type="text" placeholder="New Project..." value={projectName} onChange={e => setProjectName(e.target.value)} className="border p-1 text-sm w-full rounded" required />
          <button type="submit" className="bg-indigo-600 text-white px-2 rounded">+</button>
        </form>
        <ul className="space-y-1">
          {projects.map(p => (
            <li key={p._Object || p._id} onClick={() => setSelectedProject(p)} className={`p-2 rounded cursor-pointer ${selectedProject?._id === p._id ? 'bg-indigo-100 text-indigo-700 font-semibold' : 'hover:bg-gray-100'}`}>
              {p.name}
            </li>
          ))}
        </ul>
      </div>
      <div className="col-span-3">
        {selectedProject ? <Board project={selectedProject} /> : <p className="p-4 text-gray-500">Create or select a project to start collaborating.</p>}
      </div>
    </div>
  );
}