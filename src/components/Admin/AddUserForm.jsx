import { useState } from 'react';
import { trimFields } from '../../utils/formHelpers.js';
import {useTranslation} from 'react-i18next';

const EMPTY_USER = { name: '', email: '', phone: '', password: '' };
const USER_FIELDS = ['name', 'email', 'phone', 'password'];
const ROLES = ['customer', 'employee', 'admin'];

// The AddUserForm component renders a form for adding a new user with a specific role (customer, employee, or admin).

const AddUserForm = ({ role, onAdd, onCancel }) => {
    const {t} = useTranslation();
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
            setError(t('admin.users.required-fields-with-password'));
            return;
        }

        if (newUser.password.length < 8) {
            setError(t('admin.users.password-length'));
            return;
        }

        setSaving(true);
        try {
            await onAdd({ ...newUser, role: newRole });
        } catch (requestError) {
            setError(requestError.message || t('admin.users.add-error'));
            setSaving(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="admin-card">
            <h3>{t('admin.users.new-title')}</h3>

            {USER_FIELDS.map((field) => (
                <label key={field}>
                    {t(`admin.users.fields.${field}`)}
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
                {t('admin.users.role')}
                <select value={newRole} onChange={(event) => setNewRole(event.target.value)}>
                    {ROLES.map((r) => <option key={r} value={r}>{t(`admin.roles.${r}`)}</option>)}
                </select>
            </label>

            {error && <p role="alert">{error}</p>}
            <button type="submit" disabled={saving}>{saving ? t('admin.users.adding') : t('admin.users.add-submit')}</button>
            <button type="button" onClick={onCancel}>{t('editing-buttons.cancel')}</button>
        </form>
    );
};

export default AddUserForm;
