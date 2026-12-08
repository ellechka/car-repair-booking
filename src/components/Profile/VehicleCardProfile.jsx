import { useState } from 'react';
import { trimFields, isUnchanged } from '../../utils/formHelpers.js';
import carIcon from '../../assets/svg_icons/car-svgrepo-com.svg';

const VEHICLE_FIELDS = ['make', 'model', 'year', 'plate', 'vin'];
const FIELD_LABELS = { make: 'Make', model: 'Model', year: 'Year', plate: 'Plate', vin: 'VIN' };

const VehicleCardProfile = ({ vehicle, onSave, onDelete }) => {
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
            setError('Make, model and plate cannot be empty.');
            return;
        }

        setSaving(true);
        try {
            // Convert the year to a number, or NULL if it is empty
            await onSave(vehicle.id, { ...updated, year: Number(updated.year) || null });
            setEditing(false);
        } catch (requestError) {
            setError(requestError.message || 'Failed to save vehicle.');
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
                    <p>Plate: {vehicle.plate}</p>
                    <p>VIN-number: {vehicle.vin || 'Not provided'}</p>
                </div>
                <div className="vehicle-card-actions">
                    <button type="button" onClick={startEditing}>Edit</button>
                    <button type="button" onClick={() => onDelete(vehicle.id)}>Delete</button>
                </div>
            </li>
        );
    }

    return (
        <li className="vehicle-card vehicle-card-editing">
            <form onSubmit={handleSubmit}>
                {VEHICLE_FIELDS.map((field) => (
                    <label key={field}>
                        {FIELD_LABELS[field]}
                        <input
                            name={field}
                            type={field === 'year' ? 'number' : 'text'}
                            value={draft[field]}
                            onChange={handleChange}
                        />
                    </label>
                ))}

                {error && <p role="alert">{error}</p>}
                <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                <button type="button" onClick={cancelEditing}>Cancel</button>
            </form>
        </li>
    );
};

export default VehicleCardProfile;
