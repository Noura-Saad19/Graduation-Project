# The 404, in the app and on the server

A wrong address reaches the system two ways - inside the React application, and
straight at Laravel - so both answer with the same card.

## In the application

`frontend/src/pages/NotFound.js` renders on the router's `*` route. What the
reader sees depends on whether a session is open in the browser:

| Reader | The page | The actions |
| --- | --- | --- |
| signed in | inside the shell: the bar, the drawer, the language switch | Back to the dashboard (the dashboard the role owns, from `roles.js`), and Tell us about it |
| no session | on its own: the sign-in screen's navy backdrop, no bar, no drawer, no sign-out button for a session that does not exist | Back to the sign in page |

The menu hint and the "tell us about it" link are shown only to a reader with a
session, because both talk about a menu they would not otherwise have.

## On the server

`resources/views/errors/404.blade.php` and `500.blade.php` are the same page with
different words; the words, the layout and the one button live in
`resources/views/errors/page.blade.php`. It is the card the application shows a
visitor who has no session: the navy backdrop, the white card in the middle, the
unit's mark, the small grey number, the sentence, and one button back to the app
root - which is the sign-in page for a reader who has no session.

Nothing loads from the network: the styles are inline and the only image is
`public/img/fpaus-logo.png`. An error page has to render when something else did
not.

### Language

The browser's own: the first language in `Accept-Language` that is one of ours
decides, English when there is none. There is no switch to click, because an
error page is reached by a link and has no session to remember a choice in.

## Where a build folder is concerned

- `/fpaus/ui/` - the folder itself, not a page - answers 404: `public/.htaccess`
  sends that one request to the front controller instead of letting `mod_dir`
  answer with the folder's `index.html`.
- A build directory that was deleted (`ui.old-<stamp>`) answers 404 through the
  list in the fallback in `routes/web.php`, so an old asset is not papered over
  with a page that says everything is fine.

## Source maps

A build never writes them: `frontend/.env.production` sets
`GENERATE_SOURCEMAP=false`, and the root `.gitignore` carries an exception for
that file so the setting is part of the repository rather than something each
build has to remember. `public/.htaccess` refuses a `*.map` by name as well, for
a build that ignores the setting.
