import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  fullName: string;
}

interface Company {
  id: string;
  businessName: string;
  rut: string;
}

interface AuthState {
  user: User | null;
  company: Company | null;
  accessToken: string | null;
  setAuth: (user: User, company: Company, token: string) => void;
  setCompany: (company: Company) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      company: null,
      accessToken: null,
      setAuth: (user, company, token) => {
        localStorage.setItem('access_token', token);
        set({ user, company, accessToken: token });
      },
      setCompany: (company) => set({ company }),
      logout: () => {
        localStorage.removeItem('access_token');
        set({ user: null, company: null, accessToken: null });
      },
    }),
    {
      name: 'erp-auth',
      partialize: (s) => ({ user: s.user, company: s.company }),
    },
  ),
);
