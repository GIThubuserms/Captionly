import { Image, Text, View } from "react-native";

// Shared branding for headers and authentication screens.
export default function CaptionlyLogo({
  size = 34,
  showName = true,
}: {
  size?: number;
  showName?: boolean;
}) {
  return (
    <View
      className="flex-row items-center gap-[9px]"
      accessibilityLabel="Captionly"
    >
      <Image
        source={require("../../assets/images/captionly-logo.png")}
        style={{ width: size, height: size }}
      />
      {showName && (
        <Text className="text-xl font-bold tracking-[-0.6px] text-[#4A35D7]">
          Captionly
        </Text>
      )}
    </View>
  );
}
