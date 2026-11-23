import { useAuth } from "@/context/authContext";
import {
  DEFAULT_WRITING_PROFILE,
  WRITING_PROFILE_FIELDS,
  PURPLE,
} from "@/constants";
import { router } from "expo-router";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { useState } from "react";
import { Image, Modal, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function Icon({name,color = PURPLE,size = 18,}:{name: SymbolViewProps["name"];color?: string;size?: number;}){
  return <SymbolView name={name} tintColor={color} size={size} />;
}

function ProfileScreen() {
  const { user, logout } = useAuth();
  const [preferences, setPreferences] = useState(DEFAULT_WRITING_PROFILE);
  const [draft, setDraft] = useState(DEFAULT_WRITING_PROFILE);
  const [customizing, setCustomizing] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  const name =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "Your profile";
    
  const avatar = user?.user_metadata?.avatar_url;
  const provider = user?.app_metadata?.provider;

  const handleLogout = async () => {
    setLoggingOut(true);
    setError("");
    try {
      await logout();
      router.replace("/(auth)/login");
    } catch {
      setError("Could not log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <SafeAreaView
      className="flex-1 bg-[#FAF8FC]"
      edges={["top", "left", "right"]}
    >
      <View className="h-14 flex-row items-center border-b border-[#EEEAF4] px-5">
        <Icon
          name={{
            ios: "sparkles",
            android: "auto_awesome",
            web: "auto_awesome",
          }}
          size={22}
        />
        <Text className="flex-1 text-center text-lg font-semibold text-[#3218BD]">
          Your profile
        </Text>
        <View className="w-[22px]" />
      </View>
      
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerClassName="px-4 pt-4 pb-8"
      >
        <View className="flex-row items-center gap-3 rounded-2xl border border-[#E8E3EF] bg-white p-4 shadow-sm shadow-[#302366]/5">
          <View className="relative">
            {typeof avatar === "string" && avatar ? (
              <Image
                source={{ uri: avatar }}
                className="h-16 w-16 rounded-full border-2 border-[#E5DFF1]"
              />
            ) : (
              <View className="h-16 w-16 items-center justify-center rounded-full border-2 border-[#E5DFF1] bg-[#F0EBFF]">
                <Icon
                  name={{
                    ios: "person.fill",
                    android: "person",
                    web: "person",
                  }}
                  size={34}
                  color="#8072B3"
                />
              </View>
            )}
            <View className="absolute bottom-0 right-0 h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#4A35D7]">
              <Icon
                name={{
                  ios: "sparkles",
                  android: "auto_awesome",
                  web: "auto_awesome",
                }}
                size={10}
                color="white"
              />
            </View>
          </View>
          <View className="flex-1">
            <Text
              className="text-lg font-bold text-[#182033]"
              numberOfLines={1}
            >
              {name}
            </Text>
            <Text className="mt-1 text-xs text-[#75849D]" numberOfLines={1}>
              {user?.email ?? "Captionly member"}
            </Text>
            <View className="mt-2 flex-row items-center gap-1.5">
              <View className="h-1.5 w-1.5 rounded-full bg-[#34CBA0]" />
              <Text className="text-xs text-[#6554FF]">
                Writing style ready
              </Text>
            </View>
          </View>
        </View>

        <View className="mt-5 overflow-hidden rounded-2xl border border-[#E8E3EF] bg-white shadow-sm shadow-[#302366]/5">
          <View className="border-b border-[#F3F0F7] p-4">
            <View className="flex-row items-center gap-2">
              <Icon
                name={{
                  ios: "slider.horizontal.3",
                  android: "tune",
                  web: "tune",
                }}
                size={18}
              />
              <Text className="flex-1 text-lg font-semibold text-[#182033]">
                Personal Writing DNA
              </Text>
              <Icon
                name={{
                  ios: "person.crop.circle",
                  android: "account_circle",
                  web: "account_circle",
                }}
                size={19}
                color="#6554FF"
              />
            </View>
            <Text className="mt-1 text-sm text-[#75849D]">
              How Captionly crafts captions to sound like you.
            </Text>
          </View>
          <View className="px-4">
            {WRITING_PROFILE_FIELDS.map((field, index) => (
              <View
                key={field.key}
                className={`min-h-12 flex-row items-center gap-2 py-3 ${index < WRITING_PROFILE_FIELDS.length - 1 ? "border-b border-[#F6F4F8]" : ""}`}
              >
                <Icon name={field.icon} color="#8A8495" size={16} />
                <Text className="flex-1 text-sm text-[#253047]">
                  {field.label}
                </Text>
                <View className="max-w-[180px] rounded-full border border-[#D8CFFF] bg-[#F0EDFF] px-3 py-1">
                  <Text className="text-xs text-[#4A35D7]">
                    {preferences[field.key]}
                  </Text>
                </View>
              </View>
            ))}
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setDraft(preferences);
                setCustomizing(true);
              }}
              className="mb-4 mt-2 min-h-11 flex-row items-center justify-center gap-2 rounded-xl border border-[#E8E0F1] bg-[#F6F2FA] px-3 py-3"
            >
              <Icon
                name={{
                  ios: "pencil.line",
                  android: "edit_note",
                  web: "edit_note",
                }}
                size={17}
                color="#6554FF"
              />
              <Text className="text-sm font-semibold text-[#4A35D7]">
                Customize writing style
              </Text>
            </Pressable>
          </View>
        </View>

        <View className="mt-5 h-px bg-[#E8E3EF]" />
        <View className="mt-5 h-px bg-[#E8E3EF]" />
        <Pressable
          accessibilityRole="button"
          disabled={loggingOut}
          onPress={handleLogout}
          className="mt-4 items-center py-3"
        >
          <Text className="text-sm font-medium text-red-600">
            {loggingOut ? "Logging out…" : "Log out of account"}
          </Text>
        </Pressable>
        {error ? (
          <Text
            accessibilityRole="alert"
            className="mb-2 text-center text-sm text-red-600"
          >
            {error}
          </Text>
        ) : null}
        <Text className="text-center font-mono text-[10px] text-[#75849D]">
          {provider
            ? `Connected via ${provider === "google" ? "Google" : provider === "email" ? "Email" : provider} Auth`
            : "Captionly"}
        </Text>
      </ScrollView>

      <Modal
        visible={customizing}
        transparent
        animationType="fade"
        onRequestClose={() => setCustomizing(false)}
      >
        <View className="flex-1 justify-center bg-black/30 px-5 py-12">
          <View
            className="max-h-full rounded-2xl bg-white p-5"
            accessibilityViewIsModal
          >
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text className="text-xl font-bold text-[#182033]">
                Customize writing style
              </Text>
              <Text className="mt-2 mb-4 text-sm text-[#75849D]">
                Preferences stay on this screen until backend saving is
                connected.
              </Text>
              {WRITING_PROFILE_FIELDS.map((field) => (
                <View key={field.key} className="mb-4">
                  <Text className="mb-2 text-sm font-semibold text-[#253047]">
                    {field.label}
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    {field.options.map((option) => (
                      <Pressable
                        key={option}
                        accessibilityRole="button"
                        accessibilityState={{
                          selected: draft[field.key] === option,
                        }}
                        onPress={() =>
                          setDraft((current) => ({
                            ...current,
                            [field.key]: option,
                          }))
                        }
                        className={`rounded-full border px-3 py-2 ${draft[field.key] === option ? "border-[#4A35D7] bg-[#4A35D7]" : "border-[#E8E3EF] bg-white"}`}
                      >
                        <Text
                          className={`text-sm ${draft[field.key] === option ? "text-white" : "text-[#52627A]"}`}
                        >
                          {option}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ))}
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setPreferences(draft);
                  setCustomizing(false);
                }}
                className="mt-2 items-center rounded-xl bg-[#4A35D7] py-3"
              >
                <Text className="text-base font-semibold text-white">
                  Save preferences
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => setCustomizing(false)}
                className="mt-2 items-center p-3"
              >
                <Text className="text-sm text-[#75849D]">Cancel</Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default ProfileScreen;
