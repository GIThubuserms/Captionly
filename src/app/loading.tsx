import { ActivityIndicator, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function LoadingScreen() {
  return (
    <SafeAreaView className="flex-1 bg-[#F7F4FC]">
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#4A35D7" />
      </View>
    </SafeAreaView>
  );
}

export default LoadingScreen;
