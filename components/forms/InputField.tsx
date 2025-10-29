import { ReactNode } from "react";
import { StyleSheet, Text, TextInput, View, ViewStyle } from "react-native";
import { COLORS } from "../../constants/colors";

type Props = {
  label?: string;
  placeholder?: string;
  icon?: ReactNode;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "email-address" | "numeric";
  style?: ViewStyle;
  value?: string;
  onChangeText?: (t: string) => void;
};

export default function InputField({
  label, placeholder, icon, secureTextEntry, keyboardType, style, value, onChangeText,
}: Props) {
  return (
    <View style={style}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <View style={s.wrap}>
        {icon ? <View style={s.icon}>{icon}</View> : null}
        <TextInput
          style={[s.input]}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          value={value}
          onChangeText={onChangeText}
          autoCapitalize="none"
        />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  label: { marginBottom: 6, color: COLORS.text, fontWeight: "600" },
  wrap: {
    height: 44, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: 10, justifyContent: "center", backgroundColor: "#fff",
  },
  icon: { position: "absolute", left: 12, zIndex: 1, height: "100%", justifyContent: "center" },
  input: { height: "100%", paddingHorizontal: 12, fontSize: 14, color: COLORS.text },
});
