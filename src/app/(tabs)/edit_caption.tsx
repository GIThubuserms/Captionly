import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, Text, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCreateCaption } from "@/context/createCaptionContext";
import { PrimaryButton } from "@/components/create/CreateScreen";
import type { Caption } from "@/types/caption";

export default function EditCaption() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { captions, loading, loadError, refreshCaptions } = useCreateCaption();
  const caption = captions.find((caption) => caption.id === id);
  if (caption) return <CaptionEditor key={caption.id} caption={caption} />;
  return (
    <SafeAreaView className="flex-1 bg-[#FAF8FC] p-5">
      <Pressable onPress={() => router.back()} className="py-3">
        <Text className="text-sm text-[#4A35D7]">Back</Text>
      </Pressable>
      <Pressable onPress={() => void refreshCaptions()}>
        <Text className="text-sm text-[#75849D]">
          {loading
            ? "Loading caption…"
            : loadError || "Caption not found. Tap to reload."}
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}

function CaptionEditor({ caption }: { caption: Caption }) {
  const { updateCaption, savingId } = useCreateCaption();
  const [text, setText] = useState(caption.text);
  const [error, setError] = useState("");

  async function save() {
    if (!caption) return;
    setError("");
    try {
      await updateCaption(caption.id, text);
      router.back();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not save changes.",
      );
    }
  }
  return (
    <SafeAreaView className="flex-1 bg-[#FAF8FC] p-5">
      <Pressable
        accessibilityRole="button"
        disabled={!!savingId}
        onPress={() => router.back()}
        className="py-3"
      >
        <Text className="text-sm text-[#4A35D7]">Back</Text>
      </Pressable>
      <Text className="my-5 text-2xl font-bold text-[#182033]">
        View / Edit caption
      </Text>
      <>
        <TextInput
          accessibilityLabel="Caption"
          multiline
          value={text}
          editable={!savingId}
          onChangeText={setText}
          className="mb-4 min-h-48 rounded-2xl border border-[#E5DFF4] bg-white p-4 text-base leading-6 text-[#253047]"
          textAlignVertical="top"
        />
        {error ? (
          <Text accessibilityRole="alert" className="mb-3 text-sm text-red-600">
            {error}
          </Text>
        ) : null}
        <PrimaryButton
          title={savingId ? "Saving…" : "Save changes"}
          disabled={!text.trim() || !!savingId}
          onPress={() => void save()}
        />
      </>
    </SafeAreaView>
  );
}
