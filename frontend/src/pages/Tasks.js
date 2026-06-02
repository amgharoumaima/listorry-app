import React, { useState, useEffect } from 'react';
import api from '../api';

const EMPTY_FORM = {
  titre: '',
  description: '',
  categorie: 'daily',
  date_echeance: '',
  priorite: 'medium',
  statut: 'en_attente'
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  const fetchTasks = async () => {
    try {
      const res = await api.get('/tasks');
      console.log('API RESPONSE:', res.data);
      const tasksArray = Array.isArray(res.data)
        ? res.data
        : res.data.tasks || [];
      console.log('TASKS ARRAY:', tasksArray);
      setTasks(tasksArray);
    } catch (err) {
      console.error('fetchTasks error:', err);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/tasks/${editingId}`, form);
        setEditingId(null);
      } else {
        await api.post('/tasks', form);
      }
      window.dispatchEvent(new Event('taskUpdated'));
      setForm(EMPTY_FORM);
      await fetchTasks();
    } catch (err) {
      console.error('Save error:', err);
      alert('Erreur : ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cette tâche ?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      window.dispatchEvent(new Event('taskUpdated'));
      fetchTasks();
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const handleEdit = (task) => {
    setEditingId(task.id);
    setForm({
      titre: task.titre,
      description: task.description,
      categorie: task.categorie,
      date_echeance: task.date_echeance.slice(0, 16),
      priorite: task.priorite,
      statut: task.statut
    });
  };

  const getTimeLeft = (date) => {
    if (!date) return '';
    const diff = new Date(date) - new Date();
    if (diff <= 0) return 'Expirée';
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % 86400000) / 3600000);
    return `${days}j ${hours}h`;
  };

  return (
    <div className="container">
      <div className="card">
        <h3>{editingId ? 'Modifier la tâche' : 'Créer une tâche'}</h3>
        <form onSubmit={handleSubmit}>
          <label>Titre</label>
          <input
            value={form.titre}
            onChange={e => setForm({ ...form, titre: e.target.value })}
            required
          />
          <label>Description</label>
          <textarea
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
          />
          <label>Catégorie</label>
          <select
            value={form.categorie}
            onChange={e => setForm({ ...form, categorie: e.target.value })}
          >
            <option value="daily">Quotidienne</option>
            <option value="weekly">Hebdomadaire</option>
            <option value="monthly">Mensuelle</option>
          </select>
          <label>Date d'échéance</label>
          <input
            type="datetime-local"
            value={form.date_echeance}
            onChange={e => setForm({ ...form, date_echeance: e.target.value })}
            required
          />
          <label>Priorité</label>
          <select
            value={form.priorite}
            onChange={e => setForm({ ...form, priorite: e.target.value })}
          >
            <option value="low">Basse</option>
            <option value="medium">Moyenne</option>
            <option value="high">Haute</option>
          </select>
          <label>Statut</label>
          <select
            value={form.statut}
            onChange={e => setForm({ ...form, statut: e.target.value })}
          >
            <option value="en_attente">En attente</option>
            <option value="en_cours">En cours</option>
            <option value="terminee">Terminée</option>
          </select>
          <button type="submit">Enregistrer</button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
            >
              Annuler
            </button>
          )}
        </form>
      </div>

      <div className="card">
        <h3>Tâches</h3>
        {tasks.length === 0 && <p>Aucune tâche trouvée.</p>}
        {tasks.map(task => (
          <div key={task.id} style={{ borderBottom: '1px solid #eee', padding: '0.8rem 0' }}>
            <strong>{task.titre}</strong> — {task.categorie} — {task.priorite}
            <p>{task.description}</p>
            <small>
              Échéance : {new Date(task.date_echeance).toLocaleString()} | ⏳ {getTimeLeft(task.date_echeance)}
            </small>
            <div>
              <button onClick={() => handleEdit(task)}>Modifier</button>
              <button
                onClick={() => handleDelete(task.id)}
                style={{ background: '#dc3545', marginLeft: '0.5rem' }}
              >
                Supprimer
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}