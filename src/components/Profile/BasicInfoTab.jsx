import { useState } from 'react';
import { useUser } from '../../hooks/apiHooks.js';
import { trimFields, isUnchanged } from '../../utils/formHelpers.js';
import {useTranslation} from 'react-i18next';

const PROFILE_FIELDS = ['name', 'email', 'phone'];

const BasicInfoTab = ({ profile, onProfileChange }) => {
    const {t} = useTranslation();
    const { patchProfile } = useUser();

    const [draft, setDraft] = useState(trimFields(profile, PROFILE_FIELDS));
    const [editing, setEditing] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState('');
    const [message, setMessage] = useState('');

    // Reset the form and clear previous messages when editing starts
    function startEditing() {
        setDraft(trimFields(profile, PROFILE_FIELDS));
        setMessage('');
        setSaveError('');
        setEditing(true);
    }

    // Discard unsaved changes and restore the original profile data
    function cancelEditing() {
        setDraft(trimFields(profile, PROFILE_FIELDS));
        setMessage('');
        setSaveError('');
        setEditing(false);
    }

    function handleChange(event) {
        const { name, value } = event.target;
        setDraft((current) => ({ ...current, [name]: value }));
        setSaveError('');
        setMessage('');
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const updatedProfile = trimFields(draft, PROFILE_FIELDS);

        // Skip the API request if no profile fields have changed
        if (isUnchanged(updatedProfile, profile, PROFILE_FIELDS)) {
            setSaveError('');
            setMessage(t('profile.basic-info.unchanged'));
            return;
        }

        // Validate required fields before sending the request
        if (!updatedProfile.name || !updatedProfile.email) {
            setSaveError(t('profile.basic-info.required-fields'));
            setMessage('');
            return;
        }

        setSaving(true);
        setSaveError('');
        setMessage('');

        try {
            const { user } = await patchProfile(updatedProfile);

            // Update the parent component with the saved profile data
            onProfileChange(user);
            setDraft(trimFields(user, PROFILE_FIELDS));
            setEditing(false);
            setMessage(t('profile.basic-info.updated'));
        } catch (requestError) {
            setSaveError(requestError.message || t('profile.basic-info.save-error'));
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="profile-tab-panel" id="panel-basicInfo" role="tabpanel" aria-labelledby="tab-basicInfo">
            <h2>{t('profile.tabs.basic-info')}</h2>
            <p className="profile-tab-description">
                {t('profile.basic-info.description')}
            </p>

            {message && <p role="status">{message}</p>}

            {editing ? (
                <form className="profile-basic-form" onSubmit={handleSubmit}>
                    <label htmlFor="profile-name">{t('profile.fields.name')}</label>
                    <input id="profile-name" name="name" value={draft.name} onChange={handleChange} required />

                    <label htmlFor="profile-email">{t('profile.fields.email')}</label>
                    <input id="profile-email" name="email" type="email" value={draft.email} onChange={handleChange} required />

                    <label htmlFor="profile-phone">{t('profile.fields.phone-optional')}</label>
                    <input id="profile-phone" name="phone" type="tel" value={draft.phone} onChange={handleChange} />

                    {saveError && <p role="alert">{saveError}</p>}
                    <button className="profile-save-button" type="submit" disabled={saving}>{saving ? t('profile.buttons.saving') : t('profile.buttons.save-changes')}</button>
                    <button className="profile-cancel-button" type="button" onClick={cancelEditing}>{t('editing-buttons.cancel')}</button>
                </form>
            ) : (
                <>
                    <p>{t('profile.fields.name')}: {profile.name}</p>
                    <p>{t('profile.fields.email')}: {profile.email}</p>
                    <p>{t('profile.fields.phone')}: {profile.phone || t('profile.not-provided')}</p>

                    <button type="button" onClick={startEditing}>{t('profile.basic-info.edit-profile')}</button>
                </>
            )}
        </section>
    );
};

export default BasicInfoTab;
