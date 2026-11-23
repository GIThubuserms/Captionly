import CaptionlyLogo from "@/components/CaptionlyLogo";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { useState } from "react";
import { useAuth } from "@/context/authContext";
import { router } from "expo-router";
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

type AppSymbolProps = {
  name: SymbolViewProps["name"];
  size?: number;
  color?: string;
};

function AppSymbol({ name, size = 18, color = "#8A8695" }: AppSymbolProps) {
  return <SymbolView name={name} size={size} tintColor={color} />;
}

function SignupScreen() {
  const { signup, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const handleSignup = async () => {
    setMessage("");
    try {
      const hasSession = await signup(email.trim(), password);
      if (hasSession) {
        router.replace("/(tabs)/home");
      } else {
        setIsError(false);
        setMessage("Check your email to confirm your account, then sign in.");
      }
    } catch (error) {
      setIsError(true);
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not create your account. Please try again.",
      );
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#FBF8FC]" edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="flex-grow px-5"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="h-14 flex-row items-center justify-center">
            <Pressable
              className="absolute left-0 h-10 w-10 items-center justify-center rounded-full bg-[#F2EFF4] active:opacity-70"
              hitSlop={6}
            >
              <AppSymbol
                name={{
                  ios: "arrow.left",
                  android: "arrow_back",
                  web: "arrow_back",
                }}
                size={19}
                color="#25212B"
              />
            </Pressable>
            <CaptionlyLogo size={28} />
          </View>

          <View className="pt-24">
            <View className="mb-5">
              <Text className="text-[26px] font-bold tracking-tight text-[#17141B]">
                Create your account
              </Text>
              <Text className="mt-1 max-w-[315px] text-base leading-6 text-[#443E50]">
                Start creating captions that match your authentic voice.
              </Text>
            </View>

            <View className="mb-3">
              <Text className="mb-2 text-base font-medium text-[#302B37]">
                Full name
              </Text>
              <View className="h-12 flex-row items-center rounded-xl border border-[#E2DDE8] bg-white px-4">
                <AppSymbol
                  name={{ ios: "person", android: "person", web: "person" }}
                  size={18}
                />
                <TextInput
                  className="ml-3 flex-1 text-base text-[#211F2C]"
                  autoCapitalize="words"
                  autoComplete="name"
                  placeholder="Murtaza"
                  placeholderTextColor="#211F2C"
                />
              </View>
            </View>

            <View className="mb-3">
              <Text className="mb-2 text-base font-medium text-[#302B37]">
                Email address
              </Text>
              <View className="h-12 flex-row items-center rounded-xl border border-[#E2DDE8] bg-white px-4">
                <AppSymbol
                  name={{ ios: "envelope", android: "mail", web: "mail" }}
                  size={18}
                />
                <TextInput
                  className="ml-3 flex-1 text-base text-[#211F2C]"
                  autoCapitalize="none"
                  autoComplete="email"
                  keyboardType="email-address"
                  onChangeText={setEmail}
                  placeholder="murtaza@creator.com"
                  placeholderTextColor="#211F2C"
                  value={email}
                />
              </View>
            </View>

            <View>
              <Text className="mb-2 text-base font-medium text-[#302B37]">
                Password
              </Text>
              <View className="h-12 flex-row items-center rounded-xl border border-[#E2DDE8] bg-white px-4">
                <AppSymbol
                  name={{ ios: "lock", android: "lock", web: "lock" }}
                  size={18}
                />
                <TextInput
                  className="mx-3 flex-1 text-base text-[#211F2C]"
                  autoCapitalize="none"
                  autoComplete="new-password"
                  onChangeText={setPassword}
                  placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                  placeholderTextColor="#211F2C"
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
                    size={19}
                  />
                </Pressable>
              </View>
            </View>

            <Pressable
              className="mt-8 h-12 flex-row items-center justify-center rounded-full bg-[#4A35D7] active:opacity-90"
              onPress={handleSignup}
              disabled={loading}
            >
              <Text className="text-base font-bold text-white">
                {loading ? "Creating account..." : "Create free account"}
              </Text>
              <View className="ml-2.5">
                <AppSymbol
                  name={{
                    ios: "arrow.right",
                    android: "arrow_forward",
                    web: "arrow_forward",
                  }}
                  size={18}
                  color="#FFFFFF"
                />
              </View>
            </Pressable>

            {message ? (
              <Text
                className={`mt-3 text-center text-base ${isError ? "text-red-600" : "text-[#4A35D7]"}`}
              >
                {message}
              </Text>
            ) : null}

            <View className="mt-4 h-px bg-[#EEE9F0]" />

            <Text className="px-4 pt-5 text-center text-sm leading-5 text-[#777382]">
              By signing up, you agree to Captionly&apos;s{" "}
              <Text className="underline">Terms</Text> &amp;{" "}
              <Text className="underline">Privacy Policy</Text>.
            </Text>
          </View>

          <View className="mt-auto border-t border-[#F0ECF2] pb-1 pt-4">
            <Text className="text-center text-base text-[#6D6875]">
              Already have an account?{" "}
              <Text
                className="font-bold text-[#4329D4]"
                onPress={() => router.push("/(auth)/login")}
              >
                Sign in
              </Text>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default SignupScreen;
