import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import { requireSupabase, supabase } from '../lib/supabase/client';
import { AppServiceError, toUserErrorMessage } from '../lib/supabase/errors';

export interface RegisterInput {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export const authService = {
  async register(input: RegisterInput): Promise<{ user: User | null; session: Session | null }> {
    const email = input.email.trim().toLowerCase();
    if (!email || !email.includes('@')) {
      throw new AppServiceError('Please enter a valid email address.');
    }
    if (!input.password || input.password.length < 6) {
      throw new AppServiceError('Password must be at least 6 characters.');
    }
    if (!input.fullName.trim()) {
      throw new AppServiceError('Please enter your full name.');
    }

    const client = requireSupabase();
    const { data, error } = await client.auth.signUp({
      email,
      password: input.password,
      options: {
        data: {
          full_name: input.fullName.trim(),
          phone: input.phone?.trim() || null,
        },
      },
    });

    if (error) {
      throw new AppServiceError(toUserErrorMessage(error), error.code);
    }
    return { user: data.user, session: data.session };
  },

  async login(input: LoginInput): Promise<{ user: User; session: Session }> {
    const email = input.email.trim().toLowerCase();
    if (!email || !input.password) {
      throw new AppServiceError('Email and password are required.');
    }

    const client = requireSupabase();
    const { data, error } = await client.auth.signInWithPassword({
      email,
      password: input.password,
    });

    if (error || !data.session || !data.user) {
      throw new AppServiceError(toUserErrorMessage(error, 'Login failed.'), error?.code);
    }
    return { user: data.user, session: data.session };
  },

  async logout(): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw new AppServiceError(toUserErrorMessage(error), error.code);
    }
  },

  async forgotPassword(emailInput: string): Promise<void> {
    const email = emailInput.trim().toLowerCase();
    if (!email || !email.includes('@')) {
      throw new AppServiceError('Please enter a valid email address.');
    }

    const client = requireSupabase();
    const redirectTo = `${window.location.origin}/login`;
    const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) {
      throw new AppServiceError(toUserErrorMessage(error), error.code);
    }
  },

  async getSession(): Promise<Session | null> {
    if (!supabase) return null;
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      throw new AppServiceError(toUserErrorMessage(error), error.code);
    }
    return data.session;
  },

  onAuthStateChange(callback: (event: AuthChangeEvent, session: Session | null) => void) {
    if (!supabase) {
      return { unsubscribe: () => {} };
    }
    const { data } = supabase.auth.onAuthStateChange(callback);
    return data.subscription;
  },
};
