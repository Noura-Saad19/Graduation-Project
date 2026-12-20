import {render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import NotFound from './NotFound';
import {LanguageProvider} from '../i18n';

/**
 * The not-found page says three things and offers two ways out.
 *
 * It used to be a narrow card at the top of an empty screen; what it said was
 * right, but a reader who mistyped an address had no idea which address had
 * failed and no obvious way back. These hold the page to the order the reader
 * needs: what happened, what to do, then the dashboard their own role opens and
 * the way to tell us about the link - in both languages.
 */
function renderPage(lang = 'en', role = null) {
    localStorage.setItem('lang', lang);

    if (role) {
        localStorage.setItem('role', role);
    }

    return render(
        <LanguageProvider>
            <MemoryRouter>
                <NotFound/>
            </MemoryRouter>
        </LanguageProvider>
    );
}

const linkTo = (href) => Array.from(document.querySelectorAll('a'))
    .find((anchor) => anchor.getAttribute('href') === href);

afterEach(() => {
    localStorage.removeItem('lang');
    localStorage.removeItem('role');
});

test('names the failure, and prints the address that failed', () => {
    renderPage();

    expect(screen.getByRole('heading', {level: 1}))
        .toHaveTextContent('That page does not exist');
    expect(screen.getByText('404')).toBeInTheDocument();
    expect(document.querySelector('.not-found__asked-path')).toBeTruthy();
});

test('sends a visitor with no session to the sign-in page, and says so', () => {
    renderPage();

    const primary = document.querySelector('.not-found__primary');

    expect(primary.getAttribute('href')).toBe('/');
    expect(primary).toHaveTextContent('Go to the sign-in page');
});

test('sends a signed-in account to the dashboard its role owns', () => {
    renderPage('en', 'qa');

    const primary = document.querySelector('.not-found__primary');

    expect(primary.getAttribute('href')).toBe('/Dashboards/QADashboard');
    expect(primary).toHaveTextContent('Back to the dashboard');
    expect(linkTo('/SendEmail/contact')).toHaveTextContent('Tell us about it');
});

test('speaks Arabic on the same page when the language is Arabic', () => {
    renderPage('ar', 'dean');

    expect(screen.getByRole('heading', {level: 1}))
        .toHaveTextContent('هذه الصفحة غير موجودة');
    expect(document.querySelector('.not-found__primary')).toHaveTextContent('العودة إلى لوحة التحكم');
    expect(document.querySelector('.not-found__secondary')).toHaveTextContent('أبلغنا عن المشكلة');
});
