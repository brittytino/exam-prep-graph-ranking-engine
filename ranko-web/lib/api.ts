export const API_BASE_URL =
  typeof window !== 'undefined'
    ? (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001')
    : (process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001');

export async function fetchApi(path: string, options: RequestInit = {}) {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  const response = await fetch(url, {
    ...options,
    credentials: 'include', // Always send the ranko_session cookie
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });

  if (response.status === 401 && typeof window !== 'undefined') {
    window.location.href = '/login';
    return null;
  }

  const data = await response.json();

  if (!response.ok) {
    const message = data?.error?.message || data?.error || data?.message || 'API Request Failed';
    throw new Error(message);
  }

  return data?.data !== undefined ? data.data : data;
}
