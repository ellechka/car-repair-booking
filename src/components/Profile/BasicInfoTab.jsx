import { useState } from 'react';
import { useUser } from '../../hooks/apiHooks.js';
import { trimFields, isUnchanged } from '../../utils/formHelpers.js';

const PROFILE_FIELDS = ['name', 'email', 'phone'];

const BasicInfoTab = ({ profile, onProfileChange }) => {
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
            setMessage('Already up to date. No changes were made.');
            return;
        }

        // Validate required fields before sending the request
        if (!updatedProfile.name || !updatedProfile.email) {
            setSaveError('Name and email cannot be empty.');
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
            setMessage('Profile updated successfully.');
        } catch (requestError) {
            setSaveError(requestError.message || 'Failed to save profile.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="profile-tab-panel" id="panel-basicInfo" role="tabpanel" aria-labelledby="tab-basicInfo">
            <h2>Basic info</h2>
            <p className="profile-tab-description">
                In this section, you can update your personal information, including your name, email address and phone number.
            </p>

            {message && <p role="status">{message}</p>}

            {editing ? (
                <form className="profile-basic-form" onSubmit={handleSubmit}>
                    <label htmlFor="profile-name">Name</label>
                    <input id="profile-name" name="name" value={draft.name} onChange={handleChange} required />

                    <label htmlFor="profile-email">Email</label>
                    <input id="profile-email" name="email" type="email" value={draft.email} onChange={handleChange} required />

                    <label htmlFor="profile-phone">Phone (optional)</label>
                    <input id="profile-phone" name="phone" type="tel" value={draft.phone} onChange={handleChange} />

                    {saveError && <p role="alert">{saveError}</p>}
                    <button className="profile-save-button" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</button>
                    <button className="profile-cancel-button" type="button" onClick={cancelEditing}>Cancel</button>
                </form>
            ) : (
                <>
                    <p>Name: {profile.name}</p>
                    <p>Email: {profile.email}</p>
                    <p>Phone: {profile.phone || 'Not provided'}</p>

                    <button type="button" onClick={startEditing}>Edit profile</button>
                </>
            )}
        </section>
    );
};

export default BasicInfoTab;
