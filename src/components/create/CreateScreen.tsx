import { CREATE_STEPS } from "@/constants";
import { router } from "expo-router";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { ReactNode } from "react";

export function CreateIcon({
  name,
  color = "#4A35D7",
  size = 20,
}: {
  name: SymbolViewProps["name"];
  color?: string;
  size?: number;
}) {
  return <SymbolView name={name} size={size} tintColor={color} />;
}

export function PrimaryButton({
  title,
  onPress,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      className={`min-h-12 items-center justify-center rounded-xl px-4 py-3 ${disabled ? "bg-[#C8C2EC]" : "bg-[#4A35D7] active:opacity-80"}`}
    >
      <Text className="text-base font-bold text-white">{title}</Text>
    </Pressable>
  );
}

export default function CreateScreen({
  children,
  step,
  title = "Create a caption",
  onBack,
  headerAction,
}: {
  children: ReactNode;
  step?: number;
  title?: string;
  onBack: () => void;
  headerAction?: ReactNode;
}) {
  return (
    <SafeAreaView
      className="flex-1 bg-[#FAF8FC]"
      edges={["top", "left", "right"]}
    >

      <View className="min-h-16 flex-row items-center justify-between bg-white px-4 py-3">
        <Pressable
          accessibilityRole="button"
          onPress={onBack}
          className="flex-row items-center gap-1 py-2"
        >
          <CreateIcon
            name={{
              ios: "arrow.left",
              android: "arrow_back",
              web: "arrow_back",
            }}
            size={17}
            color="#64748B"
          />
          <Text className="text-sm text-[#52627A]">
            {step === 1 ? "Home" : "Back"}
          </Text>
        </Pressable>

        <View className="items-center">
          <Text className="text-base font-semibold text-[#182033]">
            {title}
          </Text>
          {step && step > 1 && (
            <Text className="mt-1 text-xs text-[#75849D]">
              Step {step} of 3
            </Text>
          )}
        </View>
        
        {headerAction ?? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close create caption"
            hitSlop={10}
            onPress={() => router.navigate("/(tabs)/home")}
          >
            <CreateIcon
              name={{ ios: "xmark", android: "close", web: "close" }}
              color="#94A3B8"
            />
          </Pressable>
        )}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerClassName="px-5 pt-5 pb-8"
      >
        {step && step < 3 && (
          <View className="mb-5 flex-row rounded-xl bg-[#F1F5F9] p-1">
            {CREATE_STEPS.map((label, index) => (
              <View
                key={label}
                className={`flex-1 items-center rounded-lg py-1.5 ${step === index + 1 ? "bg-[#4A35D7]" : ""}`}
              >
                <Text
                  className={`text-sm font-semibold ${step === index + 1 ? "text-white" : "text-[#94A3B8]"}`}
                >
                  {index + 1} {label}
                </Text>
              </View>
            ))}
          </View>
        )}
        {children}
      </ScrollView>

    </SafeAreaView>
  );
}
