import { useEffect, useState } from 'react';
import { useAdminUsers } from '../../hooks/adminHooks.js';
import UserCard from './UserCard.jsx';
import AddUserForm from './AddUserForm.jsx';

// The UsersTab component renders the users management tab in the admin interface, allowing admins to view, add, edit, and delete users of a specific role (customer, employee, or admin).
const UsersTab = ({ role, title }) => {
    const { getUsers, postUser, patchUser, deleteUser } = useAdminUsers();

    const [users, setUsers] = useState(null);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [adding, setAdding] = useState(false);

    useEffect(() => {
        let cancelled = false;
        const token = localStorage.getItem('token');

        getUsers(role, token)
            .then((data) => { if (!cancelled) setUsers(data); })
            .catch((e) => { if (!cancelled) setError(e.message || 'Failed to load users'); });

        return () => { cancelled = true; };
    }, [getUsers, role]);

    // Add a new user with the specified inputs, and update the users list if the new user's role matches the current tab's role
    async function handleAdd(inputs) {
        const token = localStorage.getItem('token');
        const created = await postUser(inputs, token);

        if (created.role === role) {
            setUsers((prev) => [...(prev ?? []), created]);
        }
        setAdding(false);
        setError('');
        setMessage('User added.');
    }


    async function handleSave(id, inputs) {
        const token = localStorage.getItem('token');
        const saved = await patchUser(id, inputs, token);

        if (saved.role === role) {
            setUsers((prev) => prev.map((u) => (u.id === id ? saved : u)));
        } else {
            setUsers((prev) => prev.filter((u) => u.id !== id));
        }
        setError('');
        setMessage('User updated. A changed role takes effect when the user logs in again.');
    }

    async function handleDelete(id) {
        const token = localStorage.getItem('token');
        try {
            await deleteUser(id, token);
            setUsers((prev) => prev.filter((u) => u.id !== id));
            setError('');
            setMessage('User deleted.');
        } catch (e) {
            setMessage('');
            setError(e.message || 'Failed to delete user');
        }
    }

    return (
        <section id={`panel-${role}s`} role="tabpanel" aria-labelledby={`tab-${role}s`}>
            <h2>{title}</h2>

            {error && <p role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}

            {adding ? (
                <AddUserForm role={role} onAdd={handleAdd} onCancel={() => setAdding(false)} />
            ) : (
                <button type="button" onClick={() => { setMessage(''); setAdding(true); }}>
                    Add new {role}
                </button>
            )}

            {users === null && !error && <p>Loading...</p>}
            {users?.length === 0 && <p>No {role}s yet.</p>}

            <ul className="admin-list">
                {users?.map((u) => (
                    <UserCard key={u.id} user={u} onSave={handleSave} onDelete={handleDelete} />
                ))}
            </ul>
        </section>
    );
};

export default UsersTab;
