import { useState } from 'react';
import { useUser } from '../../hooks/apiHooks.js';
import {useTranslation} from 'react-i18next';

const EMPTY_PASSWORDS = { currentPassword: '', newPassword: '', confirmPassword: '' };

const ChangePasswordTab = () => {
    const {t} = useTranslation();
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
            setPasswordError(t('profile.change-password.minimum-length'));
            return;
        }

        // Ensure that the new password matches the confirmation
        if (passwords.newPassword !== passwords.confirmPassword) {
            setPasswordError(t('profile.change-password.mismatch'));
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
            setPasswordMessage(t('profile.change-password.updated'));
        } catch (requestError) {
            setPasswordError(requestError.message || t('profile.change-password.update-error'));
        } finally {
            setPasswordSaving(false);
        }
    }

    return (
        <section className="profile-tab-panel" id="panel-changePassword" role="tabpanel" aria-labelledby="tab-changePassword">
            <h2>{t('profile.change-password.title')}</h2>
            <p className="profile-tab-description">
                {t('profile.change-password.description')}
            </p>

            {passwordMessage && <p role="status">{passwordMessage}</p>}

            <form className="profile-password-form" onSubmit={handlePasswordSubmit}>
                <label htmlFor="current-password">{t('profile.change-password.current-password')}</label>
                <input
                    id="current-password"
                    name="currentPassword"
                    type="password"
                    autoComplete="current-password"
                    value={passwords.currentPassword}
                    onChange={handlePasswordChange}
                    required
                />

                <label htmlFor="new-password">{t('profile.change-password.new-password')}</label>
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

                <label htmlFor="confirm-password">{t('profile.change-password.confirm-password')}</label>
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
                    {passwordSaving ? t('profile.buttons.saving') : t('profile.buttons.save-changes')}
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
                    {t('editing-buttons.cancel')}
                </button>
            </form>
        </section>
    );
};

export default ChangePasswordTab;
