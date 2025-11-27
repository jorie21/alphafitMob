import { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Header from "../../components/common/Header";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import { COLORS } from "../../constants/colors";
import { Download } from "../../constants/icons";
import { useGlobalRefresh } from "../../lib/refresh-context";
import { supabase } from "../../lib/supabaseClient";
import { peso } from "../../lib/utils";

type Tx = {
  record_id: string;
  user_id: string | null;
  username: string;
  source: string | null;
  plan_title: string | null;
  price: number | null;
  walkin_payment: number | null;
  status: string | null;
  created_at: string;
};

export default function Transactions() {
   const { refreshKey } = useGlobalRefresh();
  const [transactions, setTransactions] = useState<Tx[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"ALL" | "Completed" | "Pending">("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, [refreshKey]);

  /** ✅ Fetch from Supabase with manual user merge */
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      console.log("📦 Fetching transactions from Supabase...");

      // 1️⃣ Fetch from all_services (active + pending + paid)
      const { data: txData, error: txErr } = await supabase
        .from("all_services")
        .select("*")
        .in("status", ["active", "pending", "PAID", "paid"])
        .order("created_at", { ascending: false });

      if (txErr) throw txErr;
      console.log(`✅ ${txData?.length || 0} transactions fetched.`);

      // 2️⃣ Fetch users separately
      const { data: users, error: userErr } = await supabase
        .from("users")
        .select("id, username");

      if (userErr) throw userErr;
      console.log(`👤 ${users?.length || 0} users fetched.`);

      // 3️⃣ Normalize + merge shape to Tx
      const merged: Tx[] =
        txData?.map((tx: any) => {
          const user = users?.find((u) => u.id === tx.user_id);
          return {
            record_id: tx.record_id,
            user_id: tx.user_id ?? null,
            username: user?.username ?? "Unknown",
            source: tx.source ?? null,
            plan_title:
              tx.plan_title ?? tx.title ?? tx.gymplan ?? null, // best-effort label
            price: tx.price ?? null,
            walkin_payment: tx.walkin_payment ?? null,
            status: tx.status ?? null,
            created_at: tx.created_at, // 🔥 use created_at from view
          };
        }) ?? [];

      if (merged.length > 0) {
        console.log("📋 Sample Transaction:", merged[0]);
      }

      setTransactions(merged);
    } catch (err) {
      console.error("❌ Error fetching transactions:", err);
    } finally {
      setLoading(false);
    }
  };

  const normalizeStatus = (s?: string | null) => s?.toLowerCase() ?? "";

  /** 🔍 Filter + Search logic */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return transactions
      .filter((tx) => {
        const st = normalizeStatus(tx.status);
        if (status === "ALL") return true;
        if (status === "Completed") return st === "active" || st === "paid";
        if (status === "Pending") return st === "pending";
        return false;
      })
      .filter((tx) =>
        q.length === 0
          ? true
          : tx.username.toLowerCase().includes(q) ||
            (tx.source ?? "").toLowerCase().includes(q) ||
            (tx.plan_title ?? "").toLowerCase().includes(q) ||
            tx.created_at.toLowerCase().includes(q)
      );
  }, [query, status, transactions]);

  return (
    <View style={s.page}>
      <Header />

      {/* Controls */}
      <View style={s.controls}>
        <View style={s.searchWrap}>
          <TextInput
            placeholder="Search by username, plan, or date"
            placeholderTextColor={COLORS.muted}
            value={query}
            onChangeText={setQuery}
            style={s.search}
          />
        </View>

        <View style={s.filters}>
          <Chip label="All" active={status === "ALL"} onPress={() => setStatus("ALL")} />
          <Chip
            label="Completed"
            active={status === "Completed"}
            onPress={() => setStatus("Completed")}
          />
          <Chip
            label="Pending"
            active={status === "Pending"}
            onPress={() => setStatus("Pending")}
          />
        </View>

        <View style={s.actionsRow}>
          <Button title="Export CSV" variant="outline" />
          <View style={{ width: 8 }} />
          <TouchableOpacity
            style={s.iconBtn}
            activeOpacity={0.9}
            onPress={fetchTransactions}
          >
            <Download size={18} color={COLORS.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.record_id} // 🔥 FIXED key
        contentContainerStyle={{ padding: 16, paddingTop: 0 }}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item }) => <TxRow item={item} />}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={s.emptyTxt}>
              {loading ? "Loading transactions..." : "No transactions found."}
            </Text>
          </View>
        }
      />
    </View>
  );
}

/** 🧾 Transaction Card Row */
function TxRow({ item }: { item: Tx }) {
  const normalizeStatus = (s?: string | null) => s?.toLowerCase() ?? "";

  const st = normalizeStatus(item.status);
  const statusLabel =
    st === "active" || st === "paid"
      ? "Completed"
      : st === "pending"
      ? "Pending"
      : "Unknown";

  const tone =
    statusLabel === "Completed"
      ? "success"
      : statusLabel === "Pending"
      ? "warning"
      : "neutral";

  return (
    <Card>
      <View style={s.rowHead}>
        <Text style={s.name}>{item.username || "Unknown User"}</Text>
        <Badge label={statusLabel} tone={tone as any} />
      </View>

      <View style={{ height: 6 }} />

      <View style={s.rowBody}>
        <View style={s.col}>
          <Text style={s.label}>Service</Text>
          <Text style={s.value}>{item.source?.toUpperCase() || "N/A"}</Text>
        </View>
        <View style={s.col}>
          <Text style={s.label}>Date</Text>
          <Text style={s.value}>
            {new Date(item.created_at).toLocaleDateString("en-PH", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </Text>
        </View>
        <View style={[s.col, { alignItems: "flex-end", flex: 0.7 }]}>
          <Text style={s.label}>Amount</Text>
          <Text style={[s.value, { fontWeight: "900" }]}>
            {peso(item.price ?? item.walkin_payment ?? 0)}
          </Text>
        </View>
      </View>
    </Card>
  );
}

/** 🟦 Filter Chip */
function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[s.chip, active ? s.chipActive : undefined]}
      activeOpacity={0.85}
    >
      <Text style={[s.chipTxt, active ? s.chipTxtActive : undefined]}>{label}</Text>
    </TouchableOpacity>
  );
}

/* ---------- styles ---------- */
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.bg },
  controls: { padding: 16, gap: 12 },
  searchWrap: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    backgroundColor: "#fff",
  },
  search: { paddingHorizontal: 12, paddingVertical: 10, color: COLORS.text },
  filters: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  actionsRow: { flexDirection: "row", alignItems: "center" },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  rowHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  name: { fontSize: 16, fontWeight: "800", color: COLORS.text },
  rowBody: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  col: { flex: 1 },
  label: { fontSize: 12, color: COLORS.muted },
  value: { fontSize: 12, color: COLORS.text, fontWeight: "700", marginTop: 2 },
  empty: { padding: 24, alignItems: "center" },
  emptyTxt: { color: COLORS.muted },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#fff",
  },
  chipActive: { backgroundColor: "#EEF2FF", borderColor: "#C7D2FE" },
  chipTxt: { fontSize: 12, color: COLORS.text },
  chipTxtActive: { color: COLORS.brandBlue, fontWeight: "800" },
});
