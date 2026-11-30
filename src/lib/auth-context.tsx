'use client';

// ============================================================================
// Farmer Procurement Management System (SIH)
// Authentication Context & Real Supabase Auth Provider
// ============================================================================

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session, AuthError } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from './supabase/client';
import { Profile, UserRole } from './supabase/types';
import { DEMO_PROFILES } from './mock-data';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  role: UserRole | null;
  isLoading: boolean;
  isConfigured: boolean;
  isDemoMode: boolean;
  loginWithPassword: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUpFarmer: (data: {
    email: string;
    password: string;
    fullName: string;
    phone: string;
    pincode: string;
    district: string;
    state: string;
    aadhaarHash?: string;
    landAreaAcres?: number;
  }) => Promise<{ success: boolean; error?: string }>;
  signUpOfficer: (data: {
    email: string;
    password: string;
    fullName: string;
    phone: string;
    pincode: string;
    district: string;
    state: string;
    assignedCentreId: string;
  }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  activateDemoRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_STORAGE_DEMO_KEY = 'sih_demo_user_role';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);

  // Sync profile from Supabase Database
  const fetchProfile = async (userId: string, userMetaRole?: UserRole) => {
    try {
      if (!isSupabaseConfigured) return null;

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (data && !error) {
        setProfile(data as Profile);
        setRole(data.role as UserRole);
        return data as Profile;
      } else if (userMetaRole) {
        // Fallback to user_metadata if table row is pending creation
        const tempProfile: Profile = {
          id: userId,
          role: userMetaRole,
          full_name: 'Verified User',
          pincode: '132001',
          district: 'Karnal',
          state: 'Haryana',
          created_at: new Date().toISOString(),
        };
        setProfile(tempProfile);
        setRole(userMetaRole);
        return tempProfile;
      }
    } catch (err) {
      console.warn('Could not fetch user profile from Supabase:', err);
    }
    return null;
  };

  useEffect(() => {
    let mounted = true;

    async function initAuth() {
      // 1. Check for active Demo Session in local storage
      const savedDemoRole = typeof window !== 'undefined' ? localStorage.getItem(LOCAL_STORAGE_DEMO_KEY) : null;
      if (savedDemoRole === 'farmer' || savedDemoRole === 'officer') {
        const demoUser = DEMO_PROFILES[savedDemoRole];
        setProfile(demoUser as Profile);
        setRole(savedDemoRole);
        setIsDemoMode(true);
        setIsLoading(false);
        return;
      }

      // 2. Real Supabase Session Check
      if (isSupabaseConfigured) {
        try {
          const { data: { session: activeSession } } = await supabase.auth.getSession();
          if (mounted && activeSession) {
            setSession(activeSession);
            setUser(activeSession.user);
            const userRole = (activeSession.user.user_metadata?.role as UserRole) || 'farmer';
            await fetchProfile(activeSession.user.id, userRole);
          }
        } catch (err) {
          console.warn('Error reading active Supabase session:', err);
        }
      }

      if (mounted) {
        setIsLoading(false);
      }
    }

    initAuth();

    // Listen to real Supabase auth state changes
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      if (!mounted) return;

      if (newSession) {
        setSession(newSession);
        setUser(newSession.user);
        setIsDemoMode(false);
        if (typeof window !== 'undefined') {
          localStorage.removeItem(LOCAL_STORAGE_DEMO_KEY);
        }
        const userRole = (newSession.user.user_metadata?.role as UserRole) || 'farmer';
        await fetchProfile(newSession.user.id, userRole);
      } else if (!isDemoMode) {
        setSession(null);
        setUser(null);
        setProfile(null);
        setRole(null);
      }
      setIsLoading(false);
    });

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [isDemoMode]);

  // Real Supabase Login
  const loginWithPassword = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);

    if (!isSupabaseConfigured) {
      // When Supabase credentials are not yet configured in .env.local, guide the user
      setIsLoading(false);
      return {
        success: false,
        error: 'Supabase credentials not detected in .env.local. Please provide NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, or use the Demo Helper below to explore.',
      };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setIsLoading(false);
        return { success: false, error: error.message };
      }

      if (data.session && data.user) {
        setSession(data.session);
        setUser(data.user);
        setIsDemoMode(false);
        if (typeof window !== 'undefined') {
          localStorage.removeItem(LOCAL_STORAGE_DEMO_KEY);
        }
        const userRole = (data.user.user_metadata?.role as UserRole) || 'farmer';
        await fetchProfile(data.user.id, userRole);
        setIsLoading(false);
        return { success: true };
      }

      setIsLoading(false);
      return { success: false, error: 'Login could not be completed. Please try again.' };
    } catch (err: any) {
      setIsLoading(false);
      return { success: false, error: err.message || 'An unexpected error occurred during login.' };
    }
  };

  // Real Supabase Farmer Sign Up
  const signUpFarmer = async (data: {
    email: string;
    password: string;
    fullName: string;
    phone: string;
    pincode: string;
    district: string;
    state: string;
    aadhaarHash?: string;
    landAreaAcres?: number;
  }): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);

    if (!isSupabaseConfigured) {
      setIsLoading(false);
      return {
        success: false,
        error: 'Supabase credentials not configured in .env.local. Please configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.',
      };
    }

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            role: 'farmer',
            full_name: data.fullName,
            phone: data.phone,
            pincode: data.pincode,
            district: data.district,
            state: data.state,
            aadhaar_hash: data.aadhaarHash || null,
            land_area_acres: data.landAreaAcres || 0,
          },
        },
      });

      if (authError) {
        setIsLoading(false);
        return { success: false, error: authError.message };
      }

      if (authData.user) {
        // Create database profile entry
        try {
          await supabase.from('profiles').insert([
            {
              id: authData.user.id,
              role: 'farmer',
              full_name: data.fullName,
              phone: data.phone,
              pincode: data.pincode,
              district: data.district,
              state: data.state,
              aadhaar_hash: data.aadhaarHash || null,
              land_area_acres: data.landAreaAcres || 0,
            },
          ]);
        } catch (dbErr) {
          console.warn('Note: Profile table insert notice:', dbErr);
        }

        setUser(authData.user);
        setIsDemoMode(false);
        setIsLoading(false);
        return { success: true };
      }

      setIsLoading(false);
      return { success: false, error: 'Registration could not be completed.' };
    } catch (err: any) {
      setIsLoading(false);
      return { success: false, error: err.message || 'An error occurred during farmer registration.' };
    }
  };

  // Real Supabase Officer Sign Up
  const signUpOfficer = async (data: {
    email: string;
    password: string;
    fullName: string;
    phone: string;
    pincode: string;
    district: string;
    state: string;
    assignedCentreId: string;
  }): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);

    if (!isSupabaseConfigured) {
      setIsLoading(false);
      return {
        success: false,
        error: 'Supabase credentials not configured in .env.local.',
      };
    }

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            role: 'officer',
            full_name: data.fullName,
            phone: data.phone,
            pincode: data.pincode,
            district: data.district,
            state: data.state,
            assigned_centre_id: data.assignedCentreId,
          },
        },
      });

      if (authError) {
        setIsLoading(false);
        return { success: false, error: authError.message };
      }

      if (authData.user) {
        try {
          await supabase.from('profiles').insert([
            {
              id: authData.user.id,
              role: 'officer',
              full_name: data.fullName,
              phone: data.phone,
              pincode: data.pincode,
              district: data.district,
              state: data.state,
              assigned_centre_id: data.assignedCentreId,
            },
          ]);
        } catch (dbErr) {
          console.warn('Note: Profile table insert notice:', dbErr);
        }

        setUser(authData.user);
        setIsDemoMode(false);
        setIsLoading(false);
        return { success: true };
      }

      setIsLoading(false);
      return { success: false, error: 'Officer registration could not be completed.' };
    } catch (err: any) {
      setIsLoading(false);
      return { success: false, error: err.message || 'An error occurred during officer registration.' };
    }
  };

  // Logout
  const logout = async () => {
    setIsLoading(true);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(LOCAL_STORAGE_DEMO_KEY);
    }
    setIsDemoMode(false);
    setProfile(null);
    setRole(null);
    setUser(null);
    setSession(null);

    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.warn('Sign out notice:', err);
      }
    }
    setIsLoading(false);
  };

  // Optional Demo Role Helper (Only for offline evaluation convenience)
  const activateDemoRole = (demoRole: UserRole) => {
    const demoUser = DEMO_PROFILES[demoRole === 'farmer' ? 'farmer' : 'officer'];
    setProfile(demoUser as Profile);
    setRole(demoRole);
    setIsDemoMode(true);
    if (typeof window !== 'undefined') {
      localStorage.setItem(LOCAL_STORAGE_DEMO_KEY, demoRole);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        role,
        isLoading,
        isConfigured: isSupabaseConfigured,
        isDemoMode,
        loginWithPassword,
        signUpFarmer,
        signUpOfficer,
        logout,
        activateDemoRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
