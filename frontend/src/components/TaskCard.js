import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function TaskCard({ task }) {
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (showModal) {
      axios.get(`http://localhost:5000/api/tasks/${task._id}/comments`)
        .then(res => setComments(res.data));
    }
  }, [showModal, task._id]);

  const updateStatus = async (status) => {
    await axios.put(`http://localhost:5000/api/tasks/${task._id}`, { status });
  };

  const addComment = async (e) => {
    e.preventDefault();
    const res = await axios.post(`http://localhost:5000/api/tasks/${task._id}/comments`, { text: commentText });
    setComments([...comments, res.data]);
    setCommentText('');
  };

  return (
    <>
      <div onClick={() => setShowModal(true)} className="bg-white p-3 rounded shadow hover:shadow-md cursor-pointer transition-all border border-gray-100">
        <h4 className="font-semibold text-gray-800">{task.title}</h4>
        <div className="mt-2 flex justify-end gap-1">
          {task.status !== 'To Do' && <button onClick={(e) => { e.stopPropagation(); updateStatus('To Do'); }} className="text-xs bg-gray-100 p-1 rounded">⏮️</button>}
          {task.status !== 'In Progress' && <button onClick={(e) => { e.stopPropagation(); updateStatus('In Progress'); }} className="text-xs bg-yellow-100 p-1 rounded">🔄</button>}
          {task.status !== 'Done' && <button onClick={(e) => { e.stopPropagation(); updateStatus('Done'); }} className="text-xs bg-green-100 p-1 rounded">✅</button>}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md shadow-xl relative">
            <button onClick={() => setShowModal(false)} className="absolute top-2 right-4 text-gray-500 hover:text-black text-xl">&times;</button>
            <h3 className="text-xl font-bold mb-2">{task.title}</h3>
            <p className="text-sm text-gray-500 mb-4">Status: <span className="font-semibold text-indigo-600">{task.status}</span></p>

            <div className="border-t pt-2 max-h-40 overflow-y-auto mb-4 space-y-2">
              <h4 className="font-bold text-sm text-gray-700">Discussion Threads</h4>
              {comments.map(c => (
                <div key={c._id} className="text-xs bg-gray-50 p-2 rounded">
                  <span className="font-bold text-indigo-600">{c.user?.name}</span>: {c.text}
                </div>
              ))}
            </div>

            <form onSubmit={addComment} className="flex gap-2">
              <input type="text" placeholder="Write a comment..." value={commentText} onChange={e => setCommentText(e.target.value)} className="w-full border p-2 text-sm rounded" required />
              <button type="submit" className="bg-indigo-600 text-white text-sm px-3 rounded">Send</button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}