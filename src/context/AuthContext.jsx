import { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../config/supabase';

const AuthContext = createContext({});

// Demo data for when Supabase isn't configured
const DEMO_USERS = {
  'user@golfcharity.com': {
    id: 'demo-user-001',
    email: 'user@golfcharity.com',
    full_name: 'James Wilson',
    role: 'user',
    selected_charity_id: 'charity-001',
    charity_percentage: 10,
    avatar_url: null,
  },
  'admin@golfcharity.com': {
    id: 'demo-admin-001',
    email: 'admin@golfcharity.com',
    full_name: 'Sarah Admin',
    role: 'admin',
    selected_charity_id: 'charity-001',
    charity_percentage: 15,
    avatar_url: null,
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(!isSupabaseConfigured());

  useEffect(() => {
    if (isDemo) {
      // Check localStorage for demo session
      const demoSession = localStorage.getItem('demo_session');
      if (demoSession) {
        const parsed = JSON.parse(demoSession);
        setUser(parsed);
        setProfile(parsed);
      }
      setLoading(false);
      return;
    }

    // Real Supabase auth
    checkUser();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setUser(session.user);
        await fetchProfile(session.user.id);
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });

    return () => subscription?.unsubscribe();
  }, []);

  async function checkUser() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
        await fetchProfile(session.user.id);
      }
    } catch (error) {
      console.error('Auth check error:', error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchProfile(userId) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Profile fetch error:', error);
    }
  }

  async function signUp({ email, password, fullName, charityId }) {
    if (isDemo) {
      const newUser = {
        id: 'demo-' + Date.now(),
        email,
        full_name: fullName,
        role: 'user',
        selected_charity_id: charityId || 'charity-001',
        charity_percentage: 10,
        avatar_url: null,
      };
      localStorage.setItem('demo_session', JSON.stringify(newUser));
      setUser(newUser);
      setProfile(newUser);
      return { data: newUser, error: null };
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName }
      }
    });

    if (error) return { data: null, error };

    // Create profile
    if (data.user) {
      const { error: profileError } = await supabase.from('profiles').insert({
        id: data.user.id,
        email,
        full_name: fullName,
        selected_charity_id: charityId,
        role: 'user',
      });
      if (profileError) console.error('Profile creation error:', profileError);
    }

    return { data, error: null };
  }

  async function signIn({ email, password }) {
    if (isDemo) {
      const demoUser = DEMO_USERS[email];
      if (demoUser && (password === 'Demo123!' || password === 'Admin123!')) {
        localStorage.setItem('demo_session', JSON.stringify(demoUser));
        setUser(demoUser);
        setProfile(demoUser);
        return { data: demoUser, error: null };
      }
      return { data: null, error: { message: 'Invalid demo credentials. Use user@golfcharity.com / Demo123! or admin@golfcharity.com / Admin123!' } };
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { data: null, error };
    return { data, error: null };
  }

  async function signOut() {
    if (isDemo) {
      localStorage.removeItem('demo_session');
      setUser(null);
      setProfile(null);
      return;
    }
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }

  async function updateProfile(updates) {
    if (isDemo) {
      const updated = { ...profile, ...updates };
      localStorage.setItem('demo_session', JSON.stringify(updated));
      setProfile(updated);
      return { data: updated, error: null };
    }

    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single();
    
    if (!error) setProfile(data);
    return { data, error };
  }

  const value = {
    user,
    profile,
    loading,
    isDemo,
    isAuthenticated: !!user,
    isAdmin: profile?.role === 'admin',
    signUp,
    signIn,
    signOut,
    updateProfile,
    fetchProfile: () => user && fetchProfile(user.id),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
