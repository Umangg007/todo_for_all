import React, { useEffect, useMemo, useState } from 'react';
import { api, setAuthToken } from '../api/api';
import { useAuth } from '../state/AuthContext';
import TextInput from '../components/TextInput';

export default function DashboardPage() {
  const { token, user } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setAuthToken(token);
  }, [token]);

  async function loadTasks() {
    setError('');
    setLoading(true);
    try {
      const res = await api.get('/api/tasks');
      setTasks(res.data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function addTask(e) {
    e.preventDefault();
    setError('');

    try {
      const res = await api.post('/api/tasks', { title, description, status: 'pending' });
      setTasks((prev) => [res.data, ...prev]);
      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to add task');
    }
  }

  async function toggleStatus(task) {
    const next = task.status === 'completed' ? 'pending' : 'completed';
    try {
      const res = await api.put(`/api/tasks/${task._id}`, { status: next });
      setTasks((prev) => prev.map((t) => (t._id === task._id ? res.data : t)));
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update task');
    }
  }

  async function updateText(task, nextTitle, nextDescription) {
    try {
      const res = await api.put(`/api/tasks/${task._id}`, { title: nextTitle, description: nextDescription });
      setTasks((prev) => prev.map((t) => (t._id === task._id ? res.data : t)));
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update task');
    }
  }

  async function deleteTask(id) {
    try {
      await api.delete(`/api/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete task');
    }
  }

  const visibleTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks.filter((t) => {
      const matchesQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q);

      const matchesFilter =
        filter === 'all' || (filter === 'pending' ? t.status === 'pending' : t.status === 'completed');

      return matchesQuery && matchesFilter;
    });
  }, [tasks, query, filter]);

  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Dashboard</h2>
          <div className="mt-1 text-sm text-slate-600">Signed in as {user?.email}</div>
        </div>
        <button
          className="w-full rounded-xl border border-slate-900/10 bg-white/70 px-4 py-2 text-sm font-medium shadow-sm hover:bg-white sm:w-auto"
          type="button"
          onClick={loadTasks}
          disabled={loading}
        >
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {error ? (
        <div className="rounded-xl border border-pink-500/30 bg-babyPink-100 px-3 py-2 text-sm text-slate-800">
          {error}
        </div>
      ) : null}

      <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-5 shadow-sm">
        <h3 className="text-lg font-semibold">Add Task</h3>
        <form onSubmit={addTask} className="mt-4 grid gap-3">
          <label className="grid gap-1 text-sm text-slate-700">
            Title
            <TextInput value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label className="grid gap-1 text-sm text-slate-700">
            Description
            <TextInput
              as="textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="resize-none"
            />
          </label>
          <button
            className="w-full rounded-xl border border-sky-400/50 bg-gradient-to-r from-sky-200 to-pink-200 px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:from-sky-100 hover:to-pink-100 sm:w-fit"
            type="submit"
          >
            Add
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-lg font-semibold">Your Tasks</h3>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <TextInput
              placeholder="Search by title/description"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="sm:w-72"
            />
            <select
              className="w-full rounded-xl border border-slate-900/10 bg-white/70 px-3 py-2 text-slate-800 shadow-sm outline-none ring-sky-300/40 focus:ring-4 sm:w-44"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="mt-4 grid gap-3">
          {visibleTasks.length === 0 ? <div className="text-sm text-slate-600">No tasks found.</div> : null}
          {visibleTasks.map((t) => (
            <TaskRow
              key={t._id}
              task={t}
              onToggle={() => toggleStatus(t)}
              onDelete={() => deleteTask(t._id)}
              onSave={updateText}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function TaskRow({ task, onToggle, onDelete, onSave }) {
  const [editing, setEditing] = useState(false);
  const [nextTitle, setNextTitle] = useState(task.title);
  const [nextDescription, setNextDescription] = useState(task.description || '');

  useEffect(() => {
    setNextTitle(task.title);
    setNextDescription(task.description || '');
  }, [task.title, task.description]);

  async function save() {
    await onSave(task, nextTitle, nextDescription);
    setEditing(false);
  }

  return (
    <div className="rounded-2xl border border-slate-900/10 bg-white/60 p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={
                task.status === 'completed'
                  ? 'rounded-full border border-sky-400/50 bg-sky-100 px-2 py-0.5 text-xs font-medium text-slate-700'
                  : 'rounded-full border border-slate-900/10 bg-white/70 px-2 py-0.5 text-xs font-medium text-slate-700'
              }
            >
              {task.status}
            </span>

            {!editing ? (
              <strong className={task.status === 'completed' ? 'truncate text-slate-800 line-through' : 'truncate text-slate-800'}>
                {task.title}
              </strong>
            ) : (
              <TextInput value={nextTitle} onChange={(e) => setNextTitle(e.target.value)} className="sm:max-w-md" />
            )}
          </div>

          {!editing ? (
            <div className={task.status === 'completed' ? 'text-sm text-slate-600 line-through' : 'text-sm text-slate-600'}>
              {task.description || 'No description'}
            </div>
          ) : (
            <TextInput
              as="textarea"
              value={nextDescription}
              onChange={(e) => setNextDescription(e.target.value)}
              rows={2}
              className="resize-none"
            />
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-col sm:items-end">
          <button
            className="rounded-xl border border-slate-900/10 bg-white/70 px-3 py-2 text-xs font-medium hover:bg-white"
            type="button"
            onClick={onToggle}
          >
            Toggle
          </button>
          {!editing ? (
            <button
              className="rounded-xl border border-slate-900/10 bg-white/70 px-3 py-2 text-xs font-medium hover:bg-white"
              type="button"
              onClick={() => setEditing(true)}
            >
              Edit
            </button>
          ) : (
            <button
              className="rounded-xl border border-sky-400/50 bg-gradient-to-r from-sky-200 to-pink-200 px-3 py-2 text-xs font-semibold text-slate-800 hover:from-sky-100 hover:to-pink-100"
              type="button"
              onClick={save}
            >
              Save
            </button>
          )}
          <button
            className="rounded-xl border border-pink-500/30 bg-babyPink-100 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-babyPink-200"
            type="button"
            onClick={onDelete}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
