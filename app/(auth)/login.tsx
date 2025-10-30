import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { Lock, Mail } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../../lib/supabaseClient";

const BRAND_RED = "#E11D2E";
const TEXT_DARK = "#0F172A";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);

  useEffect(() => {
    checkSession();
  }, []);

  /** ✅ Auto-login if session exists */
  const checkSession = async () => {
    const session = await AsyncStorage.getItem("alphafit_session");
    if (session) {
      console.log("🔐 Existing session found, redirecting...");
      router.replace("/(tabs)/dashboard");
    }
  };

  /** ✅ Handle Login */
  const handleSignIn = async () => {
    if (!email || !password)
      return Alert.alert("Missing Info", "Please enter your email and password.");

    try {
      console.log("📡 Signing in with Supabase...");
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;

      const user = data?.user;
      if (!user) throw new Error("User not found.");

      // 🔒 Check if role is admin
      const { data: profile, error: profErr } = await supabase
        .from("users")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profErr) throw profErr;

      if (profile.role !== "admin") {
        await supabase.auth.signOut();
        return Alert.alert("Access Denied", "This app is only for AlphaFit Admins.");
      }

      if (remember) await AsyncStorage.setItem("alphafit_session", "true");

      Alert.alert("Welcome!", "Login successful.");
      router.replace("/(tabs)/dashboard");
    } catch (err: any) {
      console.error("❌ Login error:", err);
      Alert.alert("Login Failed", err.message || "Invalid credentials");
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.select({ ios: "padding", android: undefined })}
      style={{ flex: 1, backgroundColor: "#F3F4F6" }}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={s.container}>
          <View style={s.card}>
            {/* BRAND */}
            <Text style={s.brandTop}>
              ALPHA <Text style={s.brandAccent}>FITNESS</Text>
            </Text>

            <Image
              source={require("../../assets/images/alphafit-logo.png")}
              style={s.logo}
              resizeMode="contain"
            />

            <Text style={s.portalLabel}>OWNER PORTAL</Text>

            {/* EMAIL */}
            <View style={s.inputWrap}>
              <Mail size={18} color="#6B7280" style={s.inputIcon} />
              <TextInput
                placeholder="Email Address"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                style={s.input}
                value={email}
                onChangeText={setEmail}
              />
            </View>

            {/* PASSWORD */}
            <View style={{ height: 12 }} />
            <View style={s.inputWrap}>
              <Lock size={18} color="#6B7280" style={s.inputIcon} />
              <TextInput
                placeholder="Password"
                placeholderTextColor="#9CA3AF"
                secureTextEntry
                style={s.input}
                value={password}
                onChangeText={setPassword}
              />
            </View>

            {/* REMEMBER ME */}
            <View style={s.rememberRow}>
              <Pressable
                onPress={() => setRemember((v) => !v)}
                style={[s.checkbox, remember && s.checkboxChecked]}
              >
                {remember ? <View style={s.checkboxDot} /> : null}
              </Pressable>
              <Text style={s.rememberText}>Remember me</Text>
            </View>

            {/* LOGIN BUTTON */}
            <TouchableOpacity style={s.signInBtn} onPress={handleSignIn} activeOpacity={0.9}>
              <Text style={s.signInText}>Sign in</Text>
            </TouchableOpacity>

            {/* RESET PASSWORD */}
            <TouchableOpacity onPress={() => router.push("/(auth)/reset-password")}>
              <Text style={s.forgotText}>Reset Password</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingVertical: 22,
    justifyContent: "center",
  },
  card: {
    backgroundColor: "white",
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 24,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  brandTop: {
    textAlign: "center",
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 1,
    color: TEXT_DARK,
  },
  brandAccent: { color: BRAND_RED, fontWeight: "900" },
  logo: { width: 96, height: 96, alignSelf: "center", marginTop: 14, marginBottom: 6 },
  portalLabel: {
    textAlign: "center",
    color: BRAND_RED,
    fontWeight: "900",
    letterSpacing: 0.8,
    marginBottom: 18,
  },
  inputWrap: {
    position: "relative",
    height: 44,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    justifyContent: "center",
    backgroundColor: "#FFF",
  },
  inputIcon: { position: "absolute", left: 12, zIndex: 1 },
  input: { height: "100%", paddingLeft: 40, paddingRight: 12, fontSize: 14, color: TEXT_DARK },
  rememberRow: { flexDirection: "row", alignItems: "center", marginTop: 12, marginBottom: 8 },
  checkbox: {
    width: 16,
    height: 16,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: "#2563EB",
    marginRight: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: { backgroundColor: "#2563EB" },
  checkboxDot: { width: 8, height: 8, backgroundColor: "white", borderRadius: 2 },
  rememberText: { color: "#111827", fontSize: 12 },
  signInBtn: {
    backgroundColor: BRAND_RED,
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  signInText: { color: "white", fontWeight: "700", fontSize: 15 },
  forgotText: { textAlign: "center", color: "#2563EB", marginTop: 12, fontSize: 12, fontWeight: "600" },
});
