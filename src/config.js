// Address of the Skillex backend. Set REACT_APP_API_URL in .env to change it.
export const API_URL = (
  process.env.REACT_APP_API_URL || "https://semester-6-project-backend.onrender.com"
).replace(/\/+$/, "");
