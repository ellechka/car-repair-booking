import './Services.css';
import { Link } from "react-router";
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../AuthContext';
import { useServiceAdmin, useServices } from '../../hooks/apiHooks';
import formatPrice from '../../utils/formatPrice';
import searchIcon from '../../assets/svg_icons/search-svgrepo-com.svg';
import { useTranslation } from 'react-i18next';

/*
This is a services page. The page shows all available services, which can be filttered by search.
The page also can redirect to pages "Contact" and "Booking" by buttons.
Employees and admins can also add, edit and delete services here.
*/

const EMPTY_DRAFT = { name: '', description: '', price: '', duration: '' };

// Images are served at /api/uploads
const UPLOADS_URL = import.meta.env.VITE_AUTH_API.replace('/v1', '/uploads');

// Turns a service from the API into form values (price in euros as text)
const toDraft = (service) => ({
    name: service.name,
    description: service.description || '',
    price: (service.price_cents / 100).toFixed(2),
    duration: String(service.duration_minutes),
});

// Turns form values into the fields the API expects
const toFields = (draft) => ({
    name: draft.name.trim(),
    description: draft.description.trim() || null,
    price_cents: Math.round(Number(draft.price) * 100),
    duration_minutes: Number(draft.duration),
});

// The backend refuses to delete a service that is used in bookings (409)
const friendlyError = (message) =>
    message.includes('used by existing bookings')
        ? "This service is used in bookings and can't be deleted."
        : message;

// One table row with inputs, used both for adding and for editing a service
const ServiceEditorRow = ({ draft, setDraft, onSave, onCancel, saving }) => {
    const {t} = useTranslation();

    const change = (event) => {
        const { name, value } = event.target;
        setDraft((current) => ({ ...current, [name]: value }));
    };

    return (
        <tr className="is-editing">
            <th scope="row">
                <input className="service-input" name="name" value={draft.name} onChange={change} placeholder={t("editing-mode-services.placeholder-name")} aria-label={t("editing-mode-services.name")} />
            </th>
            <td>
                <textarea className="service-input" name="description" value={draft.description} onChange={change} placeholder={t("editing-mode-services.placeholder-description")} aria-label={t("editing-mode-services.description")} rows="2" />
            </td>
            <td>
                <input className="service-input" name="duration" type="number" min="1" value={draft.duration} onChange={change} placeholder={t("editing-mode-services.placeholder-duration")} aria-label={t("editing-mode-services.duration")} />
            </td>
            <td>
                <input className="service-input" name="price" type="number" min="0" step="0.01" value={draft.price} onChange={change} placeholder={t("editing-mode-services.placeholder-price")} aria-label={t("editing-mode-services.price")} />
            </td>
            <td>
                <div className="service-actions">
                    <button type="button" className="service-book-button" onClick={onSave} disabled={saving}>{t("editing-buttons.save")}</button>
                    <button type="button" className="service-secondary-button" onClick={onCancel} disabled={saving}>{t("editing-buttons.cancel")}</button>
                </div>
            </td>
        </tr>
    );
};

const ServiceEditDialog = ({ draft, setDraft, error, onSave, onCancel, saving }) => {
    const {t} = useTranslation();
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        dialog.showModal();
        return () => {
            if (dialog.open) dialog.close();
        };
    }, []);

    const change = (event) => {
        const { name, value } = event.target;
        setDraft((current) => ({ ...current, [name]: value }));
    };

    const submit = (event) => {
        event.preventDefault();
        onSave();
    };

    return (
        <dialog
            ref={dialogRef}
            className="service-edit-dialog"
            aria-labelledby="edit-service-title"
            onCancel={onCancel}
        >
            <button className="service-edit-dialog-close" type="button" onClick={onCancel} aria-label={t("editing-buttons.close")}>
                ×
            </button>
            <h2 id="edit-service-title">{t("editing-mode-services.title")}</h2>
            <form onSubmit={submit} className="service-edit-dialog-form">
                <label>
                    {t("editing-mode-services.name")}
                    <input className="service-input" name="name" value={draft.name} onChange={change} required />
                </label>
                <label>
                    {t("editing-mode-services.description")}
                    <textarea className="service-input" name="description" value={draft.description} onChange={change} rows="3" />
                </label>
                <label>
                    {t("editing-mode-services.duration")}
                    <input className="service-input" name="duration" type="number" min="1" value={draft.duration} onChange={change} required />
                </label>
                <label>
                    {t("editing-mode-services.price")}
                    <input className="service-input" name="price" type="number" min="0" step="0.01" value={draft.price} onChange={change} required />
                </label>
                {error && <p className="services-admin-error" role="alert">{error}</p>}
                <button className="service-book-button" type="submit" disabled={saving}>
                    {saving ? t("editing-buttons.saving") : t("editing-buttons.save")}
                </button>
                <button className="service-edit-dialog-cancel" type="button" onClick={onCancel} disabled={saving}>
                    {t("editing-buttons.cancel")}
                </button>
            </form>
        </dialog>
    );
};

// Modal that asks staff to confirm deleting a service, Escape closes it like Cancel
const DeleteDialog = ({ service, error, onConfirm, onCancel }) => {
    const {t} = useTranslation();
    const ref = useRef(null);
    useEffect(() => {
        if (!ref.current.open) ref.current.showModal();
    }, []);

    return (
        <dialog ref={ref} className="delete-dialog" onClose={onCancel}>
            <h2>{t("editing-mode-services.delete-title")}</h2>
            <p>"{service.name}" {t("editing-mode-services.delete-subtitle")}</p>
            {error && <p className="services-admin-error">{error}</p>}
            <div className="service-actions">
                <button type="button" className="service-secondary-button" onClick={onCancel} autoFocus>{t("editing-buttons.cancel")}</button>
                <button type="button" className="service-danger-button" onClick={onConfirm}>{t("editing-buttons.delete")}</button>
            </div>
        </dialog>
    );
};

const Services = () => {
    const {t} = useTranslation();
    const { isAuthenticated, userRole } = useAuth();
    const isStaff = isAuthenticated && ['employee', 'admin'].includes(userRole);
    const isAdmin = isAuthenticated && userRole === 'admin';
    const { services, error, reload } = useServices();
    const { createService, updateService, deleteService, uploadServiceImage } = useServiceAdmin();

    // Stores the search query entered by user
    const [searchQuery, setSearchQuery] = useState('');

    // Staff editing state: which row is edited ('new' for the add row), its values, and delete confirmation
    const [editingId, setEditingId] = useState(null);
    const [draft, setDraft] = useState(EMPTY_DRAFT);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [adminError, setAdminError] = useState('');
    const [saving, setSaving] = useState(false);

    // Keeps services whose name or description matches the search query
    const filteredServices = services.filter((service) => {
        const query = searchQuery.trim().toLocaleLowerCase();
        return `${service.name} ${service.description || ''}`.toLocaleLowerCase().includes(query);
    });

    const startAdd = () => {
        setEditingId('new');
        setDraft(EMPTY_DRAFT);
        setAdminError('');
    };

    const startEdit = (service) => {
        setEditingId(service.id);
        setDraft(toDraft(service));
        setEditDialogOpen(window.matchMedia('(max-width: 1376px)').matches);
        setAdminError('');
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditDialogOpen(false);
        setAdminError('');
    };

    const save = async () => {
        const fields = toFields(draft);
        setSaving(true);
        setAdminError('');
        try {
            if (editingId === 'new') {
                await createService(fields);
            } else {
                // Send only the fields that changed
                const original = toFields(toDraft(services.find((s) => s.id === editingId)));
                const changed = Object.fromEntries(
                    Object.entries(fields).filter(([key, value]) => value !== original[key])
                );
                if (Object.keys(changed).length > 0) {
                    await updateService(editingId, changed);
                }
            }
            await reload();
            setEditingId(null);
            setEditDialogOpen(false);
        } catch (err) {
            setAdminError(friendlyError(err.message));
        } finally {
            setSaving(false);
        }
    };

    const remove = async () => {
        setAdminError('');
        try {
            await deleteService(deleteTarget.id);
            await reload();
            setDeleteTarget(null);
        } catch (err) {
            setAdminError(friendlyError(err.message));
        }
    };

    //upload the chosen file as the service's new image
    const changeImage = async (service, event) => {
        const file = event.target.files[0];
        event.target.value = '';
        if (!file) return;
        setAdminError('');
        try {
            await uploadServiceImage(service.id, file);
            await reload();
        } catch (err) {
            setAdminError(err.message);
        }
    };

    const cancelDelete = () => {
        setDeleteTarget(null);
        setAdminError('');
    };

    const editorProps = { draft, setDraft, onSave: save, onCancel: cancelEdit, saving };

    return (
    <main className="services-page">
        <header className="services-intro">
            <h1>{t("services.title", "Services")}</h1>
            <p>{t("services.description")}</p>
        </header>

        <section className="services-section" aria-labelledby="services-heading">
            <div className="services-section-heading">
                <div className="services-section-title">
                    <h2 id="services-heading">{t("services.available")}</h2>
                    <span className="services-count">
                        {filteredServices.length}{' '}
                        {t(filteredServices.length === 1 ? "services.service" : "services.services")}
                    </span>
                </div>
                <div className="services-search-row">
                    <label className="services-search">
                        {/* Lets the user filter services by name or description */}
                        <input type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder={t("services.search-placeholder")} />
                        <img src={searchIcon} alt="" aria-hidden="true" />
                    </label>
                    {isStaff && (
                        <button type="button" className="service-book-button" onClick={startAdd} disabled={editingId !== null}>
                            {t("services.add")}
                        </button>
                    )}
                </div>
            </div>

            {error && <p className="services-admin-error" role="alert">{error}</p>}
            {adminError && !deleteTarget && <p className="services-admin-error" role="alert">{adminError}</p>}

            <div className="services-table-wrapper">
                <table className="services-table">
                    <thead>
                    <tr>
                        <th scope="col">{t("services.column-service")}</th>
                        <th scope="col">{t("services.column-description")}</th>
                        <th scope="col">{t("services.column-duration")}</th>
                        <th scope="col">{t("services.column-price")}</th>
                        <th scope="col">
                            {isStaff ? t("services.column-actions") : <span className="visually-hidden">{t("services.book-accessible")}</span>}
                        </th>
                    </tr>
                    </thead>

                    <tbody>
                    {isStaff && editingId === 'new' && <ServiceEditorRow {...editorProps} />}

                    {/* If there are matching services, show each one as a row in the table */}
                    {filteredServices.length > 0 ? (
                        filteredServices.map((service) =>
                            isStaff && editingId === service.id && !editDialogOpen ? (
                                <ServiceEditorRow key={service.id} {...editorProps} />
                            ) : (
                                <tr key={service.id}>
                                    <th scope="row" className="service-name">
                                        {service.image && (
                                            <img className="service-image" src={`${UPLOADS_URL}/${service.image}`} alt={service.name} />
                                        )}
                                        {service.name}
                                    </th>
                                    <td className="service-description">{service.description || t("services.details-on-request")}</td>
                                    <td>{service.duration_minutes} min</td>
                                    <td className="service-price">{formatPrice(service.price_cents)}</td>
                                    <td>
                                        <button type="button" className="service-details-button">
                                            {t("services.see-details")}
                                        </button>
                                        {!isStaff ? (
                                            <Link className="service-book-button" to="/booking" state={{ service }}>
                                                {t("services.book")}
                                            </Link>
                                        ) : (
                                            <div className="service-actions">
                                                <button type="button" className="service-secondary-button" onClick={() => startEdit(service)} disabled={editingId !== null || saving}>{t("editing-buttons.edit")}</button>
                                                <button type="button" className="service-danger-button" onClick={() => { setDeleteTarget(service); setAdminError(''); }} disabled={editingId !== null || saving}>{t("editing-buttons.delete")}</button>
                                                 {isAdmin && (
                                                    <label className="service-secondary-button service-image-button">
                                                        {t("services.change-image")}
                                                        <input type="file" accept="image/*" onChange={(event) => changeImage(service, event)} />
                                                    </label>
                                                )}
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            )
                        )
                    ) : (
                        <tr>
                            {/* Shows a message when no services are available on display */}
                            <td className="services-empty" colSpan="5">
                                {searchQuery.trim()
                                    ? t("services.no-search-results")
                                    : t("services.empty")}
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>

            <p className="services-note">
                {t("services.duration-note")}
            </p>
            <p><Link className="service-contact-button" to="/contact">{t("guest-page.help-section-contact-link")}</Link></p>
        </section>

        {deleteTarget && (
            <DeleteDialog service={deleteTarget} error={adminError} onConfirm={remove} onCancel={cancelDelete} />
        )}
        {editDialogOpen && (
            <ServiceEditDialog
                draft={draft}
                setDraft={setDraft}
                error={adminError}
                onSave={save}
                onCancel={cancelEdit}
                saving={saving}
            />
        )}
    </main>
    );
};

export default Services;
