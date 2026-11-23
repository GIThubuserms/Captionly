import {
  ACTIVE_COLOR,
  INACTIVE_COLOR,
  TAB_STYLES as styles,
} from "@/constants";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { Tabs } from "expo-router";
import { type ColorValue, Text, View } from "react-native";
import { CreateCaptionProvider } from "@/context/createCaptionContext";

type TabIconProps = {
  name: SymbolViewProps["name"];
  color: ColorValue;
  create?: boolean;
};

function TabIcon({ name, color, create = false }: TabIconProps) {
  if (create) {
    return (
      <View style={styles.createButton}>
        <SymbolView name={name} size={25} tintColor="#FFFFFF" />
      </View>
    );
  }

  return <SymbolView name={name} size={23} tintColor={color} />;
}

function TabLabel({ label, focused }: { label: string; focused: boolean }) {
  return (
    <View style={styles.labelContainer}>
      <Text style={[styles.label, focused && styles.activeLabel]}>{label}</Text>
      {focused && <View style={styles.activeDot} />}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <CreateCaptionProvider>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: ACTIVE_COLOR,
          tabBarInactiveTintColor: INACTIVE_COLOR,
          tabBarStyle: styles.tabBar,
          tabBarItemStyle: styles.tabItem,
        }}
      >
        <Tabs.Screen
          name="home"
          options={{
            title: "Home",
            tabBarIcon: ({ color }) => (
              <TabIcon
                name={{ ios: "house.fill", android: "home", web: "home" }}
                color={color}
              />
            ),
            tabBarLabel: ({ focused }) => (
              <TabLabel label="Home" focused={focused} />
            ),
          }}
        />

        <Tabs.Screen
          name="create"
          options={{
            title: "Create",
            tabBarIcon: () => (
              <TabIcon
                name={{ ios: "plus", android: "add", web: "add" }}
                color="#FFFFFF"
                create
              />
            ),
            tabBarLabel: ({ focused }) => (
              <TabLabel label="Create" focused={focused} />
            ),
          }}
        />

        <Tabs.Screen
          name="history"
          options={{
            title: "History",
            tabBarIcon: ({ color }) => (
              <TabIcon
                name={{
                  ios: "clock.arrow.circlepath",
                  android: "history",
                  web: "history",
                }}
                color={color}
              />
            ),
            tabBarLabel: ({ focused }) => (
              <TabLabel label="History" focused={focused} />
            ),
          }}
        />

        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ color }) => (
              <TabIcon
                name={{ ios: "person", android: "person", web: "person" }}
                color={color}
              />
            ),
            tabBarLabel: ({ focused }) => (
              <TabLabel label="Profile" focused={focused} />
            ),
          }}
        />
        <Tabs.Screen name="edit_caption" options={{ href: null }} />
      </Tabs>
    </CreateCaptionProvider>
  );
}
