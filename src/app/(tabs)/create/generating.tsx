import { Redirect, router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { ActivityIndicator, Image, Pressable, Text, View } from "react-native";
import CreateScreen, { PrimaryButton } from "@/components/create/CreateScreen";
import { useCreateCaption } from "@/context/createCaptionContext";

export default function GeneratingScreen() {
  const { photo, status, error, generateCaptions, cancelGeneration } =
    useCreateCaption();
  useFocusEffect(
    useCallback(() => {
      if (status === "ready") router.replace("/(tabs)/create/results");
    }, [status]),
  );

  if (!photo) return <Redirect href="/(tabs)/create" />;
  function goBack() {
    cancelGeneration();
    router.back();
  }
  return (
    <CreateScreen step={3} onBack={goBack}>
      <View className="items-center py-8">
        <Image
          source={{ uri: photo.uri }}
          className="h-36 w-36 rounded-2xl border-4 border-white"
        />
        <Text className="mt-6 text-center text-2xl font-bold text-[#182033]">
          {status === "error"
            ? "Couldn’t finish your captions"
            : "Creating your captions"}
        </Text>
        <Text className="mt-2 text-center text-sm leading-6 text-[#75849D]">
          Three different approaches, written for your photo and your voice.
        </Text>
      </View>
      {status === "error" ? (
        <View className="rounded-2xl border border-[#EEEAF4] bg-white p-5">
          <Text
            accessibilityRole="alert"
            className="mb-4 text-sm leading-6 text-red-600"
          >
            {error}
          </Text>
          <PrimaryButton
            title="Check / Retry"
            onPress={() => void generateCaptions()}
          />
        </View>
      ) : (
        <View className="flex-row items-center gap-3 rounded-2xl border border-[#DDD5FF] bg-[#F0F1FF] p-5">
          <ActivityIndicator color="#6554FF" />
          <Text className="flex-1 text-base font-medium text-[#6554FF]">
            {status === "preparing"
              ? "Preparing your photo…"
              : "Writing and saving your captions…"}
          </Text>
        </View>
      )}
      <Text className="mt-5 text-center text-xs leading-5 text-[#75849D]">
        Leaving this screen may not stop a request already running. A successful
        generation counts toward your daily limit.
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={goBack}
        className="mt-4 items-center p-3"
      >
        <Text className="text-sm text-[#75849D] underline">
          Back to details
        </Text>
      </Pressable>
    </CreateScreen>
  );
}
