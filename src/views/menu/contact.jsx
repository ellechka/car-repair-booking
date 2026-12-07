import { useState } from "react";
import { useContact } from "../../hooks/contactHooks";
import "../Login.css";
import "./Contact.css";

const regexEmail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const EMPTY_FORM = { name: "", email: "", phone: "", subject: "", message: "" };

const Contact = () => {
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
            nextErrors.name = "Please enter your name";
        }

        if (!form.email.trim()) {
            nextErrors.email = "Please enter your email";
        } else if (!regexEmail.test(form.email)) {
            nextErrors.email = "Please enter a correct email";
        }

        if (!form.message.trim()) {
            nextErrors.message = "Please write a message";
        }

        setErrors(nextErrors);
        if (Object.keys(nextErrors).length === 0) {
            setSending(true);
            try {
                const result = await postContactMessage({
                    name: form.name,
                    email: form.email,
                    phone: form.phone,
                    subject: form.subject,
                    message: form.message,
                });
                setMessage(result.message);
                setForm(EMPTY_FORM);
            } catch (error) {
                setErrors({ send: error.message });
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
                        <h1 id="contact-info-title">Contact us</h1>
                        <h2>Questions about a repair, a price or a booking? We are happy to help.</h2>
                        <div className="login-card contact-details">
                            <p><strong>Autokorjaamo</strong></p>
                            <p>Address: Mannerheimintie 1, 00101, Helsinki, Finland</p>
                            <p>Phone: +358 12 345 6789</p>
                            <p>Email: email@example.com</p>
                            <p className="opening-hours">Opening hours: Mon–Sat 8–20</p>
                            <p className="closed-hours">Closed on holidays and Sundays</p>
                        </div>
                    </section>

                    <section className="auth-column" aria-labelledby="contact-form-title">
                        <h1 id="contact-form-title">Send a message</h1>
                        <h2>We usually answer within one working day.</h2>

                        <div className="login-card">
                            <form onSubmit={handleSubmit} noValidate>
                                <div className="form-field">
                                    <label htmlFor="contact-name">Name</label>
                                    <input
                                        id="contact-name"
                                        name="name"
                                        type="text"
                                        autoComplete="name"
                                        value={form.name}
                                        placeholder="Your first and last names"
                                        onChange={handleChange}
                                        aria-invalid={Boolean(errors.name)} />
                                    {errors.name && <span className="field-error">{errors.name}</span>}
                                </div>

                                <div className="form-field">
                                    <label htmlFor="contact-email">Email</label>
                                    <input
                                        id="contact-email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        value={form.email}
                                        placeholder="example@email.com"
                                        onChange={handleChange}
                                        aria-invalid={Boolean(errors.email)} />
                                    {errors.email && <span className="field-error">{errors.email}</span>}
                                </div>

                                <div className="form-field">
                                    <label htmlFor="contact-phone">Phone (optional)</label>
                                    <input
                                        id="contact-phone"
                                        name="phone"
                                        type="tel"
                                        autoComplete="tel"
                                        value={form.phone}
                                        placeholder="+358123456789"
                                        onChange={handleChange} />
                                </div>

                                <div className="form-field">
                                    <label htmlFor="contact-subject">Subject (optional)</label>
                                    <input
                                        id="contact-subject"
                                        name="subject"
                                        type="text"
                                        maxLength={150}
                                        value={form.subject}
                                        placeholder="Please write your subject"
                                        onChange={handleChange} />
                                </div>

                                <div className="form-field">
                                    <label htmlFor="contact-message">Message</label>
                                    <textarea
                                        id="contact-message"
                                        name="message"
                                        rows={6}
                                        maxLength={5000}
                                        value={form.message}
                                        onChange={handleChange}
                                        placeholder="Please write your message"
                                        aria-invalid={Boolean(errors.message)} />
                                    {errors.message && <span className="field-error">{errors.message}</span>}
                                </div>

                                <button className="submit-button" type="submit" disabled={sending}>
                                    {sending ? "Sending…" : "Send message"}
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
