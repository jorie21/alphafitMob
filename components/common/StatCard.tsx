import { StyleSheet, Text, View } from "react-native";
import { COLORS } from "../../constants/colors";

type Props = {
  title: string;
  value: string | number;
  caption?: string;
  tone?: "neutral" | "success" | "danger";
};

export default function StatCard({ title, value, caption, tone = "neutral" }: Props) {
  const map = {
    neutral: "#111827",
    success: COLORS.success,
    danger: COLORS.danger,
  }[tone];

  return (
    <View style={s.card}>
      <Text style={s.title}>{title}</Text>
      <Text style={[s.value, { color: map }]}>{value}</Text>
      {caption ? <Text style={s.caption}>{caption}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 12,
    minWidth: 120,
  },
  title: { fontSize: 12, color: "#6B7280", marginBottom: 4 },
  value: { fontSize: 22, fontWeight: "800" },
  caption: { fontSize: 11, color: "#6B7280", marginTop: 4 },
});
