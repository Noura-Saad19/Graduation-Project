# Front end

The React front end of FPAUS, unpacked from `GP/Frontend/graduationprojectreact.zip`.

It is a create-react-app project: `src/App.js` holds the routes, `src/Reports`,
`src/Charts` and `src/Dashboards` hold the screens, and `src/Login` holds the
sign-in. It talks to the Laravel API in `../backend/GraduationProjectLaravel`
through axios, and every call names its address in full:

```js
axios.get('http://127.0.0.1:8000/api/Reports/DeanReport')
```

## What is missing

The zip did not carry a `package.json`, so the project cannot be installed or
built as it stands. The packages its imports use are:

`react`, `react-dom`, `react-router-dom`, `axios`, `react-bootstrap`,
`react-icons`, `recharts`, `styled-components`, plus `@testing-library/*` and
`@emailjs/browser` for the two files that use them.

The versions are not recoverable from the code: the zip was packed in 2022, so
the majors of the day (React 17/18, react-router-dom 6, recharts 2) are the
starting point, not a record. Recreating the file means choosing them and
running the app to see what breaks.

## The addresses

`http://127.0.0.1:8000` is written out in about thirty files. On any host other
than a local machine those calls have to become the API's real address, or a
relative `/api/...` with a proxy, before the front end can talk to anything.
