import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../api';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ en_cours: 0, terminees: 0, en_attente: 0 });

  const fetchStats = async () => {
    try {
      const res = await api.get('/tasks/stats');
      console.log('Stats:', res.data);
      setStats(res.data);
    } catch (err) {
      console.error('Stats error:', err);
    }
  };

  useEffect(() => {
    fetchStats();

    const refresh = () => fetchStats();
    window.addEventListener('taskUpdated', refresh);

    return () => {
      window.removeEventListener('taskUpdated', refresh);
    };
  }, []);

  return (
    <div className="container">
      <h1>Welcome {user?.prenom} {user?.nom}</h1>
      <div className="grid-2">
        <div className="card">
          <h3>Tasks</h3>
          <p>📋 In Progress: {stats.en_cours || 0}</p>
          <p>✅ Completed: {stats.terminees || 0}</p>
          <p>⏳ Pending: {stats.en_attente || 0}</p>
        </div>
        <div className="card">
          <h3>Quick Actions</h3>
          <button onClick={() => window.location.href = '/tasks'}>➕ Create Task</button>
        </div>
      </div>
    </div>
  );
}