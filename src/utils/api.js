export const authFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const res = await fetch(url, { ...options, headers });

  if (res.status === 401) {
    // Token expire ya invalid hone par auto-logout
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.reload();
  }

  return res;
};