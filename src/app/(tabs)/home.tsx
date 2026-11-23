import { useCreateCaption } from "@/context/createCaptionContext";
import { PURPLE, WRITING_STYLE } from "@/constants";
import CaptionlyLogo from "@/components/CaptionlyLogo";
import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { useState } from "react";
import { Alert, Modal, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function Icon({
  name,
  size = 18,
  color = PURPLE,
}: {
  name: SymbolViewProps["name"];
  size?: number;
  color?: string;
}) {
  return <SymbolView name={name} size={size} tintColor={color} />;
}

function QuickAction({
  title,
  description,
  name,
  recommended = false,
  orange = false,
  onPress,
}: {
  title: string;
  description: string;
  name: SymbolViewProps["name"];
  recommended?: boolean;
  orange?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !onPress }}
      disabled={!onPress}
      onPress={onPress}
      className={`min-h-[70px] flex-row items-center gap-3 rounded-[13px] bg-white p-[13px] ${recommended ? "border-[1.5px] border-[#D5CFFF]" : "border border-[#EFEBF7]"}`}
    >
      <View
        className={`h-10 w-10 items-center justify-center rounded-[9px] ${orange ? "bg-[#FFFAEE]" : recommended ? "bg-[#F0F1FF]" : "bg-[#F3F5FA]"}`}
      >
        <Icon
          name={name}
          size={21}
          color={orange ? "#F28A13" : recommended ? "#6554FF" : "#64748B"}
        />
      </View>

      <View className="flex-1">
        <View className="mb-[3px] flex-row flex-wrap items-center gap-1.5">
          <Text className="text-base font-semibold text-[#253047]">
            {title}
          </Text>
          {recommended && (
            <View className="rounded-xl bg-[#4A35D7] px-[7px] py-[3px]">
              <Text className="text-xs font-bold text-white">RECOMMENDED</Text>
            </View>
          )}
        </View>
        <Text className="text-sm leading-5 text-[#7C8DA9]">{description}</Text>
      </View>

      <Icon
        name={{
          ios: "chevron.right",
          android: "chevron_right",
          web: "chevron_right",
        }}
        size={18}
        color="#9BAAC0"
      />
    </Pressable>
  );
}

export default function Home() {
  const { captions } = useCreateCaption();
  const recentCaption = captions[0];
  const [copied, setCopied] = useState(false);
  const [showFuturePopup, setShowFuturePopup] = useState(false);

  async function copyCaption() {
    try {
      if (!recentCaption) return;
      const success = await Clipboard.setStringAsync(recentCaption.text);
      if (success) setCopied(true);
      else Alert.alert("Could not copy", "Please try again.");
    } catch {
      Alert.alert("Could not copy", "Please try again.");
    }
  }

  return (
    <SafeAreaView
      className="flex-1 bg-[#FAF8FC]"
      edges={["top", "left", "right"]}
    >
      <ScrollView
        contentContainerClassName="px-4 pt-3 pb-7"
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-5 flex-row items-center justify-between">
          <CaptionlyLogo />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            onPress={() => router.push("/(tabs)/profile")}
            className="h-[38px] w-[38px] items-center justify-center rounded-full border-[1.5px] border-[#DDD5FF]"
          >
            <Icon
              name={{
                ios: "person.crop.circle",
                android: "account_circle",
                web: "account_circle",
              }}
              size={28}
            />
          </Pressable>
        </View>

        <View className="mb-5">
          <Text className="text-sm font-semibold tracking-[0.6px] text-[#75849D]">
            GOOD MORNING 👋
          </Text>
          <Text className="mt-1 max-w-[310px] text-[28px] font-bold leading-[33px] tracking-[-0.7px] text-[#182033]">
            Create something worth posting.
          </Text>
        </View>
        <View className="rounded-[15px] border border-[#EFEBF7] bg-white p-5 shadow-sm shadow-[#302366]/5">
          <View className="flex-row items-center self-start gap-[5px] rounded-full bg-[#F0F1FF] px-2.5 py-1">
            <Icon
              name={{
                ios: "sparkles",
                android: "auto_awesome",
                web: "auto_awesome",
              }}
              size={13}
              color="#6554FF"
            />
            <Text className="text-sm font-semibold text-[#6554FF]">
              AI Powered
            </Text>
          </View>
          <Text className="mt-4 mb-1.5 text-[22px] font-bold text-[#182033]">
            Create a caption
          </Text>
          <Text className="text-base leading-6 text-[#7C8DA9]">
            Upload a photo and let AI turn it into a caption that sounds
            genuinely like you.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/(tabs)/create")}
            className="mt-4 h-12 flex-row items-center justify-center gap-[9px] rounded-xl bg-[#4A35D7] shadow-md shadow-[#4A35D7]/20"
          >
            <Text className="text-base font-bold text-white">
              Create caption
            </Text>
            <Icon
              name={{
                ios: "arrow.right",
                android: "arrow_forward",
                web: "arrow_forward",
              }}
              size={18}
              color="white"
            />
          </Pressable>
        </View>
        <Text className="text-sm font-semibold tracking-[0.6px] text-[#75849D] mt-[22px] mb-2.5">
          QUICK ACTIONS
        </Text>

        <View className="gap-2">
          <QuickAction
            title="From photo"
            description="Create a caption from an image"
            recommended
            name={{
              ios: "camera",
              android: "photo_camera",
              web: "photo_camera",
            }}
            onPress={() => router.push("/(tabs)/create")}
          />

          <QuickAction
            title="From idea"
            onPress={() => setShowFuturePopup(true)}
            description="Describe your post and generate"
            orange
            name={{
              ios: "wand.and.stars",
              android: "auto_fix_high",
              web: "auto_fix_high",
            }}
          />

          <QuickAction
            title="Remix"
            onPress={() => setShowFuturePopup(true)}
            description="Rewrite an existing caption"
            name={{
              ios: "arrow.triangle.2.circlepath",
              android: "sync",
              web: "sync",
            }}
          />
        </View>

        <View className="rounded-[15px] border border-[#EFEBF7] bg-white mt-5 flex-row items-center gap-2.5 p-4">
          <View className="flex-1">
            <View className="mb-2.5 flex-row items-center gap-1.5">
              <Icon
                name={{
                  ios: "slider.horizontal.3",
                  android: "tune",
                  web: "tune",
                }}
                size={14}
                color="#6554FF"
              />
              <Text className="text-base font-semibold text-[#253047]">
                Your writing style
              </Text>
            </View>
            <View className="flex-row flex-wrap gap-[5px]">
              {WRITING_STYLE.map((label) => (
                <View
                  key={label}
                  className="rounded-[5px] bg-[#F1F5F9] px-[7px] py-[3px]"
                >
                  <Text className="text-[13px] text-[#52627A]">{label}</Text>
                </View>
              ))}
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            hitSlop={10}
            onPress={() => router.push("/(tabs)/profile")}
          >
            <Text className="text-sm font-semibold text-[#5944EB]">
              Customize
            </Text>
          </Pressable>
        </View>
        <View className="mt-[22px] mb-2.5 flex-row items-center justify-between">
          <Text className="text-sm font-semibold tracking-[0.6px] text-[#75849D]">
            RECENT CAPTIONS
          </Text>
          <Pressable
            accessibilityRole="button"
            hitSlop={10}
            onPress={() => router.push("/(tabs)/history")}
          >
            <Text className="text-sm font-semibold text-[#5944EB]">
              View all
            </Text>
          </Pressable>
        </View>
        {recentCaption ? (
          <View className="rounded-[15px] border border-[#EFEBF7] bg-white p-3.5 shadow-sm shadow-[#302366]/5">
            <View className="flex-row items-center gap-2.5">
              <View className="h-[38px] w-[38px] items-center justify-center rounded-[7px] bg-[#F3F5FA]">
                <Icon
                  name={{
                    ios: "dumbbell",
                    android: "fitness_center",
                    web: "fitness_center",
                  }}
                  size={22}
                  color="#94A3B8"
                />
              </View>
              <View className="flex-1">
                <View className="flex-row items-center gap-[5px]">
                  <View className="h-1.5 w-1.5 rounded-full bg-[#EE4B9B]" />
                  <Text className="text-[13px] text-[#7C8DA9]">
                    {recentCaption.platform} •{" "}
                    {new Date(recentCaption.created_at).toLocaleDateString()}
                  </Text>
                </View>
                <Text className="mt-[3px] text-base font-semibold text-[#253047]">
                  {recentCaption.title}
                </Text>
              </View>
              <Text className="font-mono text-[11px] text-[#94A3B8]">
                {recentCaption.text.length} chars
              </Text>
            </View>
            <View className="my-3 border-l-2 border-[#D5CFFF] pl-[9px]">
              <Text className="text-sm italic leading-[22px] text-[#64748B]">
                “{recentCaption.text}”
              </Text>
            </View>
            <View className="flex-row justify-end gap-6 border-t border-[#F6F7FA] pt-2">
              <Pressable
                accessibilityRole="button"
                onPress={copyCaption}
                className="min-h-7 flex-row items-center gap-1"
              >
                <Icon
                  name={{
                    ios: "square.on.square",
                    android: "content_copy",
                    web: "content_copy",
                  }}
                  size={13}
                  color="#52627A"
                />
                <Text className="text-sm text-[#52627A]">
                  {copied ? "Copied!" : "Copy"}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  router.push({
                    pathname: "/(tabs)/edit_caption",
                    params: {
                      id: recentCaption.id,
                      caption: recentCaption.text,
                    },
                  })
                }
                className="min-h-7 flex-row items-center gap-1"
              >
                <Icon
                  name={{
                    ios: "eye",
                    android: "visibility",
                    web: "visibility",
                  }}
                  size={14}
                />
                <Text className="text-sm font-semibold text-[#5944EB]">
                  View / Edit
                </Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <Text className="text-sm text-[#75849D]">
            Your generated captions will appear here.
          </Text>
        )}
      </ScrollView>

      <Modal
        visible={showFuturePopup}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFuturePopup(false)}
      >
        <View className="flex-1 items-center justify-center bg-black/30 px-6">
          <View
            accessibilityViewIsModal
            className="w-full max-w-sm rounded-2xl bg-white p-6"
          >
            <Text
              accessibilityRole="header"
              className="text-xl font-bold text-[#182033]"
            >
              Future technologies
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setShowFuturePopup(false)}
              className="mt-5 h-12 items-center justify-center rounded-xl bg-[#4A35D7]"
            >
              <Text className="text-base font-semibold text-white">OK</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
