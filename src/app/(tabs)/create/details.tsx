import { TOPICS, TONES, GOALS, PLATFORMS, LANGUAGES } from "@/constants";
import { Redirect, router } from "expo-router";
import { useState } from "react";
import { Image, Modal, Pressable, Text, View } from "react-native";
import CreateScreen, { PrimaryButton } from "@/components/create/CreateScreen";
import { useCreateCaption } from "@/context/createCaptionContext";

function Choices({
  options,
  selected,
  onSelect,
}: {
  options: string[];
  selected: string;
  onSelect: (value: string) => void;
}) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {options.map((option) => (
        <Pressable
          key={option}
          accessibilityRole="button"
          accessibilityState={{ selected: selected === option }}
          onPress={() => onSelect(option)}
          className={`rounded-full border px-3 py-2 ${selected === option ? "border-[#4A35D7] bg-[#4A35D7]" : "border-[#E5EAF3] bg-white"}`}
        >
          <Text
            className={`text-sm ${selected === option ? "font-semibold text-white" : "text-[#253047]"}`}
          >
            {option}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export default function DetailsScreen() {
  const {
    photo,
    details,
    setDetail,
    generateCaptions,
    status,
    allowance,
    refreshCaptions,
  } = useCreateCaption();
  const [showConsent, setShowConsent] = useState(false);
  const busy = status === "preparing" || status === "generating";
  const usedAllowance = allowance?.remaining === 0;

  if (!photo) return <Redirect href="/(tabs)/create" />;

  return (
    <CreateScreen step={2} onBack={() => router.back()}>
      <Text className="text-2xl font-bold text-[#182033]">
        Tell us about your post
      </Text>
      <Text className="mt-1 mb-4 text-sm leading-5 text-[#75849D]">
        These details help us create a caption that fits your voice.
      </Text>
      <View className="mb-5 flex-row items-center gap-3 rounded-xl border border-[#EFEBF7] bg-white p-3">
        <Image source={{ uri: photo.uri }} className="h-10 w-10 rounded-lg" />

        <View className="flex-1">
          <Text
            numberOfLines={1}
            className="text-sm font-semibold text-[#253047]"
          >
            {photo.fileName ?? "Selected photo"}
          </Text>
          <Text className="mt-1 text-xs text-[#75849D]">
            Topic: {details.topic}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          hitSlop={10}
        >
          <Text className="text-sm font-semibold text-[#4A35D7]">Edit</Text>
        </Pressable>
      </View>

      <Text className="mb-2 text-base font-semibold text-[#253047]">
        1. What are you posting about?
      </Text>
      <Choices
        options={TOPICS}
        selected={details.topic}
        onSelect={(value) => setDetail("topic", value)}
      />

      <View className="mt-5 mb-2 flex-row justify-between">
        <Text className="text-base font-semibold text-[#253047]">
          2. What’s the goal?
        </Text>
        <Text className="text-xs text-[#4A35D7]">1 Selected</Text>
      </View>
      <View className="flex-row flex-wrap justify-between gap-y-2">
        {GOALS.map((goal) => (
          <Pressable
            key={goal.title}
            accessibilityRole="button"
            accessibilityState={{ selected: details.goal === goal.title }}
            onPress={() => setDetail("goal", goal.title)}
            className={`min-h-28 w-[49%] rounded-xl border bg-white p-3 ${details.goal === goal.title ? "border-[#6554FF]" : "border-[#E5EAF3]"}`}
          >
            <Text
              className={`mb-3 text-sm ${details.goal === goal.title ? "text-[#6554FF]" : "text-[#75849D]"}`}
            >
              {details.goal === goal.title ? "Selected" : "Goal"}
            </Text>
            <Text className="text-sm font-semibold text-[#253047]">
              {goal.title}
            </Text>
            <Text className="mt-1 text-xs leading-4 text-[#75849D]">
              {goal.description}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text className="mt-5 mb-2 text-base font-semibold text-[#253047]">
        3. Where are you posting?
      </Text>
      <View className="flex-row gap-2">
        {PLATFORMS.map((platform) => (
          <Pressable
            key={platform.name}
            accessibilityRole="button"
            accessibilityState={{
              selected: details.platform === platform.name,
            }}
            onPress={() => setDetail("platform", platform.name)}
            className={`min-h-20 flex-1 items-center justify-center rounded-xl border bg-white px-1 py-3 ${details.platform === platform.name ? "border-[#6554FF]" : "border-[#E5EAF3]"}`}
          >
            <Text className="text-sm font-bold text-[#6554FF]">
              {platform.short}
            </Text>
            <Text className="mt-2 text-center text-[11px] text-[#253047]">
              {platform.name}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text className="mt-5 mb-2 text-base font-semibold text-[#253047]">
        4. What tone do you want?
      </Text>
      <Choices
        options={TONES}
        selected={details.tone}
        onSelect={(value) => setDetail("tone", value)}
      />

      <Text className="mt-5 mb-2 text-base font-semibold text-[#253047]">
        5. Language
      </Text>
      <View className="mb-6 flex-row rounded-xl bg-[#F1F5F9] p-1">
        {LANGUAGES.map((language) => (
          <Pressable
            key={language}
            accessibilityRole="button"
            accessibilityState={{ selected: details.language === language }}
            onPress={() => setDetail("language", language)}
            className={`flex-1 items-center rounded-lg py-2 ${details.language === language ? "bg-white" : ""}`}
          >
            <Text
              className={`text-sm ${details.language === language ? "font-semibold text-[#4A35D7]" : "text-[#75849D]"}`}
            >
              {language}
            </Text>
          </Pressable>
        ))}
      </View>

      <PrimaryButton
        title="Generate captions"
        disabled={busy || usedAllowance}
        onPress={() => setShowConsent(true)}
      />
      <Text className="mt-3 text-center text-sm text-[#75849D]">
        {allowance
          ? `${allowance.remaining} of 2 generations remaining today`
          : "Two generations per day, three captions each"}
      </Text>
      {usedAllowance && (
        <Pressable
          accessibilityRole="button"
          onPress={() => void refreshCaptions()}
          className="mt-2 p-2"
        >
          <Text className="text-center text-sm text-[#4A35D7]">
            Resets {new Date(allowance.resetAt).toLocaleString()} · Refresh
          </Text>
        </Pressable>
      )}
      <Modal
        visible={showConsent}
        transparent
        animationType="fade"
        onRequestClose={() => setShowConsent(false)}
      >
        <View className="flex-1 justify-center bg-black/30 px-5">
          <View className="rounded-2xl bg-white p-5">
            <Text className="text-xl font-bold text-[#182033]">
              Create captions with Gemini
            </Text>
            <Text className="my-4 text-sm leading-6 text-[#64748B]">
              Your photo and selections will be sent to Google Gemini. Google
              may use free-tier submissions to improve its products. Captionly
              does not store your photo.
            </Text>
            <PrimaryButton
              title="Agree and generate"
              onPress={() => {
                setShowConsent(false);
                void generateCaptions();
                router.push("/(tabs)/create/generating");
              }}
            />
            <Pressable
              accessibilityRole="button"
              onPress={() => setShowConsent(false)}
              className="mt-2 items-center p-3"
            >
              <Text className="text-sm text-[#75849D]">Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </CreateScreen>
  );
}
