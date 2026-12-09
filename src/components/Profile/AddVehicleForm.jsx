import { useEffect, useRef, useState } from 'react';
import { trimFields } from '../../utils/formHelpers.js';
import {useTranslation} from 'react-i18next';

const EMPTY_VEHICLE = { make: '', model: '', year: '', plate: '', vin: '' };
const VEHICLE_FIELDS = ['make', 'model', 'year', 'plate', 'vin'];
const AddVehicleForm = ({ onAdd, onCancel }) => {
    const {t} = useTranslation();
    const dialogRef = useRef(null);
    const [draft, setDraft] = useState(EMPTY_VEHICLE);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const dialog = dialogRef.current;
        dialog.showModal();
        return () => dialog.close();
    }, []);

    function handleChange(event) {
        const { name, value } = event.target;
        const cleanedValue = name === 'plate' ? value.toUpperCase() : value;
        setDraft((current) => ({ ...current, [name]: cleanedValue }));
        setError('');
    }

    async function handleSubmit(event) {
        event.preventDefault();

        // Trim whitespace from all vehicle fields before validation
        const newVehicle = trimFields(draft, VEHICLE_FIELDS);

        // Validate required fields before submitting the form
        if (!newVehicle.make || !newVehicle.model || !newVehicle.plate) {
            setError(t('profile.vehicles.required-fields'));
            return;
        }

        setSaving(true);
        try {
            // Convert the year to a number, or NULL if it is empty
            // The parent handles the API request and closes the form on success
            await onAdd({ ...newVehicle, year: Number(newVehicle.year) || null });
        } catch (requestError) {
            setError(requestError.message || t('profile.vehicles.add-error'));
            setSaving(false);
        }
    }

    return (
        <dialog
            ref={dialogRef}
            className="vehicle-dialog"
            aria-labelledby="new-vehicle-title"
            onCancel={onCancel}
        >
            <button className="vehicle-dialog-close" type="button" onClick={onCancel} aria-label={t('editing-buttons.close')}>
                ×
            </button>
            <h2 id="new-vehicle-title">{t('profile.vehicles.new-title')}</h2>
            <form onSubmit={handleSubmit} className="vehicle-dialog-form">
                {VEHICLE_FIELDS.map((field) => (
                    <label key={field}>
                        {field === 'vin'
                            ? `${t('profile.vehicle-fields.vin')} (${t('profile.optional')})`
                            : t(`profile.vehicle-fields.${field}`)}
                        <input
                            name={field}
                            type={field === 'year' ? 'number' : 'text'}
                            value={draft[field]}
                            onChange={handleChange}
                            placeholder={t('profile.vehicle-fields.value-placeholder')}
                            required={['make', 'model', 'plate'].includes(field)}
                        />
                    </label>
                ))}

                {error && <p role="alert">{error}</p>}
                <button type="submit" disabled={saving}>{saving ? t('profile.vehicles.adding') : t('profile.vehicles.add-button')}</button>
                <button className="vehicle-dialog-cancel" type="button" onClick={onCancel}>{t('editing-buttons.cancel')}</button>
            </form>
        </dialog>
    );
};

export default AddVehicleForm;
