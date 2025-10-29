import { router } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "../../constants/colors";
import { Bell, Settings as Gear } from "../../constants/icons";

export default function Header() {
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
        <TouchableOpacity style={s.iconBtn} activeOpacity={0.8}>
          <Bell size={18} color={COLORS.text} />
        </TouchableOpacity>

      <TouchableOpacity
        style={s.iconBtn}
        activeOpacity={0.8}
       onPress={() => router.push("/(modals)/settings")}   // <- open modal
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
});
