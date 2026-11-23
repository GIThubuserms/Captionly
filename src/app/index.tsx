import { useAuth } from "@/context/authContext";
import { Redirect } from "expo-router";

import LoadingScreen from "./loading";

export default function Index() {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;

  return <Redirect href={user ? "/(tabs)/home" : "/(auth)/login"} />;
}
