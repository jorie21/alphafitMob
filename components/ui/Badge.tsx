import { StyleSheet, Text, View } from "react-native";
import { COLORS } from "../../constants/colors";

type Props = { label: string; tone?: "success" | "warning" | "danger" | "neutral" };

export default function Badge({ label, tone = "neutral" }: Props) {
  const map = {
    success: { bg: "#DCFCE7", text: "#166534" },
    warning: { bg: "#FEF9C3", text: "#92400E" },
    danger:  { bg: "#FEE2E2", text: "#991B1B" },
    neutral: { bg: "#F3F4F6", text: COLORS.text },
  }[tone];

  return (
    <View style={[s.badge, { backgroundColor: map.bg }]}>
      <Text style={[s.text, { color: map.text }]}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  badge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  text: { fontSize: 12, fontWeight: "700" },
});
