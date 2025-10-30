import { router } from "expo-router";
import { Lock } from "lucide-react-native";
import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { supabase } from "../../lib/supabaseClient";

export default function ResetPasswordScreen() {
  const [email, setEmail] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (!email || !newPass || !confirmPass)
      return Alert.alert("Missing Info", "Please fill out all fields.");
    if (newPass !== confirmPass)
      return Alert.alert("Error", "Passwords do not match.");
    if (newPass.length < 6)
      return Alert.alert("Weak Password", "Password must be at least 6 characters.");

    try {
      setLoading(true);
      console.log("🔐 Fetching user ID for:", email);

      const { data: userData, error: userErr } = await supabase
        .from("users")
        .select("id")
        .eq("email", email)
        .single();

      if (userErr) throw userErr;
      if (!userData) return Alert.alert("Not Found", "No user found with that email.");

      console.log("🆔 User ID:", userData.id);

      const { error: updateErr } = await supabase.auth.admin.updateUserById(userData.id, {
        password: newPass,
      });

      if (updateErr) throw updateErr;

      Alert.alert("✅ Success", "Password reset successful!");
      router.replace("/(auth)/login");
    } catch (err: any) {
      console.error("❌ Reset password error:", err);
      Alert.alert("Error", err.message || "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.select({ ios: "padding" })} style={s.page}>
      <View style={s.card}>
        <Text style={s.title}>Reset Password</Text>
        <Text style={s.desc}>Enter your email and new password below.</Text>

        <View style={s.inputWrap}>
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

        <View style={s.inputWrap}>
          <Lock size={18} color="#6B7280" style={s.icon} />
          <TextInput
            placeholder="New Password"
            placeholderTextColor="#9CA3AF"
            secureTextEntry
            style={s.input}
            value={newPass}
            onChangeText={setNewPass}
          />
        </View>

        <View style={s.inputWrap}>
          <Lock size={18} color="#6B7280" style={s.icon} />
          <TextInput
            placeholder="Confirm Password"
            placeholderTextColor="#9CA3AF"
            secureTextEntry
            style={s.input}
            value={confirmPass}
            onChangeText={setConfirmPass}
          />
        </View>

        <TouchableOpacity
          style={[s.btn, loading && { opacity: 0.7 }]}
          onPress={handleReset}
          disabled={loading}
        >
          <Text style={s.btnText}>{loading ? "Updating..." : "Reset Password"}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.replace("/(auth)/login")}>
          <Text style={s.link}>Back to Login</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F3F4F6", padding: 20 },
  card: { backgroundColor: "#fff", borderRadius: 14, padding: 20, width: "100%", maxWidth: 380, elevation: 4 },
  title: { fontSize: 22, fontWeight: "900", textAlign: "center", color: "#0F172A" },
  desc: { textAlign: "center", fontSize: 13, color: "#6B7280", marginTop: 6, marginBottom: 18 },
  inputWrap: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    height: 44,
    marginBottom: 12,
    justifyContent: "center",
    backgroundColor: "#FFF",
  },
  icon: { position: "absolute", left: 12, zIndex: 1 },
  input: { height: "100%", paddingLeft: 40, paddingRight: 12, fontSize: 14, color: "#0F172A" },
  btn: { backgroundColor: "#E11D2E", borderRadius: 10, height: 44, justifyContent: "center", alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "700" },
  link: { textAlign: "center", color: "#2563EB", marginTop: 14, fontSize: 12, fontWeight: "600" },
});
