import React, {useRef, useState} from "react";
import API_BASE from '../api';
import Navbar from "../Navbar/Horizontal/Navbar";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import PageIntro from '../components/PageIntro';
import {useI18n} from '../i18n';
import './Contact.css';

/**
 * Writing to the unit.
 *
 * The page used to be a form pinned to the middle of the window with
 * `position: absolute`, so on a phone it started part-way across the screen and
 * ran off the edge, its labels were plain English with no required marks, and
 * its button said "Send" in an Arabic page. It is the same shell as every other
 * page now: the intro that says what the page is for, four labelled fields, the
 * messages under the field they belong to, and one primary button that says what
 * it is doing while it works.
 *
 * The form posts to the API, which sends the message from the academy's own
 * mailbox. Nothing here needs a key: the address it goes to is a setting on the
 * server, not something a reader of this file can change.
 */
const Contact = () => {
    const {t} = useI18n();
    const form = useRef();
    const [status, setStatus] = useState(null);
    const [sending, setSending] = useState(false);
    const [errors, setErrors] = useState({});

    // The field is checked here before the call, so the reader is told under the
    // field rather than by a sentence at the foot of the form.
    const validate = () => {
        const fields = new FormData(form.current);
        const next = {};

        if (!String(fields.get('user_name') || '').trim()) {
            next.user_name = t('contact.err.name', 'Write your name so the reply has someone to address.');
        }

        const email = String(fields.get('user_email') || '').trim();

        if (!email) {
            next.user_email = t('contact.err.emailRequired', 'We need an address to reply to.');
        } else if (!/^[^@\s]+@[^@\s.]+\.[^@\s]+$/.test(email)) {
            next.user_email = t('contact.err.emailFormat', 'That does not look like an email address.');
        }

        if (!String(fields.get('subject') || '').trim()) {
            next.subject = t('contact.err.subject', 'Write a subject so the message is filed under it.');
        }

        const message = String(fields.get('message') || '').trim();

        if (!message) {
            next.message = t('contact.err.message', 'Write a message and we will answer it.');
        } else if (message.length > 2000) {
            next.message = t('contact.err.messageLong', 'Keep the message under 2000 characters.');
        }

        setErrors(next);

        return Object.keys(next).length === 0;
    };

    const sendEmail = async (e) => {
        e.preventDefault();

        setStatus(null);

        if (!validate()) {
            return;
        }

        const fields = new FormData(form.current);
        setSending(true);

        try {
            const response = await fetch(`${API_BASE}/api/contact`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json', Accept: 'application/json'},
                body: JSON.stringify({
                    name: fields.get('user_name'),
                    email: fields.get('user_email'),
                    subject: fields.get('subject'),
                    message: fields.get('message'),
                }),
            });

            const payload = await response.json().catch(() => ({}));

            if (!response.ok) {
                // A field the API refuses is shown under that field; anything
                // else is one sentence at the foot of the form.
                if (payload.errors) {
                    const under = {};

                    if (payload.errors.name) under.user_name = t('contact.err.name', 'Write your name so the reply has someone to address.');
                    if (payload.errors.email) under.user_email = t('contact.err.emailFormat', 'That does not look like an email address.');
                    if (payload.errors.subject) under.subject = t('contact.err.subject', 'Write a subject so the message is filed under it.');
                    if (payload.errors.message) under.message = t('contact.err.message', 'Write a message and we will answer it.');

                    setErrors(under);
                } else {
                    setStatus({
                        kind: 'error',
                        text: payload.message || t('contact.err.send', 'The message could not be sent. Check your connection and try again.'),
                    });
                }
            } else {
                setStatus({kind: 'ok', text: t('contact.sent', 'Thank you - your message is on its way.')});
                setErrors({});
                form.current.reset();
            }
        } catch (error) {
            setStatus({
                kind: 'error',
                text: t('contact.err.send', 'The message could not be sent. Check your connection and try again.'),
            });
        } finally {
            setSending(false);
        }
    };

    return (
        <React.Fragment>
            <Navbar/>

            <main className="page-shell contact-page">
                <PageIntro
                    title={t('contact.title', 'Contact us')}
                    summary={t('contact.summary', "Write to the unit that keeps the faculty's teaching records. Your message reaches the unit's own mailbox, and the reply goes to the address you write here.")}
                    columns={[
                        [t('contact.col1', 'Your name'), t('contact.col1Body', 'So the reply has someone to address.')],
                        [t('contact.col2', 'Your email'), t('contact.col2Body', 'Where the answer is sent. Use an address you actually read.')],
                        [t('contact.col3', 'Subject'), t('contact.col3Body', 'One line on what the message is about, so it is filed under it.')],
                        [t('contact.col4', 'Message'), t('contact.col4Body', 'The question or the fault in your own words. The course, the report and the term help us answer it.')],
                    ]}
                    takeaway={t('contact.takeaway', 'A message that names the course, the report and the term can be answered in one reply; one that does not usually needs a second.')}
                />

                <form className="contact-form" ref={form} onSubmit={sendEmail} noValidate>
                    <div className="contact-field">
                        <label className="contact-label contact-label--required" htmlFor="contact-name">
                            {t('contact.name', 'Name')}
                        </label>
                        <input
                            id="contact-name"
                            className={errors.user_name ? 'contact-input contact-input--invalid' : 'contact-input'}
                            type="text"
                            name="user_name"
                            autoComplete="name"
                            placeholder={t('contact.namePlaceholder', 'Your full name')}
                            aria-invalid={errors.user_name ? 'true' : 'false'}
                            aria-describedby={errors.user_name ? 'contact-name-error' : undefined}
                        />
                        {errors.user_name && (
                            <p className="contact-field-error" id="contact-name-error" role="alert">{errors.user_name}</p>
                        )}
                    </div>

                    <div className="contact-field">
                        <label className="contact-label contact-label--required" htmlFor="contact-email">
                            {t('contact.email', 'Email')}
                        </label>
                        <input
                            id="contact-email"
                            className={errors.user_email ? 'contact-input contact-input--invalid' : 'contact-input'}
                            type="email"
                            name="user_email"
                            autoComplete="email"
                            placeholder={t('contact.emailPlaceholder', 'you@fci-cu.edu.eg')}
                            aria-invalid={errors.user_email ? 'true' : 'false'}
                            aria-describedby={errors.user_email ? 'contact-email-error' : undefined}
                        />
                        {errors.user_email && (
                            <p className="contact-field-error" id="contact-email-error" role="alert">{errors.user_email}</p>
                        )}
                    </div>

                    <div className="contact-field">
                        <label className="contact-label contact-label--required" htmlFor="contact-subject">
                            {t('contact.subject', 'Subject')}
                        </label>
                        <input
                            id="contact-subject"
                            className={errors.subject ? 'contact-input contact-input--invalid' : 'contact-input'}
                            type="text"
                            name="subject"
                            placeholder={t('contact.subjectPlaceholder', 'What the message is about')}
                            aria-invalid={errors.subject ? 'true' : 'false'}
                            aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                        />
                        {errors.subject && (
                            <p className="contact-field-error" id="contact-subject-error" role="alert">{errors.subject}</p>
                        )}
                    </div>

                    <div className="contact-field">
                        <label className="contact-label contact-label--required" htmlFor="contact-message">
                            {t('contact.message', 'Message')}
                        </label>
                        <textarea
                            id="contact-message"
                            className={errors.message ? 'contact-input contact-textarea contact-input--invalid' : 'contact-input contact-textarea'}
                            name="message"
                            rows={6}
                            placeholder={t('contact.messagePlaceholder', 'Write your message here')}
                            aria-invalid={errors.message ? 'true' : 'false'}
                            aria-describedby={errors.message ? 'contact-message-error' : undefined}
                        />
                        {errors.message && (
                            <p className="contact-field-error" id="contact-message-error" role="alert">{errors.message}</p>
                        )}
                    </div>

                    <button type="submit" className="contact-submit" disabled={sending}>
                        {sending ? t('contact.sending', 'Sending...') : t('contact.send', 'Send')}
                    </button>

                    {status && (
                        <p className={status.kind === 'ok' ? 'contact-status contact-status--ok' : 'contact-status contact-status--error'}
                           role="status">
                            {status.text}
                        </p>
                    )}
                </form>
            </main>

            <Navbar2/>
        </React.Fragment>
    );
};

export default Contact;
