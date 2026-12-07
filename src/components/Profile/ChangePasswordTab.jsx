import { useState } from 'react';
import { useUser } from '../../hooks/apiHooks.js';

const EMPTY_PASSWORDS = { currentPassword: '', newPassword: '', confirmPassword: '' };

const ChangePasswordTab = () => {
    const { patchPassword } = useUser();

    const [passwords, setPasswords] = useState(EMPTY_PASSWORDS);
    const [passwordError, setPasswordError] = useState('');
    const [passwordMessage, setPasswordMessage] = useState('');
    const [passwordSaving, setPasswordSaving] = useState(false);

    function handlePasswordChange(event) {
        const { name, value } = event.target;
        setPasswords((current) => ({ ...current, [name]: value }));
        setPasswordError('');
        setPasswordMessage('');
    }

    async function handlePasswordSubmit(event) {
        event.preventDefault();
        setPasswordError('');
        setPasswordMessage('');

        // Check the minimum password length before submitting
        if (passwords.newPassword.length < 8) {
            setPasswordError('Password must be at least 8 characters long.');
            return;
        }

        // Ensure that the new password matches the confirmation
        if (passwords.newPassword !== passwords.confirmPassword) {
            setPasswordError('New password and confirmation do not match.');
            return;
        }

        setPasswordSaving(true);

        try {
            await patchPassword({
                currentPassword: passwords.currentPassword,
                newPassword: passwords.newPassword,
            });

            // Clear all password fields after a successful update
            setPasswords(EMPTY_PASSWORDS);
            setPasswordMessage('Password updated successfully.');
        } catch (requestError) {
            setPasswordError(requestError.message || 'Failed to update password.');
        } finally {
            setPasswordSaving(false);
        }
    }

    return (
        <section className="profile-tab-panel" id="panel-changePassword" role="tabpanel" aria-labelledby="tab-changePassword">
            <h2>Change your password</h2>
            <p className="profile-tab-description">
                Update your password to keep your account secure and protect your personal information.
            </p>

            {passwordMessage && <p role="status">{passwordMessage}</p>}

            <form className="profile-password-form" onSubmit={handlePasswordSubmit}>
                <label htmlFor="current-password">Current password</label>
                <input
                    id="current-password"
                    name="currentPassword"
                    type="password"
                    autoComplete="current-password"
                    value={passwords.currentPassword}
                    onChange={handlePasswordChange}
                    required
                />

                <label htmlFor="new-password">New password</label>
                <input
                    id="new-password"
                    name="newPassword"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    value={passwords.newPassword}
                    onChange={handlePasswordChange}
                    required
                />

                <label htmlFor="confirm-password">Confirm new password</label>
                <input
                    id="confirm-password"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    value={passwords.confirmPassword}
                    onChange={handlePasswordChange}
                    required
                />

                {passwordError && <p role="alert">{passwordError}</p>}
                <button className="profile-save-button" type="submit" disabled={passwordSaving}>
                    {passwordSaving ? 'Saving...' : 'Save changes'}
                </button>
                <button
                    className="profile-cancel-button"
                    type="button"
                    onClick={() => {
                        setPasswords(EMPTY_PASSWORDS);
                        setPasswordError('');
                        setPasswordMessage('');
                    }}
                >
                    Cancel
                </button>
            </form>
        </section>
    );
};

export default ChangePasswordTab;
