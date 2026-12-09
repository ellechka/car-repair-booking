import { useState } from "react";
import { useContact } from "../../hooks/contactHooks";
import { useTranslation } from "react-i18next";
import "../Login.css";
import "./Contact.css";

const regexEmail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const EMPTY_FORM = { name: "", email: "", phone: "", subject: "", message: "" };

const Contact = () => {
    const { t } = useTranslation();
    const { postContactMessage } = useContact();

    const [form, setForm] = useState(EMPTY_FORM);
    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState("");
    const [sending, setSending] = useState(false);

    function handleChange(event) {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
        setErrors((current) => ({ ...current, [name]: "", send: "" }));
        setMessage("");
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const nextErrors = {};

        if (!form.name.trim()) {
            nextErrors.name = t("contact.validation-name");
        }

        if (!form.email.trim()) {
            nextErrors.email = t("contact.validation-email");
        } else if (!regexEmail.test(form.email)) {
            nextErrors.email = t("contact.validation-email-invalid");
        }

        if (!form.message.trim()) {
            nextErrors.message = t("contact.validation-message");
        }

        setErrors(nextErrors);
        if (Object.keys(nextErrors).length === 0) {
            setSending(true);
            try {
                await postContactMessage({
                    name: form.name,
                    email: form.email,
                    phone: form.phone,
                    subject: form.subject,
                    message: form.message,
                });
                setMessage(t("contact.success"));
                setForm(EMPTY_FORM);
            } catch (error) {
                setErrors({ send: t("contact.send-error", { error: error.message }) });
            } finally {
                setSending(false);
            }
        }
    }

    return (
        <div className="guest-page">
            <main className="login-page">
                <div className="auth-panels">
                    <section className="auth-column" aria-labelledby="contact-info-title">
                        <h1 id="contact-info-title">{t("contact.title")}</h1>
                        <h2>{t("contact.intro")}</h2>
                        <div className="login-card contact-details">
                            <p><strong>{t("contact.business-name")}</strong></p>
                            <p>{t("contact.address")}</p>
                            <p>{t("contact.phone")}</p>
                            <p>{t("contact.email")}</p>
                            <p className="opening-hours">{t("contact.opening-hours")}</p>
                            <p className="closed-hours">{t("contact.closed-hours")}</p>
                        </div>
                    </section>

                    <section className="auth-column" aria-labelledby="contact-form-title">
                        <h1 id="contact-form-title">{t("contact.form-title")}</h1>
                        <h2>{t("contact.response-time")}</h2>

                        <div className="login-card">
                            <form onSubmit={handleSubmit} noValidate>
                                <div className="form-field">
                                    <label htmlFor="contact-name">{t("contact.name")}</label>
                                    <input
                                        id="contact-name"
                                        name="name"
                                        type="text"
                                        autoComplete="name"
                                        value={form.name}
                                        placeholder={t("contact.name-placeholder")}
                                        onChange={handleChange}
                                        aria-invalid={Boolean(errors.name)} />
                                    {errors.name && <span className="field-error">{errors.name}</span>}
                                </div>

                                <div className="form-field">
                                    <label htmlFor="contact-email">{t("contact.email-label")}</label>
                                    <input
                                        id="contact-email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        value={form.email}
                                        placeholder={t("contact.email-placeholder")}
                                        onChange={handleChange}
                                        aria-invalid={Boolean(errors.email)} />
                                    {errors.email && <span className="field-error">{errors.email}</span>}
                                </div>

                                <div className="form-field">
                                    <label htmlFor="contact-phone">{t("contact.phone-label")}</label>
                                    <input
                                        id="contact-phone"
                                        name="phone"
                                        type="tel"
                                        autoComplete="tel"
                                        value={form.phone}
                                        placeholder={t("contact.phone-placeholder")}
                                        onChange={handleChange} />
                                </div>

                                <div className="form-field">
                                    <label htmlFor="contact-subject">{t("contact.subject-label")}</label>
                                    <input
                                        id="contact-subject"
                                        name="subject"
                                        type="text"
                                        maxLength={150}
                                        value={form.subject}
                                        placeholder={t("contact.subject-placeholder")}
                                        onChange={handleChange} />
                                </div>

                                <div className="form-field">
                                    <label htmlFor="contact-message">{t("contact.message-label")}</label>
                                    <textarea
                                        id="contact-message"
                                        name="message"
                                        rows={6}
                                        maxLength={5000}
                                        value={form.message}
                                        onChange={handleChange}
                                        placeholder={t("contact.message-placeholder")}
                                        aria-invalid={Boolean(errors.message)} />
                                    {errors.message && <span className="field-error">{errors.message}</span>}
                                </div>

                                <button className="submit-button" type="submit" disabled={sending}>
                                    {sending ? t("contact.sending") : t("contact.send")}
                                </button>

                                {message && (
                                    <p className="form-message" role="status">{message}</p>
                                )}
                                {errors.send && (
                                    <p className="field-error" role="alert">{errors.send}</p>
                                )}
                            </form>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
};

export default Contact;
