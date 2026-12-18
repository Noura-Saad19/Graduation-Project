import {render} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import Navbar from './Navbar';
import {LanguageProvider} from '../../i18n';

/**
 * The top bar carries the brand, the language switch and the way out, and
 * nothing else.
 *
 * It used to repeat three entries that the drawer already carries - the
 * dashboard, the contact page and the about page - so the same navigation stood
 * twice on one screen. These hold the bar to being empty of links, in both
 * languages, so the duplicate cannot come back one entry at a time.
 */
function renderBar(lang = 'en') {
    localStorage.setItem('lang', lang);

    return render(
        <LanguageProvider>
            <MemoryRouter>
                <Navbar/>
            </MemoryRouter>
        </LanguageProvider>
    );
}

const anchors = () => Array.from(document.querySelectorAll('a'));
const texts = () => anchors().map((anchor) => anchor.textContent.trim()).filter(Boolean);
const hrefs = () => anchors().map((anchor) => anchor.getAttribute('href'));

afterEach(() => {
    localStorage.removeItem('lang');
    localStorage.removeItem('role');
});

test('the bar holds the brand, the language switch and the way out', () => {
    renderBar();

    expect(document.querySelector('.nav-brand')).toBeTruthy();
    expect(document.querySelector('.lang-switch')).toBeTruthy();
    expect(document.querySelector('.nav-signout')).toBeTruthy();
});

test('the bar repeats none of the entries the drawer owns, in English', () => {
    localStorage.setItem('role', 'dean');
    renderBar();

    expect(texts()).not.toContain('Dashboard');
    expect(texts()).not.toContain('Send Email');
    expect(texts()).not.toContain('About Us');

    // The addresses too, not only the words: a link could be relabelled and
    // still be the same second copy of the drawer's navigation.
    expect(hrefs()).not.toContain('/SendEmail/contact');
    expect(hrefs()).not.toContain('/about');
    expect(hrefs()).not.toContain('/Dashboards/ExecutiveDashboard');
});

test('the same holds in Arabic', () => {
    localStorage.setItem('role', 'dean');
    renderBar('ar');

    expect(texts()).not.toContain('لوحة المؤشرات');
    expect(texts()).not.toContain('مراسلة');
    expect(texts()).not.toContain('عن النظام');

    expect(document.querySelector('.nav-signout').getAttribute('aria-label')).toBe('تسجيل الخروج');
});
