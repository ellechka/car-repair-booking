import { useEffect, useState } from 'react';
import { useVehicles } from '../../hooks/apiHooks.js';
import VehicleCardProfile from './VehicleCardProfile.jsx';
import AddVehicleForm from './AddVehicleForm.jsx';
import {useTranslation} from 'react-i18next';

const VehiclesTab = () => {
    const {t} = useTranslation();
    const { getVehiclesByUserToken, postVehicle, patchVehicle, deleteVehicle } = useVehicles();

    const [vehicles, setVehicles] = useState(null);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [adding, setAdding] = useState(false);

    useEffect(() => {
        let cancelled = false;
        const token = localStorage.getItem('token');

        getVehiclesByUserToken(token)
            .then((data) => { if (!cancelled) setVehicles(data); })
            .catch((e) => { if (!cancelled) setError(e.message || t('profile.vehicles.load-error')); });

        return () => { cancelled = true; };
    }, [getVehiclesByUserToken, t]);

    // Throws on error: the form shows it itself
    async function handleAdd(inputs) {
        const token = localStorage.getItem('token');
        const created = await postVehicle(inputs, token);

        setVehicles((prev) => [...(prev ?? []), created]);
        setAdding(false);
        setError('');
        setMessage(t('profile.vehicles.added'));
    }

    // Throws on error: the card shows it itself
    async function handleSave(id, inputs) {
        const token = localStorage.getItem('token');
        const saved = await patchVehicle(id, inputs, token);

        setVehicles((prev) => prev.map((v) => (v.id === id ? { ...v, ...inputs, ...saved } : v)));
        setError('');
        setMessage(t('profile.vehicles.updated'));
    }

    async function handleDelete(id) {
        const token = localStorage.getItem('token');
        try {
            await deleteVehicle(id, token);
            setVehicles((prev) => prev.filter((v) => v.id !== id));
            setError('');
            setMessage(t('profile.vehicles.deleted'));
        } catch (e) {
            setMessage('');
            setError(e.message || t('profile.vehicles.delete-error'));
        }
    }

    return (
        <section className="profile-tab-panel profile-vehicles-panel" id="panel-vehicles" role="tabpanel" aria-labelledby="tab-vehicles">
            <h2>{t('profile.tabs.vehicles')}</h2>
            <p className="profile-tab-description">
                {t('profile.vehicles.description')}
            </p>

            {error && <p role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}

            {adding ? (
                <AddVehicleForm onAdd={handleAdd} onCancel={() => setAdding(false)} />
            ) : (
                <button className="profile-add-vehicle-button" type="button" onClick={() => { setMessage(''); setAdding(true); }}>
                    <span aria-hidden="true">+</span> {t('profile.vehicles.add-button')}
                </button>
            )}

            {vehicles === null && !error && <p>{t('profile.loading')}</p>}
            {vehicles?.length === 0 && <p>{t('profile.vehicles.empty')}</p>}

            <ul className="vehicle-list profile-vehicle-list">
                {vehicles?.map((v) => (
                    <VehicleCardProfile key={v.id} vehicle={v} onSave={handleSave} onDelete={handleDelete} />
                ))}
            </ul>
        </section>
    );
};

export default VehiclesTab;
