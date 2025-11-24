import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Platform, StyleSheet } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import RecordingsScreen from "@/screens/RecordingsScreen";
import ScheduleScreen from "@/screens/ScheduleScreen";
import SettingsScreen from "@/screens/SettingsScreen";
import { useTheme } from "@/hooks/useTheme";
import { getCommonScreenOptions } from "@/navigation/screenOptions";
import HeaderTitle from "@/components/HeaderTitle";

export type MainTabParamList = {
  RecordingsTab: undefined;
  ScheduleTab: undefined;
  SettingsTab: undefined;
};

export type RecordingsStackParamList = {
  Recordings: undefined;
};

export type ScheduleStackParamList = {
  Schedule: undefined;
};

export type SettingsStackParamList = {
  Settings: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();
const RecordingsStack = createNativeStackNavigator<RecordingsStackParamList>();
const ScheduleStack = createNativeStackNavigator<ScheduleStackParamList>();
const SettingsStack = createNativeStackNavigator<SettingsStackParamList>();

function RecordingsStackNavigator() {
  const { theme, isDark } = useTheme();
  
  return (
    <RecordingsStack.Navigator screenOptions={{ ...getCommonScreenOptions({ theme, isDark }) }}>
      <RecordingsStack.Screen
        name="Recordings"
        component={RecordingsScreen}
        options={{
          headerTitle: () => <HeaderTitle />,
        }}
      />
    </RecordingsStack.Navigator>
  );
}

function ScheduleStackNavigator() {
  const { theme, isDark } = useTheme();
  
  return (
    <ScheduleStack.Navigator screenOptions={{ ...getCommonScreenOptions({ theme, isDark }) }}>
      <ScheduleStack.Screen
        name="Schedule"
        component={ScheduleScreen}
        options={{
          title: "Recording Schedule",
        }}
      />
    </ScheduleStack.Navigator>
  );
}

function SettingsStackNavigator() {
  const { theme, isDark } = useTheme();
  
  return (
    <SettingsStack.Navigator screenOptions={{ ...getCommonScreenOptions({ theme, isDark }) }}>
      <SettingsStack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: "Settings",
        }}
      />
    </SettingsStack.Navigator>
  );
}

export default function MainTabNavigator() {
  const { theme, isDark } = useTheme();

  return (
    <Tab.Navigator
      initialRouteName="RecordingsTab"
      screenOptions={{
        tabBarActiveTintColor: theme.tabIconSelected,
        tabBarInactiveTintColor: theme.tabIconDefault,
        tabBarStyle: {
          position: "absolute",
          backgroundColor: Platform.select({
            ios: "transparent",
            android: theme.backgroundRoot,
          }),
          borderTopWidth: 0,
          elevation: 0,
        },
        tabBarBackground: () =>
          Platform.OS === "ios" ? (
            <BlurView
              intensity={100}
              tint={isDark ? "dark" : "light"}
              style={StyleSheet.absoluteFill}
            />
          ) : null,
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="RecordingsTab"
        component={RecordingsStackNavigator}
        options={{
          title: "Recordings",
          tabBarIcon: ({ color, size }) => (
            <Feather name="mic" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ScheduleTab"
        component={ScheduleStackNavigator}
        options={{
          title: "Schedule",
          tabBarIcon: ({ color, size }) => (
            <Feather name="clock" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsStackNavigator}
        options={{
          title: "Settings",
          tabBarIcon: ({ color, size }) => (
            <Feather name="settings" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
