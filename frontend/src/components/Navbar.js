import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Navbar() {
  const { token, logout } = useContext(AuthContext);

  return (
    <nav className="bg-indigo-600 p-4 text-white flex justify-between items-center shadow-md">
      <Link to="/" className="text-xl font-bold">CollabTask</Link>
      <div>
        {token ? (
          <button onClick={logout} className="bg-red-500 px-4 py-2 rounded font-medium hover:bg-red-600">Logout</button>
        ) : (
          <>
            <Link to="/login" className="mr-4 hover:underline">Login</Link>
            <Link to="/register" className="bg-white text-indigo-600 px-4 py-2 rounded font-medium shadow">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}