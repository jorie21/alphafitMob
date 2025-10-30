// app/(modals)/settings.tsx (or wherever this lives)
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "../../constants/colors";
import { supabase } from "../../lib/supabaseClient";

export default function SettingsModal() {
  const [busy, setBusy] = useState(false);

  const close = () => router.back();

  const logout = async () => {
    if (busy) return;
    setBusy(true);
    try {
      console.log("🚪 Logging out…");
      // 1) Clear local “remember me” session flag
      await AsyncStorage.removeItem("alphafit_session");

      // 2) Sign out from Supabase (will also trigger AuthProvider onAuthStateChange)
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      console.log("✅ Signed out. Redirecting to login…");
      // 3) Navigate to login (AuthGate would also redirect, this is immediate UX)
      router.replace("/(auth)/login");
    } catch (err: any) {
      console.error("❌ Logout error:", err);
      Alert.alert("Logout failed", err?.message || "Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={s.backdrop}>
      <View style={s.sheet}>
        <Text style={s.title}>Settings</Text>

        <TouchableOpacity
          style={[s.btn, busy && { opacity: 0.6 }]}
          onPress={logout}
          activeOpacity={0.9}
          disabled={busy}
        >
          <Text style={s.btnText}>{busy ? "Logging out…" : "Log out"}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.close} onPress={close} activeOpacity={0.9} disabled={busy}>
          <Text style={s.closeText}>Close</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    padding: 24,
  },
  sheet: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: { fontSize: 18, fontWeight: "900", color: COLORS.text, marginBottom: 12 },
  btn: {
    backgroundColor: COLORS.brandRed,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  btnText: { color: "#fff", fontWeight: "800", fontSize: 16 },
  close: { marginTop: 12, alignItems: "center" },
  closeText: { color: COLORS.muted, fontWeight: "700" },
});
