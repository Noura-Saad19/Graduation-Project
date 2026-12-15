// One place for the API address.
//
// Set it at build or run time with REACT_APP_API_BASE, for example
//   REACT_APP_API_BASE=https://api.example.com npm start
// With nothing set, the address the original code used is kept.
const API_BASE = (process.env.REACT_APP_API_BASE || 'http://127.0.0.1:8000').replace(/\/+$/, '');

export default API_BASE;
