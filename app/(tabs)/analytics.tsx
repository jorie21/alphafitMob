import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import ChartCard from "../../components/common/ChartCard";
import Header from "../../components/common/Header";
import StatCard from "../../components/common/StatCard";
import Badge from "../../components/ui/Badge";
import { COLORS } from "../../constants/colors";
import { Download, TrendingUp } from "../../constants/icons";
import { useGlobalRefresh } from "../../lib/refresh-context";
import { supabase } from "../../lib/supabaseClient";
import { peso } from "../../lib/utils";

export default function Analytics() {
   const { refreshKey } = useGlobalRefresh();
  const [monthlyRevenue, setMonthlyRevenue] = useState<number>(0);
  const [activeMembers, setActiveMembers] = useState<number>(0);
  const [trend, setTrend] = useState<{ label: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [refreshKey]);

  /** ✅ Fetch monthly revenue + trend + active members (using all_services) */
const fetchAnalytics = async () => {
  try {
    setLoading(true);
    console.log("📊 Fetching business analytics...");

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1).toISOString();

    /** 1️⃣ Fetch all completed transactions this month (from all_services) */
    const { data: txData, error: txErr } = await supabase
      .from("all_services")
      .select("price, created_at, status")
      .in("status", ["active", "PAID", "paid"])          // 🔥 CHANGED
      .gte("created_at", monthStart)
      .lt("created_at", monthEnd);

    if (txErr) throw txErr;
    console.log(`✅ ${txData?.length || 0} completed transactions found for this month.`);

    const monthlyTotal =
      txData?.reduce((sum, t: any) => sum + Number(t.price ?? 0), 0) ?? 0;

    setMonthlyRevenue(monthlyTotal);
    console.log(`💰 Monthly Revenue Total: ₱${monthlyTotal.toFixed(2)}`);

    /** 2️⃣ Compute revenue trend by month (past ~6 months) */
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1).toISOString();

    const { data: allTx, error: allErr } = await supabase
      .from("all_services")
      .select("price, created_at, status")
      .in("status", ["active", "PAID", "paid"])          // 🔥 CHANGED TOO
      .gte("created_at", sixMonthsAgo)
      .lt("created_at", monthEnd);

    if (allErr) throw allErr;

    const byMonth: Record<string, number> = {};
    allTx?.forEach((t: any) => {
      const d = new Date(t.created_at);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
      const val = Number(t.price ?? 0);
      byMonth[key] = (byMonth[key] || 0) + val;
    });

    const months = Object.entries(byMonth)
      .sort(([a], [b]) => (a > b ? 1 : -1))
      .map(([k, v]) => {
        const [year, m] = k.split("-");
        const label = new Date(Number(year), Number(m) - 1).toLocaleString("en", {
          month: "short",
        });
        return { label, value: v };
      });

    setTrend(months);
    console.log("📈 Revenue Trend (Monthly):", months);

    /** 3️⃣ Active members same as before */
    const { count: activeCount, error: activeErr } = await supabase
      .from("keycards")
      .select("*", { count: "exact", head: true })
      .eq("status", "active");

    if (activeErr) throw activeErr;
    setActiveMembers(activeCount || 0);
    console.log(`👥 Active Members: ${activeCount}`);
  } catch (err) {
    console.error("❌ Error fetching analytics:", err);
  } finally {
    setLoading(false);
  }
};


  return (
    <View style={s.page}>
      <Header />
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {/* Header Summary */}
        <View style={s.head}>
          <Text style={s.title}>Business Analytics</Text>
          <TouchableOpacity style={s.iconBtn} activeOpacity={0.85} onPress={fetchAnalytics}>
            <Download size={18} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Stat Summary */}
        <View style={s.statsRow}>
          <StatCard
            title="Total Revenue (This Month)"
            value={loading ? "..." : peso(monthlyRevenue)}
            caption="Sum of all completed payments"
            tone="success"
          />
          <StatCard
            title="Active Members"
            value={loading ? "..." : activeMembers}
            caption="Current active keycards"
            tone="neutral"
          />
        </View>

        {/* Revenue Breakdown */}
        <ChartCard
          title="Monthly Revenue Trend"
          action={<Badge label={new Date().getFullYear().toString()} tone="neutral" />}
        >
          <MiniBarChart
            data={trend.map((d) => d.value)}
            labels={trend.map((d) => d.label)}
          />
        </ChartCard>

        {/* Insights */}
        <View style={s.insightBox}>
          <Text style={s.insightTitle}>Insights</Text>
          <View style={{ height: 8 }} />
          <InsightRow
            icon={<TrendingUp size={16} color={COLORS.success} />}
            label="Revenue continues to grow steadily"
          />
          <InsightRow
            icon={<TrendingUp size={16} color={COLORS.brandBlue} />}
            label="Active members remain consistent this quarter"
          />
          <InsightRow
            icon={<TrendingUp size={16} color={COLORS.brandRed} />}
            label="Keep monitoring for expense increases"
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

/* ---------- mini bar chart ---------- */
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
