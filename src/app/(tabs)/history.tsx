import { useCreateCaption } from "@/context/createCaptionContext";
import { HISTORY_FILTERS, PURPLE } from "@/constants";
import CaptionlyLogo from "@/components/CaptionlyLogo";
import { router } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function Icon({
  name,
  color = PURPLE,
  size = 18,
}: {
  name: SymbolViewProps["name"];
  color?: string;
  size?: number;
}) {
  return <SymbolView name={name} tintColor={color} size={size} />;
}

function History() {
  const {
    captions,
    loading,
    loadError,
    refreshCaptions,
    toggleFavorite: saveFavorite,
    savingId,
  } = useCreateCaption();
  const [favoriteError, setFavoriteError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const visibleCaptions = captions.filter((caption) => {
    const matchesFilter =
      filter === "All" ||
      (filter === "Favorites" ? caption.favorite : caption.platform === filter);

    const matchesSearch = (caption.title + " " + caption.text)
      .toLowerCase()
      .includes(query.trim().toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const selectedCaption = captions.find((caption) => caption.id === menuId);

  async function copyCaption(id: string, text: string) {
    try {
      const success = await Clipboard.setStringAsync(text);
      setCopyError(!success);
      if (success) setCopiedId(id);
    } catch {
      setCopyError(true);
    }
  }

  async function toggleFavorite(id: string) {
    setFavoriteError("");
    try {
      await saveFavorite(id);
    } catch (error) {
      setFavoriteError(
        error instanceof Error ? error.message : "Could not update favorite.",
      );
    }
  }

  function closeMenu() {
    setShowFilters(false);
    setMenuId(null);
  }

  return (
    <SafeAreaView
      className="flex-1 bg-[#FAF8FC]"
      edges={["top", "left", "right"]}
    >
      <View className="flex-row items-center justify-between border-b border-[#F0EDF4] px-4 py-3">
        <CaptionlyLogo size={24} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open profile"
          hitSlop={10}
          onPress={() => router.push("/(tabs)/profile")}
        >
          <Icon
            name={{
              ios: "person.crop.circle",
              android: "account_circle",
              web: "account_circle",
            }}
            color="#253047"
            size={21}
          />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerClassName="px-4 pt-4 pb-6"
      >
        <View className="mb-4 flex-row items-center justify-between">
          <View>
            <Text className="text-2xl font-bold tracking-tight text-[#182033]">
              Your captions
            </Text>
            <Text className="mt-1 text-xs text-[#75849D]">
              {captions.length} generated captions saved
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Filter captions"
            onPress={() => setShowFilters(true)}
            className="h-10 w-10 items-center justify-center rounded-xl border border-[#EEEAF4] bg-white"
          >
            <Icon
              name={{
                ios: "slider.horizontal.3",
                android: "tune",
                web: "tune",
              }}
              color="#253047"
            />
          </Pressable>
        </View>
        <View className="mb-4 h-11 flex-row items-center gap-2 rounded-xl border border-[#EEEAF4] bg-white px-3">
          <Icon
            name={{ ios: "magnifyingglass", android: "search", web: "search" }}
            color="#75849D"
            size={17}
          />
          <TextInput
            accessibilityLabel="Search captions"
            placeholder="Search captions..."
            placeholderTextColor="#94A3B8"
            value={query}
            onChangeText={setQuery}
            className="flex-1 text-sm text-[#253047]"
          />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-2 pb-5"
        >
          {HISTORY_FILTERS.map((label) => (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityState={{ selected: filter === label }}
              onPress={() => setFilter(label)}
              className={`flex-row items-center gap-1 rounded-full px-3 py-2 ${filter === label ? "bg-[#4A35D7]" : "bg-[#F3F0F7]"}`}
            >
              {label === "Favorites" && (
                <Icon
                  name={{
                    ios: "heart.fill",
                    android: "favorite",
                    web: "favorite",
                  }}
                  size={12}
                  color={filter === label ? "white" : "#C51A2D"}
                />
              )}
              <Text
                className={`text-xs ${filter === label ? "font-semibold text-white" : "text-[#253047]"}`}
              >
                {label}
              </Text>
              {label === "All" && (
                <View
                  className={`h-1 w-1 rounded-full ${filter === label ? "bg-white" : "bg-[#75849D]"}`}
                />
              )}
            </Pressable>
          ))}
        </ScrollView>
        {copyError && (
          <Text accessibilityRole="alert" className="mb-3 text-sm text-red-600">
            Could not copy. Please try again.
          </Text>
        )}
        {loading && (
          <Text className="mb-3 text-sm text-[#75849D]">Loading captions…</Text>
        )}
        {loadError ? (
          <Pressable onPress={() => void refreshCaptions()}>
            <Text className="mb-3 text-sm text-red-600">
              {loadError} Tap to retry.
            </Text>
          </Pressable>
        ) : null}
        {favoriteError ? (
          <Text accessibilityRole="alert" className="mb-3 text-sm text-red-600">
            {favoriteError}
          </Text>
        ) : null}
        {visibleCaptions.map((caption) => (
          <View
            key={caption.id}
            className="mb-3 rounded-2xl border border-[#EEEAF4] bg-white p-3.5 shadow-sm shadow-[#302366]/5"
          >
            <View className="mb-3 flex-row items-start gap-2.5">
              <View className="h-10 w-10 items-center justify-center rounded-lg bg-[#E9E3FF]">
                <Icon
                  name={{
                    ios: caption.platform === "LinkedIn" ? "terminal" : "photo",
                    android:
                      caption.platform === "LinkedIn" ? "terminal" : "image",
                    web: caption.platform === "LinkedIn" ? "terminal" : "image",
                  }}
                  size={22}
                />
              </View>
              <View className="flex-1">
                <View className="flex-row items-center gap-1">
                  <View
                    className={`h-1.5 w-1.5 rounded-full ${caption.platform === "Instagram" ? "bg-[#C746AE]" : "bg-[#4A35D7]"}`}
                  />
                  <Text className="text-[11px] text-[#75849D]">
                    {caption.platform} ·{" "}
                    {new Date(caption.created_at).toLocaleDateString(
                      undefined,
                      { month: "short", day: "numeric" },
                    )}
                  </Text>
                </View>
                <Text className="mt-1 text-base font-semibold leading-5 text-[#182033]">
                  {caption.title}
                </Text>
              </View>
              <View className="max-w-[100px] rounded bg-[#F1EEF4] px-2 py-1">
                <Text className="text-[10px] text-[#253047]">
                  {caption.tone}
                </Text>
              </View>
            </View>
            <View className="mb-3 rounded-xl border border-[#F3EFF8] bg-[#FAF8FC] p-3">
              <Text className="text-sm italic leading-5 text-[#64748B]">
                “{caption.text}”
              </Text>
            </View>
            <View className="flex-row items-center gap-4 border-t border-[#F6F4F8] pt-2">
              <Pressable
                accessibilityRole="button"
                onPress={() => copyCaption(caption.id, caption.text)}
                className="flex-row items-center gap-1.5 rounded-lg bg-[#F5F1FA] px-3 py-2"
              >
                <Icon
                  name={{
                    ios: "square.on.square",
                    android: "content_copy",
                    web: "content_copy",
                  }}
                  size={13}
                />
                <Text className="text-xs font-medium text-[#4A35D7]">
                  {copiedId === caption.id ? "Copied!" : "Copy"}
                </Text>
              </Pressable>
              <View className="flex-1" />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  caption.favorite ? "Remove favorite" : "Favorite caption"
                }
                accessibilityState={{ selected: caption.favorite }}
                hitSlop={10}
                disabled={!!savingId}
                onPress={() => void toggleFavorite(caption.id)}
              >
                <Icon
                  name={{
                    ios: caption.favorite ? "heart.fill" : "heart",
                    android: caption.favorite ? "favorite" : "favorite_border",
                    web: caption.favorite ? "favorite" : "favorite_border",
                  }}
                  color={caption.favorite ? "#C51A2D" : "#75849D"}
                />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`More options for ${caption.title}`}
                hitSlop={10}
                onPress={() => setMenuId(caption.id)}
              >
                <Icon
                  name={{
                    ios: "ellipsis",
                    android: "more_horiz",
                    web: "more_horiz",
                  }}
                  color="#75849D"
                />
              </Pressable>
            </View>
          </View>
        ))}
        {!loading && !loadError && visibleCaptions.length === 0 && (
          <View className="rounded-2xl border border-[#EEEAF4] bg-white p-6">
            <Text className="text-center text-base font-semibold text-[#253047]">
              No captions found
            </Text>
            <Text className="mt-2 text-center text-sm text-[#75849D]">
              Try another search or filter.
            </Text>
          </View>
        )}
        <View className="mt-1 flex-row items-center gap-3 rounded-2xl border border-[#E8E0FF] bg-[#F5F1FF] p-4">
          <View className="h-10 w-10 items-center justify-center rounded-xl bg-white">
            <Icon
              name={{
                ios: "arrow.triangle.2.circlepath",
                android: "sync",
                web: "sync",
              }}
              size={21}
            />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-medium text-[#253047]">
              Seamless Sync
            </Text>
            <Text className="mt-1 text-xs leading-4 text-[#75849D]">
              Your saved captions are connected to your account.
            </Text>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={showFilters || menuId !== null}
        transparent
        animationType="fade"
        onRequestClose={closeMenu}
      >
        <View className="flex-1 justify-center bg-black/30 px-6">
          <View className="rounded-2xl bg-white p-5" accessibilityViewIsModal>
            <Text className="mb-4 text-lg font-bold text-[#182033]">
              {showFilters ? "Filter captions" : selectedCaption?.title}
            </Text>
            {showFilters
              ? HISTORY_FILTERS.map((label) => (
                  <Pressable
                    key={label}
                    accessibilityRole="button"
                    onPress={() => {
                      setFilter(label);
                      closeMenu();
                    }}
                    className="mb-2 rounded-xl bg-[#F5F1FA] p-3"
                  >
                    <Text className="text-sm text-[#4A35D7]">{label}</Text>
                  </Pressable>
                ))
              : selectedCaption && (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      closeMenu();
                      router.push({
                        pathname: "/(tabs)/edit_caption",
                        params: {
                          id: selectedCaption.id,
                        },
                      });
                    }}
                    className="rounded-xl bg-[#F5F1FA] p-3"
                  >
                    <Text className="text-sm font-semibold text-[#4A35D7]">
                      View / Edit caption
                    </Text>
                  </Pressable>
                )}
            <Pressable
              accessibilityRole="button"
              onPress={closeMenu}
              className="mt-3 items-center p-2"
            >
              <Text className="text-sm text-[#75849D]">Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default History;
