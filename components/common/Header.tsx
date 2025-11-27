// components/common/Header.tsx
import { router } from "expo-router";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { COLORS } from "../../constants/colors";
import { Bell, Settings as Gear, RefreshCw } from "../../constants/icons";
import { useNotifications } from "../../lib/notifications-context";
import { useGlobalRefresh } from "../../lib/refresh-context";

export default function Header() {
  const { unreadCount } = useNotifications();
  const { triggerRefresh } = useGlobalRefresh();

  return (
    <View style={s.wrap}>
      {/* Left side: logo + brand */}
      <View style={s.left}>
        <Image
          source={require("../../assets/images/alphafit-logo.png")}
          style={s.logo}
          resizeMode="contain"
        />

        <View>
          <Text style={s.brandTop}>
            ALPHA <Text style={s.brandRed}>FITNESS</Text>
          </Text>
          <Text style={s.sub}>Owner Dashboard</Text>
        </View>
      </View>

      {/* Right side: icons */}
      <View style={s.icons}>
        {/* refresh */}
        <TouchableOpacity
          style={s.iconBtn}
          activeOpacity={0.8}
          onPress={triggerRefresh}
        >
          <RefreshCw size={18} color={COLORS.text} />
        </TouchableOpacity>

        {/* notification */}
        <TouchableOpacity
          style={s.iconBtn}
          activeOpacity={0.8}
          onPress={() => router.push("/(modals)/notifications")}
        >
          <Bell size={18} color={COLORS.text} />
          {unreadCount > 0 && (
            <View style={s.badgeDot}>
              <Text style={s.badgeText}>
                {unreadCount > 9 ? "9+" : unreadCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>

        {/* settings */}
        <TouchableOpacity
          style={s.iconBtn}
          activeOpacity={0.8}
          onPress={() => router.push("/(modals)/settings")}
        >
          <Gear size={18} color={COLORS.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  left: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { width: 36, height: 36, marginRight: 6 },
  brandTop: {
    fontSize: 14,
    fontWeight: "900",
    color: COLORS.text,
  },
  brandRed: { color: COLORS.brandRed },
  sub: { fontSize: 11, color: "#6B7280" },

  icons: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  badgeDot: {
    position: "absolute",
    top: 2,
    right: 2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.brandRed,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "800",
  },
});
