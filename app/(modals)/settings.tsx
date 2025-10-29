import { router } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "../../constants/colors";

export default function SettingsModal() {
  const close = () => router.back();
  const logout = () => router.replace("/(auth)/login"); // send back to login

  return (
    <View style={s.backdrop}>
      <View style={s.sheet}>
        <Text style={s.title}>Settings</Text>

        <TouchableOpacity style={s.btn} onPress={logout} activeOpacity={0.9}>
          <Text style={s.btnText}>Log out</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.close} onPress={close} activeOpacity={0.9}>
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
