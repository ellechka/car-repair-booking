import { useUser } from "../hooks/apiHooks.js";
import {useEffect, useState} from "react";
import {Link, useNavigate} from "react-router";
import "./Profile.css";
import BasicInfoTab from "../components/Profile/BasicInfoTab.jsx";
import ChangePasswordTab from "../components/Profile/ChangePasswordTab.jsx";
import VehiclesTab from "../components/Profile/VehiclesTab.jsx";
import BookingsTab from "../components/Profile/BookingsTab.jsx";
import {useTranslation} from "react-i18next";

// All profile TABS and their labels
const TABS = [
    { id: 'basicInfo', label: 'basic-info' },
    { id: 'changePassword', label: 'change-password' },
    { id: 'vehicles', label: 'vehicles' },
    { id: 'bookings', label: 'bookings' },
];

/* The profile page allows the user to change their personal data and vehicle data,
and view their bookings.
The page has tabs Basic info, Change password, Vehicles and Bookings.
*/
const Profile = () => {
    const {t} = useTranslation();
    const { getUserByToken } = useUser();
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [error, setError] = useState('');

    const [activeTab, setActiveTab] = useState('basicInfo');

    // Load the authorized user's profile when the component mounts
    useEffect(() => {
        // Flag to track if the component is still mounted
        let cancelled = false;

        // Read the authentication token saved after login in local storage
        async function loadProfile() {
            const token = localStorage.getItem('token');

            // If there is no token, redirect to the login page
            if (!token) {
                navigate('/login', {replace: true});
                return;
            }

            try {
                // Fetch the current user's data using their token
                const user = await getUserByToken(token);
                if (!cancelled) setProfile(user);
            } catch (requestError) {
                // Show the error only if the component is still mounted (not cancelled)
                if (!cancelled) {
                    setError(requestError.message || t('profile.load-error'));
                }
            }
        }

        loadProfile();

        return () => {
            cancelled = true;
        };
    }, [getUserByToken, navigate, t]);

    if (error) {
        return <p role="alert">{t('profile.load-error-prefix')} {error}</p>
    }

    if (!profile) {
        return null;
    }

    return (
        <main className="profile profile-page">
            <Link className="profile-back-link" to="/">← {t('profile.back-home')}</Link>
            <h1>{t('profile.title')}</h1>

            <div className="profile-surface">
                <div role="tablist" aria-label={t('profile.sections')}>
                    {TABS.map((tab) => (
                        <button key={tab.id}
                                id={`tab-${tab.id}`}
                                type="button"
                                role="tab"
                                aria-selected={activeTab === tab.id}
                                aria-controls={`panel-${tab.id}`}
                                onClick={() => setActiveTab(tab.id)}
                        >
                            {t(`profile.tabs.${tab.label}`)}
                        </button>
                    ))}
                </div>

                {activeTab === 'basicInfo' && (
                    <BasicInfoTab profile={profile} onProfileChange={setProfile} />
                )}
                {activeTab === 'changePassword' && <ChangePasswordTab />}
                {activeTab === 'vehicles' && <VehiclesTab />}
                {activeTab === 'bookings' && <BookingsTab />}
            </div>
        </main>
    );
}

export default Profile
