import React from 'react';
import {Link} from 'react-router-dom';
import * as FaIcons from 'react-icons/fa';
import './reportCards.css';
import {useI18n} from '../i18n';

/**
 * The three reports a doctor can open, as cards.
 *
 * The cards used to be three copies of the same stock photograph of the same
 * man, each with the report's title repeated in its own description, and the
 * third one opened the report that printed the department *code* instead of its
 * name. Each card now has its own icon and its own colour, one sentence on what
 * the report answers, and the address of the report that actually answers it.
 */
const CARDS = [
    {
        key: 'ta',
        title: 'Teaching assistant performance',
        icon: <FaIcons.FaChalkboardTeacher/>,
        accent: '#5c66d0',
        path: '/Reports/DoctorReport',
        summary: 'One course at a time: each teaching assistant who taught it, the score students gave them, and the average mark of the students they taught.',
        question: 'How was this course taught?',
    },
    {
        key: 'attendance',
        title: 'Attendance against marks',
        icon: <FaIcons.FaCalendarCheck/>,
        accent: '#2f9e77',
        path: '/Reports/DoctorReport4',
        summary: 'One row per student in a course: the mark they earned and the share of sessions they attended.',
        question: 'Does attendance show up in the marks?',
    },
    {
        key: 'department',
        title: 'Performance by department',
        icon: <FaIcons.FaBuilding/>,
        accent: '#b4632f',
        path: '/Reports/DoctorReport5',
        summary: 'One course, split by the department each student belongs to, with the average mark of each group.',
        question: 'Where do the students in this course come from, and how do they do?',
    },
];

export default function ReportCards() {
    const {t} = useI18n();

    return (
        <div className="report-cards">
            {CARDS.map((card) => (
                <article className="report-card" key={card.title} style={{borderTopColor: card.accent}}>
                    <span className="report-card__icon" style={{background: card.accent}} aria-hidden="true">
                        {card.icon}
                    </span>
                    <h3 className="report-card__title">{t(`cards.${card.key}.title`, card.title)}</h3>
                    <p className="report-card__question">{t(`cards.${card.key}.question`, card.question)}</p>
                    <p className="report-card__summary">{t(`cards.${card.key}.summary`, card.summary)}</p>
                    <Link className="report-card__link" to={card.path} style={{color: card.accent}}>
                        {t('cards.open', 'Open the report')}
                    </Link>
                </article>
            ))}
        </div>
    );
}
