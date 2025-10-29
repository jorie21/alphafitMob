import { useState } from "react";
import { StyleSheet, TextInput, TouchableOpacity, View } from "react-native";
import { COLORS } from "../../constants/colors";
import { Lock } from "../../constants/icons";

export default function PasswordField({ placeholder = "Password" }) {
  const [hidden, setHidden] = useState(true);

  return (
    <View style={s.wrap}>
      <Lock size={18} color="#6B7280" style={s.icon} />
      <TextInput
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        secureTextEntry={hidden}
        style={s.input}
      />
      <TouchableOpacity onPress={() => setHidden((v) => !v)} style={s.eye}>
        <View style={[s.eyeDot, !hidden && { backgroundColor: COLORS.brandBlue }]} />
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: {
    height: 44, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: 10, justifyContent: "center", backgroundColor: "#fff",
  },
  icon: { position: "absolute", left: 12, zIndex: 1 },
  input: { height: "100%", paddingLeft: 40, paddingRight: 40, fontSize: 14 },
  eye: { position: "absolute", right: 12, width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, alignItems: "center", justifyContent: "center" },
  eyeDot: { width: 10, height: 10, borderRadius: 6, backgroundColor: "#9CA3AF" },
});
