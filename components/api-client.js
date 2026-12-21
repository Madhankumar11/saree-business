export async function api(url, { method = 'GET', data, form } = {}) {
  let res;
  try {
    res = await fetch(url, { method, headers: data ? { 'Content-Type': 'application/json' } : undefined, body: form || (data ? JSON.stringify(data) : undefined) });
  } catch {
    throw new Error('Network problem. Please check your connection.');
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || 'Request failed.');
  return json;
}
