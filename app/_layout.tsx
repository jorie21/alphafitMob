// app/_layout.tsx
import type { Session, User } from "@supabase/supabase-js";
import { Stack, useRouter, useSegments } from "expo-router";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ActivityIndicator, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NotificationsProvider } from "../lib/notifications-context";
import { RefreshProvider } from "../lib/refresh-context"; // 🔄 NEW
import { supabase } from "../lib/supabaseClient";

// ---------- Auth Context ----------
type AuthCtx = {
  session: Session | null;
  user: User | null;
  loading: boolean;
};
const AuthContext = createContext<AuthCtx>({
  session: null,
  user: null,
  loading: true,
});
export function useAuth() {
  return useContext(AuthContext);
}

const tokenPrint = (t?: string | null) =>
  t ? `${t.slice(0, 8)}…${t.slice(-6)}` : "(no token)";

function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    (async () => {
      const { data, error } = await supabase.auth.getSession();
      if (!mounted) return;

      if (error) {
        console.log("🔐 getSession error:", error);
      }

      const s = data?.session ?? null;
      setSession(s);
      setLoading(false);

      const uid = s?.user?.id ?? "(no user)";
      const email = s?.user?.email ?? "(no email)";
      const token = tokenPrint(s?.access_token);
      const expires = s?.expires_at
        ? new Date(s.expires_at * 1000).toISOString()
        : "(n/a)";
      console.log("🔐 AuthProvider initial session:", {
        hasSession: !!s,
        uid,
        email,
        token,
        expires,
      });
    })();

    const { data: sub } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        setSession(newSession);
        const uid = newSession?.user?.id ?? "(no user)";
        const email = newSession?.user?.email ?? "(no email)";
        const token = tokenPrint(newSession?.access_token);
        const expires = newSession?.expires_at
          ? new Date(newSession.expires_at * 1000).toISOString()
          : "(n/a)";
        console.log("🔄 Auth state change:", {
          event,
          signedIn: !!newSession,
          uid,
          email,
          token,
          expires,
        });
      }
    );

    return () => {
      mounted = false;
      sub?.subscription?.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthCtx>(
    () => ({ session, user: session?.user ?? null, loading }),
    [session, loading]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

// ---------- Route Guard ----------
function AuthGate({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    const inAuthGroup = segments[0] === "(auth)";

    if (!session && !inAuthGroup) {
      console.log("🛑 No session: redirect -> /(auth)/login");
      router.replace("/(auth)/login");
    } else if (session && inAuthGroup) {
      console.log("✅ Has session: redirect -> /(tabs)/dashboard");
      router.replace("/(tabs)/dashboard");
    }
  }, [loading, session, segments, router]);

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  return <>{children}</>;
}

// ---------- Root Layout ----------
export default function RootLayout() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <AuthProvider>
        <AuthGate>
          <RefreshProvider>
            <NotificationsProvider>
              <Stack screenOptions={{ headerShown: false }} />
            </NotificationsProvider>
          </RefreshProvider>
        </AuthGate>
      </AuthProvider>
    </SafeAreaView>
  );
}
