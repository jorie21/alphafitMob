// app/(tabs)/analytics.tsx
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import ChartCard from "../../components/common/ChartCard";
import Header from "../../components/common/Header";
import StatCard from "../../components/common/StatCard";
import Badge from "../../components/ui/Badge";
import { COLORS } from "../../constants/colors";
import { quickOverview, revenueTrend } from "../../constants/dummyData";
import { Download, TrendingUp } from "../../constants/icons";
import { percent, peso } from "../../lib/utils";

export default function Analytics() {
  const { totalRevenue, previousMonth, revenueChange, activeMembers } = quickOverview;
  const pct = percent(totalRevenue - previousMonth, previousMonth);

  return (
    <View style={s.page}>
      <Header />
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {/* Header Summary */}
        <View style={s.head}>
          <Text style={s.title}>Business Analytics</Text>
          <TouchableOpacity style={s.iconBtn} activeOpacity={0.85}>
            <Download size={18} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Stat Summary */}
        <View style={s.statsRow}>
          <StatCard
            title="Total Revenue"
            value={peso(totalRevenue)}
            caption={`${pct} vs last month`}
            tone="success"
          />
          <StatCard
            title="Active Members"
            value={activeMembers}
            caption="Current month"
            tone="neutral"
          />
        </View>

        {/* Revenue Breakdown */}
        <ChartCard
          title="Monthly Revenue Trend"
          action={<Badge label="2025" tone="neutral" />}
        >
          <MiniBarChart data={revenueTrend.map((d) => d.value)} labels={revenueTrend.map((d) => d.label)} />
        </ChartCard>

        {/* Top Insights */}
        <View style={s.insightBox}>
          <Text style={s.insightTitle}>Insights</Text>
          <View style={{ height: 8 }} />
          <InsightRow
            icon={<TrendingUp size={16} color={COLORS.success} />}
            label="Sales increased steadily since April"
          />
          <InsightRow
            icon={<TrendingUp size={16} color={COLORS.brandBlue} />}
            label="Retention rate improved by 5.6% this quarter"
          />
          <InsightRow
            icon={<TrendingUp size={16} color={COLORS.brandRed} />}
            label="Expenses slightly rose due to equipment upgrades"
          />
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

function InsightRow({ icon, label }: { icon: any; label: string }) {
  return (
    <View style={s.insightRow}>
      {icon}
      <Text style={s.insightText}>{label}</Text>
    </View>
  );
}

/* ---------- mini bar chart (simple view-based) ---------- */
function MiniBarChart({ data, labels }: { data: number[]; labels: string[] }) {
  const max = Math.max(...data, 1);

  return (
    <View>
      <View style={cs.chart}>
        {data.map((v, i) => {
          const h = (v / max) * 100;
          return (
            <View key={i} style={cs.barWrap}>
              <View style={[cs.bar, { height: `${h}%` }]} />
            </View>
          );
        })}
      </View>
      <View style={cs.labels}>
        {labels.map((l, i) => (
          <Text key={i} style={cs.label}>
            {l}
          </Text>
        ))}
      </View>
    </View>
  );
}

/* ---------- styles ---------- */
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 16, gap: 16 },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 18, fontWeight: "900", color: COLORS.text },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  statsRow: { flexDirection: "row", gap: 12 },
  insightBox: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },
  insightTitle: { fontSize: 16, fontWeight: "800", color: COLORS.text },
  insightRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 6 },
  insightText: { color: COLORS.text, fontSize: 13 },
});

const cs = StyleSheet.create({
  chart: {
    height: 180,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 8,
  },
  barWrap: { flex: 1, alignItems: "center" },
  bar: {
    width: 16,
    backgroundColor: COLORS.brandRed,
    borderRadius: 4,
  },
  labels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    paddingHorizontal: 4,
  },
  label: { fontSize: 10, color: COLORS.muted, textAlign: "center" },
});
