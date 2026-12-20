# The two 404 pages

The system answers a wrong address in two places, because a wrong address reaches
it two ways: through the React application, and straight at Laravel.

## The application's page

`frontend/src/pages/NotFound.js` renders on the router's `*` route. Any client
route the app does not know - `/fpaus/Dashboards/Nope`, or the build directory
itself, `/fpaus/ui/` - gets this page inside the normal shell: the bar, the
drawer, the language switch.

It shows the number, one line saying what happened, one line saying what to do
about it, and two actions:

| Action | Where it goes |
| --- | --- |
| Back to the dashboard | the dashboard the signed-in role owns (`roles.js`); the sign-in page when there is no session |
| Tell us about it | the contact page |

The address that failed is printed under the buttons, so a reader who reports it
can copy it instead of describing it.

## The server's page

`backend/GraduationProjectLaravel/resources/views/errors/404.blade.php` is what
Laravel returns when the route fallback answers 404 - a file that was deleted
from the build, a request for JSON that missed, an old build directory. The 500
in the same folder shares its layout (`errors/page.blade.php`) and swaps the
words and the mark.

Neither page loads a stylesheet or a script: the styles are inline, and the only
image is the logo in `public/img/fpaus-logo.png`. An error page has to render
when something else did not.

### Language

The server has no session to remember a language in, so the page takes the
browser's own (`Accept-Language`), and `?lang=ar` or `?lang=en` on the address
overrides it. The switch in the page's bar is those two links, and it keeps the
address that failed so the reader does not lose their place.

The application's page follows the language switch like every other page: the
words are in `frontend/src/i18n/ar.js` under `notFound.*`.

## What both pages refuse to do

- They do not say the application is fine when a file is gone. A deleted build
  asset is a 404, not a shell with a page in it (`routes/web.php`).
- The 500 does not print the exception, the file, or the line. With
  `APP_DEBUG=true` Laravel shows the developer its own screen instead, which is
  the right thing in development and never in production.
