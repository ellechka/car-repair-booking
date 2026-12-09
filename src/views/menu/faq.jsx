import { Link } from "react-router";
import {faqSections} from '../../data/faq.js';
import './faq.css';
import { useTranslation } from 'react-i18next';

const FAQ = () => {
    const {t} = useTranslation();
    return (
        <main className="faq-page" aria-labelledby="faq-title">
            <h1 id="faq-title">{t("faq.title")}</h1>
            <p className="faq-subtitle">{t("faq.subtitle")}</p>

            {faqSections.map((section) => (
                <section key={section.id} className="faq-card">
                    <h2>{t(`faq.sections.${section.id}.title`)}</h2>
                    {section.questions.map((item) => (
                        <details className="faq-item" key={item.id}>
                            <summary>{t(`faq.sections.${section.id}.questions.${item.id}.q`)}</summary>
                            <p>{t(`faq.sections.${section.id}.questions.${item.id}.a`)}</p>
                        </details>
                    ))}
                </section>
            ))}
            <section className="faq-card">
                <h2>{t("faq.card-title")}</h2>
                <p>{t("faq.card-subtitle")}</p>
                <Link to="/contact" className="faq-contact-link">
                    {t("navigation.contact")}
                </Link>
            </section>
        </main>
    )
};

export default FAQ;
