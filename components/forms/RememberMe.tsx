import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS } from "../../constants/colors";

type Props = { checked: boolean; onChange: (v: boolean) => void; };

export default function RememberMe({ checked, onChange }: Props) {
  return (
    <View style={s.row}>
      <Pressable onPress={() => onChange(!checked)} style={[s.box, checked && s.boxChecked]}>
        {checked ? <View style={s.dot} /> : null}
      </Pressable>
      <Text style={s.text}>Remember me</Text>
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  box: { width: 16, height: 16, borderRadius: 3, borderWidth: 1.5, borderColor: COLORS.brandBlue, marginRight: 8, alignItems: "center", justifyContent: "center" },
  boxChecked: { backgroundColor: COLORS.brandBlue },
  dot: { width: 8, height: 8, backgroundColor: "#fff", borderRadius: 2 },
  text: { color: COLORS.text, fontSize: 12 },
});
