const DEVICE_KEY = 'refillo_device_id';

export function getDeviceId(): string {
  try {
    const existing = window.localStorage.getItem(DEVICE_KEY);
    if (existing) return existing;
    const created = `dev-${crypto.randomUUID()}`;
    window.localStorage.setItem(DEVICE_KEY, created);
    return created;
  } catch {
    return 'dev-unknown';
  }
}
