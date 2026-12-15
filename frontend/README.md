# Front end

The React front end of FPAUS, unpacked from `GP/Frontend/graduationprojectreact.zip`.

It is a create-react-app project: `src/App.js` holds the routes, `src/Reports`,
`src/Charts` and `src/Dashboards` hold the screens, and `src/Login` holds the
sign-in. It talks to the Laravel API in `../backend/GraduationProjectLaravel`
through axios, and every call names its address in full:

```js
axios.get('http://127.0.0.1:8000/api/Reports/DeanReport')
```

## Installing it

`package.json` is here now. It was rebuilt from the imports the code makes,
because the zip did not carry one, so the versions are a reconstruction rather
than the original record: React 18, react-router-dom 6 (the code uses `Routes`
and `useNavigate`), axios 1, react-bootstrap 2, react-icons 4, recharts 2,
styled-components 5, `@emailjs/browser` 3, and react-scripts 5.

```sh
npm install
npm start          # http://localhost:3000
```

`src/index.js` now mounts with `createRoot` from `react-dom/client`, which is
what React 18 asks for; the original called `ReactDOM.render`. The two files
that imported `IconContext` from `react-icons/lib` import it from `react-icons`,
where version 4 keeps it.

## The addresses

The API address now lives in `src/api.js`:

```js
const API_BASE = (process.env.REACT_APP_API_BASE || 'http://127.0.0.1:8000').replace(/\/+$/, '');
```

Every call reads it. 61 call sites in 34 files were changed from the literal
`http://127.0.0.1:8000` to `${API_BASE}`. Set the variable to move the front end
to another API:

```sh
REACT_APP_API_BASE=https://api.example.com npm start
```

Twenty-three more occurrences of the old address are inside commented-out code
and were left as they were written.
