import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import ChartCard from "../../components/common/ChartCard";
import Header from "../../components/common/Header";
import StatCard from "../../components/common/StatCard";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { COLORS } from "../../constants/colors";
import { TrendingUp } from "../../constants/icons";
import { supabase } from "../../lib/supabaseClient";
import { peso } from "../../lib/utils";

dayjs.extend(utc);

export default function Dashboard() {
  const [activeMembers, setActiveMembers] = useState<number>(0);
  const [todaysSales, setTodaysSales] = useState<number>(0);
  const [todaysRevenue, setTodaysRevenue] = useState<number>(0);
  const [trendData, setTrendData] = useState<number[]>([]);
  const [trendLabels, setTrendLabels] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const previousMonth = 110000;
  const changePositive = todaysRevenue >= previousMonth;
  const changePct = previousMonth
    ? ((todaysRevenue - previousMonth) / previousMonth) * 100
    : 0;

  useEffect(() => {
    fetchDashboardData();
    fetchRevenueTrend();
  }, []);

  /** ✅ Fetch Active Members + Today’s Revenue + Today’s Sales */
  const fetchDashboardData = async (): Promise<void> => {
    try {
      setLoading(true);
      console.log("📊 Fetching Dashboard Data...");

      // 1️⃣ Active Members
      const { count: activeCount, error: activeErr } = await supabase
        .from("keycards")
        .select("*", { count: "exact", head: true })
        .eq("status", "active");

      if (activeErr) throw activeErr;
      setActiveMembers(activeCount ?? 0);
      console.log("✅ Active Members:", activeCount);

      // 2️⃣ Today's Sales + Revenue (directly from overalllogs)
      const startOfDay = dayjs().startOf("day").toISOString();
      const endOfDay = dayjs().endOf("day").toISOString();

      const { data: salesData, error: salesErr } = await supabase
        .from("overalllogs")
        .select("price, walkin_payment, created_at")
        .eq("status", "active")
        .gte("created_at", startOfDay)
        .lte("created_at", endOfDay);

      if (salesErr) throw salesErr;

      const totalSales = salesData?.length || 0;
      const totalRevenue = salesData?.reduce(
        (sum, s) => sum + Number(s.price || s.walkin_payment || 0),
        0
      );

      console.log(`🧾 Today's Sales Count: ${totalSales}`);
      console.log(`💰 Today's Revenue: ₱${totalRevenue}`);

      setTodaysSales(totalSales);
      setTodaysRevenue(totalRevenue);
    } catch (err) {
      console.error("❌ Dashboard Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  /** 📈 Fetch Revenue Trend (Last 7 Days) */
  const fetchRevenueTrend = async (): Promise<void> => {
    try {
      console.log("📈 Fetching Revenue Trend...");
      const endPH = dayjs().utc().add(8, "hour").endOf("day");
      const startPH = endPH.subtract(6, "day").startOf("day");

      const days: string[] = [];
      for (let i = 6; i >= 0; i--) {
        days.push(dayjs().subtract(i, "day").format("MMM D"));
      }

      const { data: logs, error } = await supabase
        .from("overalllogs")
        .select("price, walkin_payment, created_at, status")
        .eq("status", "active")
        .gte("created_at", startPH.toISOString())
        .lte("created_at", endPH.toISOString());

      if (error) throw error;

      const revenues: number[] = [];
      for (let i = 6; i >= 0; i--) {
        const day = dayjs().subtract(i, "day").format("YYYY-MM-DD");
        const dailyLogs =
          logs?.filter(
            (r) => dayjs(r.created_at).format("YYYY-MM-DD") === day
          ) || [];

        const dailyTotal = dailyLogs.reduce(
          (sum, r) => sum + Number(r.price || r.walkin_payment || 0),
          0
        );
        revenues.push(dailyTotal);
      }

      console.log("📊 7-Day Revenue Trend:", revenues);
      setTrendData(revenues);
      setTrendLabels(days);
    } catch (err) {
      console.error("❌ Revenue Trend Fetch Error:", err);
    }
  };

  return (
    <View style={s.page}>
      <Header />
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {/* Quick Overview */}
        <View style={s.card}>
          <View style={s.cardHeader}>
            <Text style={s.cardTitle}>Quick Overview</Text>
            <Button title="Export Data" variant="outline" />
          </View>

          <View style={[s.row, { marginTop: 12 }]}>
            <View style={[s.box, { flex: 1.2 }]}>
              <Text style={s.label}>Today&apos;s Revenue:</Text>
              <Text style={s.bigValue}>
                {loading ? "..." : peso(todaysRevenue)}
              </Text>

              <View style={s.metaRow}>
                <Text style={s.metaKey}>Previous Month:</Text>
                <Text style={s.metaVal}>{peso(previousMonth)}</Text>
              </View>

              <View style={s.metaRow}>
                <Text style={s.metaKey}>Revenue Change:</Text>
                <View style={s.changeWrap}>
                  <TrendingUp
                    size={14}
                    color={changePositive ? COLORS.success : COLORS.danger}
                  />
                  <Text
                    style={[
                      s.changeText,
                      { color: changePositive ? COLORS.success : COLORS.danger },
                    ]}
                  >
                    {`${changePositive ? "+" : ""}${changePct.toFixed(1)}%`}
                  </Text>
                </View>
              </View>
            </View>

            <View style={s.kpiCol}>
              <StatCard
                title="Active Members"
                value={loading ? "..." : activeMembers.toString()}
                caption="+3.1%"
                tone="success"
              />
              <View style={{ height: 10 }} />
              <StatCard
                title="Today's Sales"
                value={loading ? "..." : todaysSales.toString()}
                caption="Transactions logged today"
                tone="neutral"
              />
            </View>
          </View>
        </View>

        {/* Revenue Trend */}
        <ChartCard title="Revenue Trend (Last 7 Days)">
          <MiniLineChart data={trendData} labels={trendLabels} />
          <View style={{ height: 10 }} />
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Badge label="Daily" tone="neutral" />
          </View>
        </ChartCard>

        <View style={{ height: 28 }} />
      </ScrollView>
    </View>
  );
}

/* ---------- MiniLineChart stays the same ---------- */

/** ----------------------------------------------
 * MINI LINE CHART (Improved UI for Non-Analytics Users)
 * ---------------------------------------------- */
interface MiniLineChartProps {
  data: number[];
  labels?: string[];
}
const SEGMENT_WIDTH = 40;

function MiniLineChart({ data, labels }: MiniLineChartProps) {
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = Math.max(max - min, 1);

  const angleBetween = (prev: number, curr: number): number => {
    const dy = curr - prev;
    return (Math.atan2(dy, 1) * 180) / Math.PI;
  };

  // Calculate grid values for Y-axis
  const gridValues = [
    max,
    max * 0.75,
    max * 0.5,
    max * 0.25,
    0
  ];

  // Calculate average and trend
  const average = data.reduce((sum, v) => sum + v, 0) / data.length;
  const isUpTrend = data[data.length - 1] > data[0];

  return (
    <View>
      {/* Summary Stats */}
      <View style={cs.summaryRow}>
        <View style={cs.summaryItem}>
          <Text style={cs.summaryLabel}>Average Daily</Text>
          <Text style={cs.summaryValue}>{peso(average)}</Text>
        </View>
        <View style={cs.summaryItem}>
          <Text style={cs.summaryLabel}>Highest</Text>
          <Text style={cs.summaryValue}>{peso(max)}</Text>
        </View>
        <View style={cs.summaryItem}>
          <Text style={cs.summaryLabel}>Trend</Text>
          <View style={cs.trendBadge}>
            <TrendingUp
              size={12}
              color={isUpTrend ? COLORS.success : COLORS.danger}
              style={{
                transform: [{ rotateZ: isUpTrend ? '0deg' : '180deg' }]
              }}
            />
            <Text style={[cs.trendText, { color: isUpTrend ? COLORS.success : COLORS.danger }]}>
              {isUpTrend ? 'Growing' : 'Declining'}
            </Text>
          </View>
        </View>
      </View>

      <View style={cs.chartArea}>
        {/* Y-axis labels */}
        <View style={cs.yAxis}>
          {gridValues.map((value, i) => (
            <View key={i} style={cs.yAxisLabel}>
              <Text style={cs.yAxisText}>{peso(value)}</Text>
            </View>
          ))}
        </View>

        {/* Chart */}
        <View style={cs.chartContent}>
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((p, i) => (
            <View
              key={i}
              style={[
                cs.gridLine,
                { 
                  bottom: `${p * 100}%`,
                  borderStyle: i === 0 ? 'solid' : 'dashed'
                },
              ]}
            />
          ))}

          {/* Data points and lines */}
          {data.map((v, i) => {
            const h = ((v - min) / range) * 100;
            const next = data[i + 1];
            const isHighest = v === max;
            
            return (
              <View key={i} style={cs.colWrap}>
                {/* Line segment */}
                {i < data.length - 1 && next !== undefined && (
                  <View
                    style={[
                      cs.segment,
                      {
                        height: 3,
                        backgroundColor: COLORS.brandRed,
                        left: SEGMENT_WIDTH / 2,
                        transform: [
                          { rotateZ: `${angleBetween(v, next)}deg` },
                        ],
                      },
                    ]}
                  />
                )}
                
                {/* Data point */}
                <View style={[cs.dotWrap, { bottom: `${h}%` }]}>
                  <View style={[cs.dot, isHighest && cs.dotHighlight]} />
                  {isHighest && (
                    <View style={cs.valueLabel}>
                      <Text style={cs.valueLabelText}>{peso(v)}</Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* X-axis labels */}
      {labels && (
        <View style={cs.labels}>
          {labels.map((l, i) => (
            <Text key={i} style={cs.labelText} numberOfLines={1}>
              {l}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}

/** ----------------------------------------------
 * STYLES
 * ---------------------------------------------- */
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 16, gap: 16 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardTitle: { fontSize: 16, fontWeight: "800", color: COLORS.text },
  row: { flexDirection: "row", gap: 12 },
  box: {
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },
  kpiCol: { flex: 1, justifyContent: "space-between" },
  label: { color: "#6B7280", fontSize: 12, marginBottom: 4 },
  bigValue: {
    fontSize: 28,
    fontWeight: "900",
    color: COLORS.text,
    marginBottom: 8,
  },
  metaRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  metaKey: { fontSize: 12, color: "#6B7280", marginRight: 6 },
  metaVal: { fontSize: 12, color: COLORS.text, fontWeight: "700" },
  changeWrap: { flexDirection: "row", alignItems: "center", gap: 6 },
  changeText: { fontSize: 12, fontWeight: "800" },
});

const cs = StyleSheet.create({
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 8,
  },
  summaryItem: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    padding: 10,
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 11,
    color: "#6B7280",
    marginBottom: 4,
    fontWeight: "500",
  },
  summaryValue: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: "800",
  },
  trendBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  trendText: {
    fontSize: 13,
    fontWeight: "700",
  },
  chartArea: {
    height: 240,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    backgroundColor: "#fff",
    flexDirection: "row",
    position: "relative",
    overflow: "hidden",
  },
  yAxis: {
    width: 60,
    paddingVertical: 8,
    justifyContent: "space-between",
    backgroundColor: "#FAFAFA",
    borderRightWidth: 1,
    borderRightColor: COLORS.border,
  },
  yAxisLabel: {
    paddingRight: 6,
    alignItems: "flex-end",
  },
  yAxisText: {
    fontSize: 10,
    color: "#6B7280",
    fontWeight: "600",
  },
  chartContent: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "flex-end",
    position: "relative",
  },
  gridLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 0,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  colWrap: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "flex-end",
    position: "relative",
  },
  dotWrap: {
    alignItems: "center",
    position: "absolute",
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.brandRed,
    borderWidth: 3,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  dotHighlight: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.brandRed,
    borderWidth: 4,
    borderColor: "#fff",
  },
  segment: {
    position: "absolute",
    width: SEGMENT_WIDTH,
    backgroundColor: COLORS.brandRed,
    bottom: "50%",
    shadowColor: COLORS.brandRed,
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 1,
  },
  valueLabel: {
    position: "absolute",
    bottom: 20,
    backgroundColor: COLORS.brandRed,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 2,
  },
  valueLabelText: {
    fontSize: 11,
    color: "#fff",
    fontWeight: "700",
  },
  labels: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 6,
  },
  labelText: {
    fontSize: 12,
    color: "#374151",
    textAlign: "center",
    fontWeight: "600",
  },
});