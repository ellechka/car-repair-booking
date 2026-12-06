import { useState } from 'react';
import { trimFields } from '../../utils/formHelpers.js';

const EMPTY_USER = { name: '', email: '', phone: '', password: '' };
const USER_FIELDS = ['name', 'email', 'phone', 'password'];
const FIELD_LABELS = { name: 'Name', email: 'Email', phone: 'Phone (optional)', password: 'Password' };
const ROLES = ['customer', 'employee', 'admin'];

// The AddUserForm component renders a form for adding a new user with a specific role (customer, employee, or admin).

const AddUserForm = ({ role, onAdd, onCancel }) => {
    const [draft, setDraft] = useState(EMPTY_USER);
    const [newRole, setNewRole] = useState(role);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    function handleChange(event) {
        const { name, value } = event.target;
        setDraft((current) => ({ ...current, [name]: value }));
        setError('');
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const newUser = trimFields(draft, USER_FIELDS);

        // Validate required fields
        if (!newUser.name || !newUser.email || !newUser.password) {
            setError('Name, email and password cannot be empty.');
            return;
        }

        if (newUser.password.length < 8) {
            setError('The password should contain min. 8 symbols.');
            return;
        }

        setSaving(true);
        try {
            await onAdd({ ...newUser, role: newRole });
        } catch (requestError) {
            setError(requestError.message || 'Failed to add user.');
            setSaving(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="admin-card">
            <h3>New user</h3>

            {USER_FIELDS.map((field) => (
                <label key={field}>
                    {FIELD_LABELS[field]}
                    <input
                        name={field}
                        type={field === 'password' ? 'password' : field === 'email' ? 'email' : 'text'}
                        value={draft[field]}
                        onChange={handleChange}
                        required={field !== 'phone'}
                    />
                </label>
            ))}

            <label>
                Role
                <select value={newRole} onChange={(event) => setNewRole(event.target.value)}>
                    {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
            </label>

            {error && <p role="alert">{error}</p>}
            <button type="submit" disabled={saving}>{saving ? 'Adding...' : 'Add user'}</button>
            <button type="button" onClick={onCancel}>Cancel</button>
        </form>
    );
};

export default AddUserForm;
