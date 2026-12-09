import { useState } from 'react';
import { trimFields, isUnchanged } from '../../utils/formHelpers.js';
import {useTranslation} from 'react-i18next';

const USER_FIELDS = ['name', 'email', 'phone'];
const ROLES = ['customer', 'employee', 'admin'];

// The UserCard component renders a card for a user in the admin interface, allowing admins to view, edit, and delete users.
const UserCard = ({ user, onSave, onDelete }) => {
    const {t} = useTranslation();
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
            t('admin.users.delete-confirm', {name: user.name})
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
            setError(t('admin.users.required-fields'));
            return;
        }

        if (password && password.length < 8) {
            setError(t('admin.users.password-length'));
            return;
        }

        setSaving(true);
        try {
            await onSave(user.id, { ...updated, role, is_active: isActive, password });
            setEditing(false);
        } catch (requestError) {
            setError(requestError.message || t('admin.users.save-error'));
        } finally {
            setSaving(false);
        }
    }

    if (!editing) {
        return (
            <li className="admin-card">
                <h3>{user.name} {!user.is_active && <span className="admin-badge">{t('admin.users.inactive')}</span>}</h3>
                <p>{t('admin.users.email')}: {user.email}</p>
                <p>{t('admin.users.phone')}: {user.phone || t('admin.not-provided')}</p>
                <p>{t('admin.users.role')}: {t(`admin.roles.${user.role}`)}</p>
                <button type="button" onClick={startEditing}>{t('editing-buttons.edit')}</button>
                <button type="button" className="admin-delete" onClick={handleDelete}>{t('editing-buttons.delete')}</button>
            </li>
        );
    }

    return (
        <li className="admin-card">
            <form onSubmit={handleSubmit}>
                {USER_FIELDS.map((field) => (
                    <label key={field}>
                        {t(`admin.users.fields.${field}`)}
                        <input
                            name={field}
                            type={field === 'email' ? 'email' : 'text'}
                            value={draft[field]}
                            onChange={handleChange}
                        />
                    </label>
                ))}

                <label>
                    {t('admin.users.role')}
                    <select value={role} onChange={(event) => setRole(event.target.value)}>
                        {ROLES.map((r) => <option key={r} value={r}>{t(`admin.roles.${r}`)}</option>)}
                    </select>
                </label>

                <label className="admin-checkbox">
                    <input type="checkbox" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} />
                    {t('admin.users.active')}
                </label>

                <label>
                    {t('admin.users.new-password')}
                    <input
                        type="password"
                        autoComplete="new-password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                    />
                </label>

                {error && <p role="alert">{error}</p>}
                <button type="submit" disabled={saving}>{saving ? t('admin.saving') : t('editing-buttons.save')}</button>
                <button type="button" onClick={cancelEditing}>{t('editing-buttons.cancel')}</button>
            </form>
        </li>
    );
};

export default UserCard;
