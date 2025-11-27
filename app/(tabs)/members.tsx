import { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Header from "../../components/common/Header";
import StatCard from "../../components/common/StatCard";
import Badge from "../../components/ui/Badge";
import Card from "../../components/ui/Card";
import { COLORS } from "../../constants/colors";
import { Users } from "../../constants/icons";
import { useGlobalRefresh } from "../../lib/refresh-context";
import { supabase } from "../../lib/supabaseClient";

/** 🔹 Data type */
type Member = {
  id: string;
  user_id?: string;
  username?: string | null;
  type?: string | null;
  status: string;
  created_at: string;
  avatar?: string;
};

export default function Members() {
   const { refreshKey } = useGlobalRefresh();
  const [members, setMembers] = useState<Member[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"All" | "Active" | "Inactive">("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMembers();
  }, [refreshKey]);

  /** ✅ Manual fetch + merge of keycards and users */
  const fetchMembers = async () => {
    try {
      setLoading(true);
      console.log("📦 Fetching members from Supabase...");

      const [{ data: keycards, error: keyErr }, { data: users, error: userErr }] = await Promise.all([
        supabase.from("keycards").select("id, user_id, type, status, created_at"),
        supabase.from("users").select("id, username, profile_picture"),
      ]);

      if (keyErr) throw keyErr;
      if (userErr) throw userErr;

      console.log(`✅ Keycards: ${keycards?.length || 0}, Users: ${users?.length || 0}`);

      const merged = keycards?.map((k: any) => {
        const user = users?.find((u: any) => u.id === k.user_id);
        return {
          id: k.id,
          user_id: k.user_id,
          username: user?.username || "Unknown",
          type: k.type || "Basic",
          status:
            k.status === "active"
              ? "Active"
              : k.status === "expired"
              ? "Expired"
              : k.status === "pending"
              ? "Inactive"
              : "Inactive",
          created_at: k.created_at,
          avatar: user?.profile_picture || "https://i.pravatar.cc/150",
        };
      }) || [];

      console.log(`🧾 ${merged.length} members merged successfully.`);
      if (merged.length > 0) console.log("👤 Sample member:", merged[0]);

      setMembers(merged);
    } catch (err) {
      console.error("❌ Error fetching members:", err);
    } finally {
      setLoading(false);
    }
  };

  /** 🔍 Totals */
  const totalMembers = members.filter(
    (m) => ["Active", "Inactive", "Expired"].includes(m.status)
  ).length;

  const totalActive = members.filter((m) => m.status === "Active").length;

  /** 🔍 Filter + Search */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter(
      (m) =>
        (filter === "All" || m.status === filter) &&
        (m.username?.toLowerCase().includes(q) ||
          m.type?.toLowerCase().includes(q) ||
          m.created_at?.toLowerCase().includes(q))
    );
  }, [query, filter, members]);

  return (
    <View style={s.page}>
      <Header />

      {/* Fixed Header Section */}
      <View style={s.fixedHeader}>
        {/* Summary cards */}
        <View style={s.summaryRow}>
          <StatCard
            title="Total Members"
            value={loading ? "..." : totalMembers}
            caption="All registered members"
            tone="neutral"
          />
          <StatCard
            title="Active Members"
            value={loading ? "..." : totalActive}
            caption="Currently active"
            tone="success"
          />
        </View>

        {/* Search + Filters */}
        <View style={s.controls}>
          <View style={s.searchWrap}>
            <TextInput
              placeholder="Search username or type..."
              placeholderTextColor={COLORS.muted}
              style={s.search}
              value={query}
              onChangeText={setQuery}
            />
          </View>

          <View style={s.filterRow}>
            {["All", "Active", "Inactive"].map((v) => (
              <Chip key={v} label={v} active={filter === v} onPress={() => setFilter(v as any)} />
            ))}
          </View>

          {/* 🔄 Reload button only */}
          <View style={s.actionsRow}>
            <TouchableOpacity style={s.iconBtn} activeOpacity={0.85} onPress={fetchMembers}>
              <Users size={18} color={COLORS.text} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Scrollable Member List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={s.listContent}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item }) => <MemberCard member={item} />}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={s.emptyTxt}>
              {loading ? "Loading members..." : "No members found."}
            </Text>
          </View>
        }
      />
    </View>
  );
}

/* ---------------- COMPONENTS ---------------- */
function MemberCard({ member }: { member: Member }) {
  const tone =
    member.status === "Active"
      ? "success"
      : member.status === "Inactive"
      ? "warning"
      : member.status === "Expired"
      ? "danger"
      : "neutral";

  return (
    <Card style={s.card}>
      <View style={s.memberRow}>
        <Image source={{ uri: member.avatar }} style={s.avatar} />
        <View style={{ flex: 1 }}>
          <Text style={s.name}>{member.username}</Text>
          <Text style={s.type}>{member.type}</Text>
          <Text style={s.joined}>
            Joined{" "}
            {new Date(member.created_at).toLocaleDateString("en-PH", {
              month: "short",
              year: "numeric",
            })}
          </Text>
        </View>
        <Badge label={member.status} tone={tone as any} />
      </View>
    </Card>
  );
}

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
      style={[
        s.chip,
        active ? { backgroundColor: "#EEF2FF", borderColor: "#C7D2FE" } : null,
      ]}
      activeOpacity={0.85}
    >
      <Text
        style={[
          s.chipTxt,
          active ? { color: COLORS.brandBlue, fontWeight: "800" } : null,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

/* ---------------- STYLES ---------------- */
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.bg },
  fixedHeader: {
    backgroundColor: COLORS.bg,
  },
  summaryRow: { flexDirection: "row", gap: 12, padding: 16 },
  controls: { paddingHorizontal: 16, gap: 12, marginTop: -4, marginBottom: 10 },
  searchWrap: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    backgroundColor: "#fff",
  },
  search: { paddingHorizontal: 12, paddingVertical: 10, color: COLORS.text },
  filterRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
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
  listContent: { 
    padding: 16, 
    paddingTop: 0,
  },
  card: { padding: 14 },
  memberRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: { width: 50, height: 50, borderRadius: 25 },
  name: { fontSize: 16, fontWeight: "800", color: COLORS.text },
  type: { fontSize: 13, color: COLORS.muted },
  joined: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#fff",
  },
  chipTxt: { fontSize: 12, color: COLORS.text },
  empty: { padding: 24, alignItems: "center" },
  emptyTxt: { color: COLORS.muted },
});