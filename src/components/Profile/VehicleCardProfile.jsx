import { useState } from 'react';
import { trimFields, isUnchanged } from '../../utils/formHelpers.js';
import carIcon from '../../assets/svg_icons/car-svgrepo-com.svg';
import {useTranslation} from 'react-i18next';

const VEHICLE_FIELDS = ['make', 'model', 'year', 'plate', 'vin'];
const VehicleCardProfile = ({ vehicle, onSave, onDelete }) => {
    const {t} = useTranslation();
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(trimFields(vehicle, VEHICLE_FIELDS));
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    // Reset the form with the current vehicle data before editing
    function startEditing() {
        setDraft(trimFields(vehicle, VEHICLE_FIELDS));
        setError('');
        setEditing(true);
    }

    function cancelEditing() {
        setError('');
        setEditing(false);
    }

    function handleChange(event) {
        const { name, value } = event.target;
        const cleanedValue = name === 'plate' ? value.toUpperCase() : value;
        setDraft((current) => ({ ...current, [name]: cleanedValue }));
        setError('');
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const updated = trimFields(draft, VEHICLE_FIELDS);

        // Skip saving if no changes have been made
        if (isUnchanged(updated, vehicle, VEHICLE_FIELDS)) {
            setEditing(false);
            return;
        }

        if (!updated.make || !updated.model || !updated.plate) {
            setError(t('profile.vehicles.required-fields'));
            return;
        }

        setSaving(true);
        try {
            // Convert the year to a number, or NULL if it is empty
            await onSave(vehicle.id, { ...updated, year: Number(updated.year) || null });
            setEditing(false);
        } catch (requestError) {
            setError(requestError.message || t('profile.vehicles.save-error'));
        } finally {
            setSaving(false);
        }
    }

    if (!editing) {
        return (
            <li className="vehicle-card">
                <div className="vehicle-card-heading">
                    <img src={carIcon} alt="" aria-hidden="true" />
                    <h3>{vehicle.make} {vehicle.model} {vehicle.year}</h3>
                </div>
                <div className="vehicle-card-details">
                    <p>{t('profile.vehicle-fields.plate')}: {vehicle.plate}</p>
                    <p>{t('profile.vehicle-fields.vin')}: {vehicle.vin || t('profile.not-provided')}</p>
                </div>
                <div className="vehicle-card-actions">
                    <button type="button" onClick={startEditing}>{t('editing-buttons.edit')}</button>
                    <button type="button" onClick={() => onDelete(vehicle.id)}>{t('editing-buttons.delete')}</button>
                </div>
            </li>
        );
    }

    return (
        <li className="vehicle-card vehicle-card-editing">
            <form onSubmit={handleSubmit}>
                {VEHICLE_FIELDS.map((field) => (
                    <label key={field}>
                        {t(`profile.vehicle-fields.${field}`)}
                        <input
                            name={field}
                            type={field === 'year' ? 'number' : 'text'}
                            value={draft[field]}
                            onChange={handleChange}
                        />
                    </label>
                ))}

                {error && <p role="alert">{error}</p>}
                <button type="submit" disabled={saving}>{saving ? t('profile.buttons.saving') : t('editing-buttons.save')}</button>
                <button type="button" onClick={cancelEditing}>{t('editing-buttons.cancel')}</button>
            </form>
        </li>
    );
};

export default VehicleCardProfile;
