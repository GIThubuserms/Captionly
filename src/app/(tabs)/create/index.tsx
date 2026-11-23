import {
  BYTES_PER_MB,
  MAX_PHOTO_SIZE_MB,
  MAX_PHOTO_SIZE_BYTES,
} from "@/constants";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Alert, Image, Pressable, Text, View } from "react-native";
import CreateScreen, {
  CreateIcon,
  PrimaryButton,
} from "@/components/create/CreateScreen";
import { useCreateCaption } from "@/context/createCaptionContext";

export default function PhotoScreen() {
  const { photo, setPhoto } = useCreateCaption();

  async function choosePhoto() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 1,
      });
      if (result.canceled) return;
      const selected = result.assets[0];
      if (selected.fileSize && selected.fileSize > MAX_PHOTO_SIZE_BYTES) {
        Alert.alert(
          "Photo too large",
          `Choose a photo smaller than ${MAX_PHOTO_SIZE_MB} MB.`,
        );
        return;
      }
      setPhoto(selected);
    } catch {
      Alert.alert("Could not open photos", "Please try again.");
    }
  }

  return (
    <CreateScreen step={1} onBack={() => router.navigate("/(tabs)/home")}>

      <Text className="text-2xl font-bold text-[#182033]">Add your photo</Text>

      <Text className="mt-1 mb-5 text-sm leading-5 text-[#75849D]">
        Give us a little context. We’ll handle the writing.
      </Text>

      <View className="rounded-2xl border border-[#EFEBF7] bg-white p-3">
        <View className="h-64 overflow-hidden rounded-xl bg-[#F1F5F9]">
          {photo ? (
            <>
              <Image
                source={{ uri: photo.uri }}
                className="h-full w-full"
                resizeMode="cover"
              />
              <View className="absolute left-3 top-3 rounded-full bg-[#253047]/80 px-3 py-1">
                <Text className="text-xs font-semibold text-white">
                  Photo selected
                </Text>
              </View>
              <View className="absolute right-3 top-3 rounded bg-[#253047]/80 px-2 py-1">
                <Text className="text-xs text-white">
                  {photo.width} × {photo.height}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={choosePhoto}
                className="absolute bottom-3 right-3 rounded-lg bg-white px-3 py-2"
              >
                <Text className="text-sm font-semibold text-[#253047]">
                  Change photo
                </Text>
              </Pressable>
            </>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={choosePhoto}
              className="flex-1 items-center justify-center gap-3"
            >
              <CreateIcon
                name={{
                  ios: "photo.badge.plus",
                  android: "add_photo_alternate",
                  web: "add_photo_alternate",
                }}
                size={38}
              />
              <Text className="text-base font-semibold text-[#253047]">
                Choose a photo
              </Text>
            </Pressable>
          )}
        </View>

        {photo && (
          <View className="mt-3 flex-row items-center gap-3 rounded-xl bg-[#F8FAFC] p-3">

            <CreateIcon
              name={{ ios: "photo", android: "image", web: "image" }}
            />

            <View className="flex-1">
              <Text
                className="text-sm font-semibold text-[#253047]"
                numberOfLines={1}
              >
                {photo.fileName ?? "Selected photo"}
              </Text>
              <Text className="mt-1 text-xs text-[#75849D]">
                {photo.fileSize
                  ? `${(photo.fileSize / BYTES_PER_MB).toFixed(1)} MB • `
                  : ""}
                {photo.width} × {photo.height}
              </Text>
            </View>
            
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Remove photo"
              onPress={() => setPhoto(null)}
              hitSlop={10}
            >
              <CreateIcon
                name={{ ios: "trash", android: "delete", web: "delete" }}
                color="#94A3B8"
                size={18}
              />
            </Pressable>
          </View>
        )}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={choosePhoto}
        className="mt-4 flex-row items-center gap-3 rounded-xl border border-dashed border-[#DDD5FF] p-4"
      >
        <CreateIcon
          name={{
            ios: "photo.badge.plus",
            android: "add_photo_alternate",
            web: "add_photo_alternate",
          }}
        />
        <View className="flex-1">
          <Text className="text-sm font-semibold text-[#253047]">
            {photo ? "Choose another file" : "Choose your file"}
          </Text>
          <Text className="mt-1 text-xs text-[#75849D]">
            Photos up to {MAX_PHOTO_SIZE_MB} MB
          </Text>
        </View>
        <Text className="rounded-lg bg-[#F0F1FF] px-3 py-1.5 text-sm font-semibold text-[#6554FF]">
          Browse
        </Text>
      </Pressable>


      <View className="mt-4 mb-6 flex-row gap-2 rounded-xl border border-[#FEF0C7] bg-[#FFFBEB] p-4">

        <CreateIcon
          name={{ ios: "lightbulb", android: "lightbulb", web: "lightbulb" }}
          color="#F28A13"
          size={18}
        />
        <Text className="flex-1 text-sm leading-5 text-[#9A714C]">
          <Text className="font-semibold">Pro tip:</Text> High quality photos
          with clear subjects generate more authentic hooks and engaging
          captions.
        </Text>
      </View>

      <PrimaryButton
        title="Continue to Details →"
        disabled={!photo}
        onPress={() => router.push("/(tabs)/create/details")}
      />

    </CreateScreen>
  );
}
