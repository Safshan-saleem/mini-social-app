const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

async function request(path, { method = 'GET', body, token } = {}) {
  let res;
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server. Please try again in a moment.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.message || 'Something went wrong. Please try again.');
    error.status = res.status;
    throw error;
  }
  return data;
}

export const api = {
  signup: (body) => request('/auth/signup', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  getPosts: (before) => request(`/posts?limit=10${before ? `&before=${before}` : ''}`),
  createPost: (body, token) => request('/posts', { method: 'POST', body, token }),
  setLike: (id, liked, token) => request(`/posts/${id}/like`, { method: liked ? 'PUT' : 'DELETE', token }),
  addComment: (id, text, token) => request(`/posts/${id}/comments`, { method: 'POST', body: { text }, token }),
};
