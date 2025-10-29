// app/index.tsx
import { Redirect } from "expo-router";

export default function Index() {
  // UI phase: always go to login first
  return <Redirect href="/(auth)/login" />;
}
