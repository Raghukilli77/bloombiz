import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export interface BusinessRecord {
  id: string;
  owner_id: string;
  owner_name: string | null;
  business_name: string;
  account_type: "business" | "provider" | string | null;
  subcategory: string | null;
  city: string;
}

export interface ProfileRecord {
  full_name: string | null;
  phone: string | null;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  business: BusinessRecord | null;
  profile: ProfileRecord | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [business, setBusiness] = useState<BusinessRecord | null>(null);
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [loading, setLoading] = useState(true);

  const loadMemberDetails = useCallback(async (user: User | null) => {
    if (!user) {
      setBusiness(null);
      setProfile(null);
      return;
    }

    const [businessRes, profileRes] = await Promise.allSettled([
      supabase
        .from("businesses")
        .select("id, owner_id, owner_name, business_name, account_type, subcategory, city")
        .eq("owner_id", user.id)
        .limit(1)
        .maybeSingle(),
      supabase
        .from("profiles")
        .select("full_name, phone")
        .eq("id", user.id)
        .maybeSingle(),
    ]);

    if (businessRes.status === "fulfilled" && !businessRes.value.error) {
      setBusiness((businessRes.value.data as BusinessRecord | null) ?? null);
    } else {
      setBusiness(null);
    }

    if (profileRes.status === "fulfilled" && !profileRes.value.error) {
      setProfile((profileRes.value.data as ProfileRecord | null) ?? null);
    } else {
      setProfile(null);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    setSession(data.session ?? null);
    await loadMemberDetails(data.session?.user ?? null);
  }, [loadMemberDetails]);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      const currentSession = data.session ?? null;
      setSession(currentSession);
      await loadMemberDetails(currentSession?.user ?? null);
      if (active) setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      void loadMemberDetails(nextSession?.user ?? null);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [loadMemberDetails]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setBusiness(null);
    setProfile(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        business,
        profile,
        loading,
        refreshProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
