import CaptionlyLogo from "@/components/CaptionlyLogo";
import { useAuth } from "@/context/authContext";
import { router } from "expo-router";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const colors = {
  accent: "#4A35D7",
  ink: "#211F2C",
  muted: "#777382",
  icon: "#8A8695",
};

type AppSymbolProps = {
  name: SymbolViewProps["name"];
  size?: number;
  color?: string;
};

function AppSymbol({ name, size = 20, color = colors.icon }: AppSymbolProps) {
  return <SymbolView name={name} size={size} tintColor={color} />;
}

function LoginScreen() {
  const { login, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async () => {
    setErrorMessage("");
    try {
      await login(email.trim(), password);
      router.replace("/(tabs)/home");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not sign in. Please try again.",
      );
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F7F4FC]" edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="flex-grow px-5 pb-5"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="items-center pb-5 pt-6">
            <View className="mb-3">
              <CaptionlyLogo size={56} showName={false} />
            </View>

            <View className="flex-row items-center gap-2">
              <Text className="text-xl font-bold tracking-tight text-[#3218BD]">
                Captionly
              </Text>
              <View className="rounded-full bg-[#E7E1FF] px-2 py-1">
                <Text className="text-sm font-semibold text-[#4A35D7]">
                  AI 2.0
                </Text>
              </View>
            </View>
            <Text className="mt-1 text-base text-[#373142]">
              Captions that sound genuinely like you.
            </Text>
          </View>

          <View className="rounded-[28px] bg-white px-5 pb-8 pt-7 shadow-lg shadow-[#DCD5E7]">
            <View className="mb-6">
              <Text className="text-2xl font-bold tracking-tight text-[#211F2C]">
                Welcome back
              </Text>
              <Text className="mt-1 max-w-[280px] text-base leading-5 text-[#777382]">
                Log in to continue crafting high-impact captions.
              </Text>
            </View>

            <View className="mb-4">
              <Text className="mb-2 text-base font-semibold text-[#38343E]">
                Email address
              </Text>
              <View className="h-12 flex-row items-center rounded-xl border border-[#E6E1EA] bg-[#FAF8FC] px-4">
                <AppSymbol
                  name={{ ios: "envelope", android: "mail", web: "mail" }}
                  size={19}
                />
                <TextInput
                  className="ml-3 flex-1 text-base text-[#211F2C]"
                  autoCapitalize="none"
                  autoComplete="email"
                  keyboardType="email-address"
                  onChangeText={setEmail}
                  placeholder="name@work.com"
                  placeholderTextColor="#96919F"
                  value={email}
                />
              </View>
            </View>

            <View>
              <View className="mb-2 flex-row items-center justify-between">
                <Text className="text-base font-semibold text-[#38343E]">
                  Password
                </Text>
                <Pressable hitSlop={10}>
                  <Text className="text-base font-semibold text-[#5B42DD]">
                    Forgot password?
                  </Text>
                </Pressable>
              </View>
              <View className="h-12 flex-row items-center rounded-xl border border-[#E6E1EA] bg-[#FAF8FC] px-4">
                <AppSymbol
                  name={{ ios: "lock", android: "lock", web: "lock" }}
                  size={19}
                />
                <TextInput
                  className="mx-3 flex-1 text-base text-[#211F2C]"
                  autoCapitalize="none"
                  autoComplete="current-password"
                  onChangeText={setPassword}
                  placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                  placeholderTextColor="#777382"
                  secureTextEntry
                  value={password}
                />
                <Pressable hitSlop={10}>
                  <AppSymbol
                    name={{
                      ios: "eye",
                      android: "visibility",
                      web: "visibility",
                    }}
                    size={21}
                  />
                </Pressable>
              </View>
            </View>

            <Pressable
              className="mt-6 h-[54px] flex-row items-center justify-center rounded-xl bg-[#4A35D7] shadow-md shadow-[#4A35D7]/30 active:opacity-90"
              onPress={handleLogin}
              disabled={loading}
            >
              <Text className="text-base font-bold text-white">
                {loading ? "Signing in..." : "Sign in to Captionly"}
              </Text>
              <View className="ml-3">
                <AppSymbol
                  name={{
                    ios: "arrow.right",
                    android: "arrow_forward",
                    web: "arrow_forward",
                  }}
                  size={20}
                  color="#FFFFFF"
                />
              </View>
            </Pressable>

            {errorMessage ? (
              <Text className="mt-3 text-base text-red-600">
                {errorMessage}
              </Text>
            ) : null}

            <View className="mt-6 h-px bg-[#F0EDF4]" />
          </View>

          <View className="mt-auto items-center pt-8">
            <View className="w-full flex-row items-center justify-center rounded-full border border-[#E7E1EB] bg-[#FAF8FC] px-4 py-2.5">
              <View className="mr-2 flex-row">
                {[
                  ["M", "#E4DDFF"],
                  ["S", "#DDE6FF"],
                  ["E", "#E8EDF5"],
                ].map(([initial, background], index) => (
                  <View
                    key={initial}
                    className={`h-6 w-6 items-center justify-center rounded-full border-2 border-white ${index > 0 ? "-ml-2" : ""}`}
                    style={{ backgroundColor: background }}
                  >
                    <Text className="text-[10px] font-semibold text-[#4230B7]">
                      {initial}
                    </Text>
                  </View>
                ))}
              </View>
              <AppSymbol
                name={{ ios: "star.fill", android: "star", web: "star" }}
                size={14}
                color="#E89612"
              />
              <Text className="ml-1.5 flex-1 text-sm text-[#443E50]">
                Trusted by{" "}
                <Text className="font-bold text-[#211F2C]">12,000+</Text>{" "}
                creators and founders
              </Text>
            </View>

            <Text className="mt-4 text-base text-[#332E3D]">
              Don&apos;t have an account?{" "}
              <Text
                className="font-bold text-[#3218BD]"
                onPress={() => router.push("/(auth)/signup")}
              >
                Sign up
              </Text>
            </Text>

            <Text className="mt-6 text-center text-sm leading-5 text-[#777382]">
              By continuing, you agree to Captionly&apos;s{" "}
              <Text className="underline">Terms</Text> &amp;{" "}
              <Text className="underline">Privacy Policy</Text>.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default LoginScreen;
