import { StyleSheet, Text, TouchableOpacity, ViewStyle } from "react-native";

// Defensive import with fallback
let COLORS;
try {
  COLORS = require("../../constants/colors").COLORS;
  if (!COLORS) {
    throw new Error("COLORS is undefined");
  }
} catch (error) {
  console.error("Error loading COLORS in Button.tsx:", error);
  // Fallback colors
  COLORS = {
    brandRed: "#E11D2E",
    border: "#E5E7EB",
    text: "#0F172A",
  };
}

type Props = {
  title: string;
  onPress?: () => void;
  style?: ViewStyle;
  variant?: "primary" | "outline";
};

export default function Button({ title, onPress, style, variant = "primary" }: Props) {
  const isOutline = variant === "outline";
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.btn,
        isOutline ? styles.btnOutline : styles.btnPrimary,
        style,
      ]}
      activeOpacity={0.9}
    >
      <Text style={[styles.text, isOutline && styles.textOutline]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  btnPrimary: { backgroundColor: COLORS.brandRed },
  btnOutline: { backgroundColor: "transparent", borderWidth: 1, borderColor: COLORS.border },
  text: { color: "#fff", fontWeight: "700", fontSize: 15 },
  textOutline: { color: COLORS.text },
});