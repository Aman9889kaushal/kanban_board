import axios from 'axios';
const base = process.env.REACT_APP_API_URL || 'http://localhost:5000';
const API = axios.create({ baseURL: base });
export default API;
