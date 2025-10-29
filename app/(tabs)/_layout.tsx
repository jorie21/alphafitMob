import { Tabs } from "expo-router";
import { BarChart3, CreditCard, Settings as Gear, Home, Users } from "lucide-react-native";

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: "#2563EB", tabBarStyle:{backgroundColor:"#fff"} }}>
      <Tabs.Screen name="dashboard"   options={{ title:"Dashboard",   tabBarIcon:({color,size})=> <Home color={color} size={size}/> }} />
      <Tabs.Screen name="transactions" options={{ title:"Transactions", tabBarIcon:({color,size})=> <CreditCard color={color} size={size}/> }} />
      <Tabs.Screen name="analytics"   options={{ title:"Analytics",   tabBarIcon:({color,size})=> <BarChart3 color={color} size={size}/> }} />
      <Tabs.Screen name="members"     options={{ title:"Members",     tabBarIcon:({color,size})=> <Users color={color} size={size}/> }} />
      {/* ✅ Add this */}
      <Tabs.Screen name="settings"    options={{ title:"Settings",    tabBarIcon:({color,size})=> <Gear color={color} size={size}/> }} />
    </Tabs>
  );
}
