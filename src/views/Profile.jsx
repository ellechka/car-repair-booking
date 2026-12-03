import {useUser} from "../hooks/apiHooks.js";
import {useEffect, useState} from "react";
import {useNavigate} from "react-router";
import "./Profile.css";

/* The profile page allows the user to change their personal data and vehicle data,
and view their bookings.
The page has tabs Basic info, Change password, Vehicles and Bookings.
*/

//TODO: Connect backend and database with Profile page
const Profile = () => {
    // All profile tabs and their labels
    const tabs = [
        { id: 'basicInfo', label: 'Basic info' },
        { id: 'changePassword', label: 'Change password' },
        { id: 'vehicles', label: 'Vehicles' },
        { id: 'bookings', label: 'Bookings' },
    ];

    const { getUserByToken, patchProfile } = useUser();
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [draft, setDraft] = useState(null);
    const [editing, setEditing] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [activeTab, setActiveTab] = useState('basicInfo');
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState('');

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
                if (!cancelled) {
                    setProfile(user);
                    setDraft({
                        name: user.name ?? '',
                        email: user.email ?? '',
                        phone: user.phone ?? '',
                    });
                }
            } catch (requestError) {
                // Show the error only if the component is still mounted (not cancelled)
                if (!cancelled) {
                    setError(requestError.message || 'Failed to load profile');
                }
            }
        }

        loadProfile();

        return () => {
            cancelled = true;
        };
    }, [getUserByToken, navigate]);

    // Prepare the current profile data for editing
    function startEditing() {
        setDraft({
            name: profile.name,
            email: profile.email,
            phone: profile.phone,
        });
        // Clear any previous message
        setMessage('');

        setEditing(true);
    }

    // Cancel editing and revert to the original profile data
    function cancelEditing() {
        setDraft({
            name: profile.name,
            email: profile.email,
            phone: profile.phone,
        });
        setMessage('');
        setEditing(false);
    }

    // Update the matching form field in the draft profile
    function handleChange(event) {
        const { name, value } = event.target;

        // Keep the other draft fields unchanged and update this one.
        setDraft((current) => ({ ...current, [name]: value }));
        setSaveError('');
        setMessage('');
    }

    // Apply the edited profile values in the frontend
    // TODO: Send updated profile data to the backend and database
    async function handleSubmit(event) {
        event.preventDefault();

        const updatedProfile = {
            name: draft.name.trim(),
            email: draft.email.trim(),
            phone: draft.phone.trim(),
        }

        const unchanged =
            updatedProfile.name === (profile.name ?? '').trim() &&
            updatedProfile.email === (profile.email ?? '').trim() &&
            updatedProfile.phone === (profile.phone ?? '').trim();

        if (unchanged) {
            setSaveError('');
            setMessage('Already up to date. No changes were made.');
            return;
        }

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

            setProfile(user);

            setDraft({
                name: user.name ?? "",
                email: user.email ?? "",
                phone: user.phone ?? "",
            });

            setEditing(false);
            setMessage('Profile updated successfully.');
        } catch (requestError) {
            setSaveError(requestError.message || 'Failed to save profile.');
        } finally {
            setSaving(false);
        }
    }

    if (error) {
        return <p role="alert">Failed to load the profile: {error}</p>
    }

    if (!profile || !draft) {
        return null;
    }

    return (
        <main className="profile">
            <h1>Profile</h1>

            {/* Show a status message only when one is available. */}
            {message && <p role="status">{message}</p>}

            {/* Container for the profile tab buttons, announced as a tab list. */}
            <div role="tablist" aria-label="Profile sections">
                {/* Render one tab button for each entry in the tabs array. */}
                {tabs.map((tab) => (
                    <button key={tab.id}
                            id={`tab-${tab.id}`}
                            type="button"
                            role="tab"
                            aria-selected={activeTab === tab.id}
                            aria-controls={`panel-${tab.id}`}
                            onClick={() => setActiveTab(tab.id)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Show the tab "Basic info" with index 1. The tab has two modes: editing or not. If not, show the predefined fields with user data, otherwise show the inputs and ability to change own data*/}
            {activeTab === 'basicInfo' && (
                <section id="panel-basicInfo" role="tabpanel" aria-labelledby="tab-basicInfo">
                    <h2>Basic info</h2>


                    {editing ? (
                        // Show the edit form while profile editing is enabled.
                        <form onSubmit={handleSubmit}>
                            {/* Connect each label to its input for accessibility. */}
                            <label htmlFor="profile-name">Name</label>
                            <input id="profile-name" name="name" value={draft.name} onChange={handleChange} required/>

                            <label htmlFor="profile-email">Email</label>
                            <input id="profile-email" name="email" type="email" value={draft.email} onChange={handleChange} required/>

                            <label htmlFor="profile-phone">Phone (optional)</label>
                            <input id="profile-phone" name="phone" type="tel" value={draft.phone} onChange={handleChange}/>

                            {saveError && <p role="alert">{saveError}</p>}
                            <button type="submit" disabled={saving}>{saving ? "Saving..." : "Save changes"}</button>
                            <button type="button" onClick={cancelEditing}>Cancel</button>
                        </form>
                    ) : (
                        <>
                            {/* Show predefined fields of authorized user's data by token. */}
                            <p>Name: {profile.name}</p>
                            <p>Email: {profile.email}</p>
                            <p>Phone: {profile.phone || 'Not provided'}</p>

                            <button type="button" onClick={startEditing}>Edit profile</button>
                        </>
                    )}
                </section>
            )}

            {/* Show the tab "Change password" with index 2. This tab allows user to change own password */}
            {activeTab === 'changePassword' && (
                <section id="panel-changePassword" role="tabpanel" aria-labelledby="tab-changePassword">
                    <h2>Change password</h2>

                    <label htmlFor="current-password">Current password</label>
                    <input
                        id="current-password"
                        name="currentPassword"
                        type="password"
                        autoComplete="current-password"
                    />

                    <label htmlFor="new-password">New password</label>
                    <input
                        id="new-password"
                        name="newPassword"
                        type="password"
                        autoComplete="new-password"
                        minLength={8}
                    />

                    <label htmlFor="confirm-password">Confirm new password</label>
                    <input
                        id="confirm-password"
                        name="confirmPassword"
                        type="password"
                        autoComplete="new-password"
                        minLength={8}
                    />

                    <button type="button">Update password</button>
                </section>
            )}

            {/* Show the tab "Vehicles" with index 3. This tab allows user to add new vehicle and see own vehicle's data */}
            {activeTab === 'vehicles' && (
                <section id="panel-vehicles" role="tabpanel" aria-labelledby="tab-vehicles">
                    <h2>Vehicles</h2>
                    <details>
                        <summary>Add new vehicle</summary>
                        <fieldset>
                            <legend>Vehicle details</legend>

                            <label htmlFor="vehicle-make">Make</label>
                            <input id="vehicle-make" name="make" type="text" />

                            <label htmlFor="vehicle-model">Model</label>
                            <input id="vehicle-model" name="model" type="text" />

                            <label htmlFor="vehicle-year">Year</label>
                            <input id="vehicle-year" name="year" type="number" />

                            <label htmlFor="vehicle-plate">Plate</label>
                            <input id="vehicle-plate" name="plate" type="text" />

                            <label htmlFor="vehicle-vin">VIN</label>
                            <input id="vehicle-vin" name="vin" type="text" />

                            <button type="button">Save vehicle</button>
                        </fieldset>
                    </details>

                    <article>
                        <h3>Toyota Corolla</h3>
                        <p>Year: 2020</p>
                        <p>Plate: ABC-123</p>
                    </article>

                    <article>
                        <h3>Honda Civic</h3>
                        <p>Year: 2018</p>
                        <p>Plate: DEF-456</p>
                    </article>
                </section>
            )}

            {/* Show the tab "Bookings" with index 4. This tab allows user to view all bookings that have booked */}
            {activeTab === 'bookings' && (
                <section id="panel-bookings" role="tabpanel" aria-labelledby="tab-bookings">
                    <h2>Bookings</h2>
                    <article>
                        <h3>Oil change</h3>
                        <p>Vehicle: Toyota Corolla (ABC-123)</p>
                        <p>Date: December 10, 2026</p>
                        <p>Status: Scheduled</p>
                    </article>

                    <article>
                        <h3>Brake inspection</h3>
                        <p>Vehicle: Honda Civic (DEF-456)</p>
                        <p>Date: November 20, 2026</p>
                        <p>Status: Completed</p>
                    </article>
                </section>
            )}
        </main>
    )
}

export default Profile
