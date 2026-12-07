import { useState } from 'react';
import { trimFields, isUnchanged } from '../../utils/formHelpers.js';

const USER_FIELDS = ['name', 'email', 'phone'];
const FIELD_LABELS = { name: 'Name', email: 'Email', phone: 'Phone (optional)' };
const ROLES = ['customer', 'employee', 'admin'];

// The UserCard component renders a card for a user in the admin interface, allowing admins to view, edit, and delete users.
const UserCard = ({ user, onSave, onDelete }) => {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(trimFields(user, USER_FIELDS));
    const [role, setRole] = useState(user.role);
    const [isActive, setIsActive] = useState(Boolean(user.is_active));
    const [password, setPassword] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');


    function startEditing() {
        setDraft(trimFields(user, USER_FIELDS));
        setRole(user.role);
        setIsActive(Boolean(user.is_active));
        setPassword('');
        setError('');
        setEditing(true);
    }

    function cancelEditing() {
        setError('');
        setEditing(false);
    }

    function handleChange(event) {
        const { name, value } = event.target;
        setDraft((current) => ({ ...current, [name]: value }));
        setError('');
    }


    function handleDelete() {
        const confirmed = window.confirm(
            `Delete ${user.name}? Their vehicles, bookings and messages are deleted too.`
        );
        if (confirmed) {
            onDelete(user.id);
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const updated = trimFields(draft, USER_FIELDS);

        if (isUnchanged(updated, user, USER_FIELDS) && role === user.role
            && isActive === Boolean(user.is_active) && !password) {
            setEditing(false);
            return;
        }

        if (!updated.name || !updated.email) {
            setError('Name and email cannot be empty.');
            return;
        }

        if (password && password.length < 8) {
            setError('The new password should contain min. 8 symbols.');
            return;
        }

        setSaving(true);
        try {
            await onSave(user.id, { ...updated, role, is_active: isActive, password });
            setEditing(false);
        } catch (requestError) {
            setError(requestError.message || 'Failed to save user.');
        } finally {
            setSaving(false);
        }
    }

    if (!editing) {
        return (
            <li className="admin-card">
                <h3>{user.name} {!user.is_active && <span className="admin-badge">inactive</span>}</h3>
                <p>Email: {user.email}</p>
                <p>Phone: {user.phone || 'Not provided'}</p>
                <p>Role: {user.role}</p>
                <button type="button" onClick={startEditing}>Edit</button>
                <button type="button" className="admin-delete" onClick={handleDelete}>Delete</button>
            </li>
        );
    }

    return (
        <li className="admin-card">
            <form onSubmit={handleSubmit}>
                {USER_FIELDS.map((field) => (
                    <label key={field}>
                        {FIELD_LABELS[field]}
                        <input
                            name={field}
                            type={field === 'email' ? 'email' : 'text'}
                            value={draft[field]}
                            onChange={handleChange}
                        />
                    </label>
                ))}

                <label>
                    Role
                    <select value={role} onChange={(event) => setRole(event.target.value)}>
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                </label>

                <label className="admin-checkbox">
                    <input type="checkbox" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} />
                    Active (can log in)
                </label>

                <label>
                    New password (leave empty to keep the old one)
                    <input
                        type="password"
                        autoComplete="new-password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                    />
                </label>

                {error && <p role="alert">{error}</p>}
                <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                <button type="button" onClick={cancelEditing}>Cancel</button>
            </form>
        </li>
    );
};

export default UserCard;
