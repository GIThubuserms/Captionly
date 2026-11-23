import { Redirect, router } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { useState } from "react";
import { Modal, Pressable, Text, TextInput, View } from "react-native";
import CreateScreen, {
  CreateIcon,
  PrimaryButton,
} from "@/components/create/CreateScreen";
import { useCreateCaption } from "@/context/createCaptionContext";

export default function ResultsScreen() {
  const {
    photo,
    results,
    generateCaptions,
    updateCaption,
    toggleFavorite,
    savingId,
    allowance,
  } = useCreateCaption();
  const [copied, setCopied] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [error, setError] = useState("");
  const usedAllowance = allowance?.remaining === 0;

  async function copyCaption(id: string, text: string) {
    try {
      if (!(await Clipboard.setStringAsync(text))) throw new Error();
      setCopied(id);
      setError("");
    } catch {
      setError("Could not copy. Please try again.");
    }
  }
  async function saveEdit() {
    if (!editing) return;
    setError("");
    try {
      await updateCaption(editing, editText);
      setCopied(null);
      setEditing(null);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not save changes.",
      );
    }
  }
  async function favorite(id: string) {
    setError("");
    try {
      await toggleFavorite(id);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not update favorite.",
      );
    }
  }
  if (!results.length) return <Redirect href="/(tabs)/create" />;
  return (
    <CreateScreen
      title="Your captions"
      onBack={() => router.replace("/(tabs)/create/details")}
      headerAction={
        <Pressable
          accessibilityRole="button"
          disabled={usedAllowance || !photo}
          onPress={() => {
            void generateCaptions();
            router.replace("/(tabs)/create/generating");
          }}
          className="rounded-lg bg-[#F0F1FF] px-2 py-2"
        >
          <Text
            className={
              usedAllowance
                ? "text-xs text-[#94A3B8]"
                : "text-xs font-semibold text-[#4A35D7]"
            }
          >
            Regenerate
          </Text>
        </Pressable>
      }
    >
      <Text className="mb-3 text-sm text-[#75849D]">
        Pick the one that sounds most like you. All three are saved.
      </Text>
      {allowance && (
        <Text className="mb-4 text-xs text-[#75849D]">
          {allowance.remaining} of 2 generations remaining · Resets{" "}
          {new Date(allowance.resetAt).toLocaleString()}
        </Text>
      )}
      {error && !editing ? (
        <Text accessibilityRole="alert" className="mb-3 text-sm text-red-600">
          {error}
        </Text>
      ) : null}
      {results.map((caption, index) => (
        <View
          key={caption.id}
          className="mb-3 rounded-2xl border border-[#EFEBF7] bg-white p-4"
        >
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="rounded-full bg-[#F0F1FF] px-3 py-1 text-xs font-semibold text-[#4A35D7]">
              0{index + 1} —{" "}
              {caption.approach === "short_bold"
                ? "Short & bold"
                : caption.approach === "engagement"
                  ? "Engagement"
                  : "Storytelling"}
            </Text>
            <Text className="font-mono text-[11px] text-[#75849D]">
              {[...caption.text].length} chars
            </Text>
          </View>
          <Text className="text-base leading-6 text-[#253047]">
            “{caption.text}”
          </Text>
          <View className="mt-4 flex-row items-center gap-3 border-t border-[#F6F7FA] pt-3">
            <Pressable
              accessibilityRole="button"
              onPress={() => copyCaption(caption.id, caption.text)}
              className="rounded-lg bg-[#F8FAFC] px-3 py-2"
            >
              <Text className="text-sm text-[#52627A]">
                {copied === caption.id ? "Copied!" : "Copy"}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setEditing(caption.id);
                setEditText(caption.text);
                setError("");
              }}
              className="rounded-lg bg-[#F8FAFC] px-3 py-2"
            >
              <Text className="text-sm text-[#52627A]">Edit</Text>
            </Pressable>
            <View className="flex-1" />
            <Pressable
              accessibilityRole="button"
              disabled={!!savingId}
              accessibilityLabel={
                caption.favorite ? "Remove favorite" : "Favorite caption"
              }
              accessibilityState={{ selected: caption.favorite }}
              hitSlop={10}
              onPress={() => void favorite(caption.id)}
            >
              <CreateIcon
                name={{
                  ios: caption.favorite ? "heart.fill" : "heart",
                  android: caption.favorite ? "favorite" : "favorite_border",
                  web: caption.favorite ? "favorite" : "favorite_border",
                }}
                color={caption.favorite ? "#4A35D7" : "#94A3B8"}
              />
            </Pressable>
          </View>
        </View>
      ))}
      <Pressable
        accessibilityRole="button"
        onPress={() => router.navigate("/(tabs)/profile")}
        className="rounded-xl border border-[#DDD5FF] bg-[#F0F1FF] p-4"
      >
        <Text className="text-center text-sm font-semibold text-[#4A35D7]">
          Your writing preferences
        </Text>
      </Pressable>
      <Modal
        visible={editing !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!savingId) setEditing(null);
        }}
      >
        <View className="flex-1 justify-center bg-black/30 px-5">
          <View className="rounded-2xl bg-white p-5" accessibilityViewIsModal>
            <Text className="mb-3 text-xl font-bold text-[#182033]">
              Edit caption
            </Text>
            <TextInput
              accessibilityLabel="Caption text"
              multiline
              value={editText}
              onChangeText={setEditText}
              editable={!savingId}
              className="mb-4 min-h-36 rounded-xl border border-[#DDD5FF] p-3 text-base text-[#253047]"
              textAlignVertical="top"
            />
            {error ? (
              <Text
                accessibilityRole="alert"
                className="mb-3 text-sm text-red-600"
              >
                {error}
              </Text>
            ) : null}
            <PrimaryButton
              title={savingId ? "Saving…" : "Save changes"}
              disabled={!editText.trim() || !!savingId}
              onPress={() => void saveEdit()}
            />
            <Pressable
              accessibilityRole="button"
              disabled={!!savingId}
              onPress={() => setEditing(null)}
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
