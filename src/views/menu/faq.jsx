import { Link } from "react-router";
import {faqSections} from '../../data/faq.js';
import './faq.css';

const FAQ = () => (
  <main className="faq-page" aria-labelledby="faq-title">
    <h1 id="faq-title">Frequently Asked Questions</h1>
        <p className="faq-subtitle">Quick answers about booking, opening hours and repairs.</p>

    {faqSections.map((section) => (
      <section key={section.title} className="faq-card">
        <h2>{section.title}</h2>
        {section.questions.map((item) => (
          <details className="faq-item" key={item.q}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </section>
    ))}
    <section className="faq-card">
      <h2>Still have questions?</h2>
      <p>Send us a message and we will get back to you as soon as possible.</p>
      <Link to="/contact" className="faq-contact-link">
        Contact us
      </Link>
    </section>
  </main>
);

export default FAQ;
