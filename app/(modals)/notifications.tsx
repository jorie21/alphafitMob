// app/(modals)/notifications.tsx
import { Stack } from "expo-router";
import {
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { COLORS } from "../../constants/colors";
import { useNotifications } from "../../lib/notifications-context";

export default function NotificationsModal() {
  const { notifications, markAllRead } = useNotifications();

  return (
    <>
      <Stack.Screen
        options={{
          presentation: "modal",
          title: "Notifications",
        }}
      />
      <View style={s.page}>
        <View style={s.head}>
          <Text style={s.title}>Notifications</Text>
          {notifications.length > 0 && (
            <TouchableOpacity onPress={markAllRead}>
              <Text style={s.markRead}>Mark all as read</Text>
            </TouchableOpacity>
          )}
        </View>

        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          renderItem={({ item }) => (
            <View style={[s.card, !item.read && s.unread]}>
              <Text style={s.cardTitle}>{item.title}</Text>
              <Text style={s.cardMsg}>{item.message}</Text>
              <Text style={s.cardTime}>
                {new Date(item.created_at).toLocaleString("en-PH", {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Text>
            </View>
          )}
          ListEmptyComponent={
            <View style={s.empty}>
              <Text style={s.emptyText}>No notifications yet.</Text>
            </View>
          }
        />
      </View>
    </>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  head: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: { fontSize: 18, fontWeight: "900", color: COLORS.text },
  markRead: { fontSize: 12, color: COLORS.brandBlue, fontWeight: "700" },

  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
  },
  unread: {
    borderColor: COLORS.brandBlue,
  },
  cardTitle: { fontSize: 14, fontWeight: "800", color: COLORS.text },
  cardMsg: { fontSize: 12, color: COLORS.muted, marginTop: 4 },
  cardTime: { fontSize: 11, color: "#9CA3AF", marginTop: 6 },

  empty: { alignItems: "center", marginTop: 40 },
  emptyText: { color: COLORS.muted },
});
