export class AppServiceError extends Error {
  code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = 'AppServiceError';
    this.code = code;
  }
}

export function toUserErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  if (!error) return fallback;

  if (typeof error === 'string') return error;

  const errObj = error as { message?: string; code?: string; status?: number };
  const msg = (errObj.message || '').toLowerCase();
  const code = errObj.code || '';

  if (msg.includes('failed to fetch') || msg.includes('network') || msg.includes('offline')) {
    return 'No internet connection. Please check your network and try again.';
  }
  if (code === '23505' || msg.includes('duplicate key') || msg.includes('already exists')) {
    return 'This record already exists.';
  }
  if (code === '42501' || msg.includes('row-level security') || msg.includes('unauthorized')) {
    return 'You do not have permission to perform this action.';
  }
  if (msg.includes('invalid login credentials')) {
    return 'Incorrect email or password.';
  }
  if (msg.includes('user already registered')) {
    return 'An account with this email already exists.';
  }
  if (msg.includes('password should be at least')) {
    return 'Password must be at least 6 characters long.';
  }
  if (errObj.message && errObj.message.trim()) {
    return errObj.message;
  }
  return fallback;
}
