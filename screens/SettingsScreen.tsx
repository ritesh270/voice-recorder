import React, { useState, useEffect } from "react";
import { View, StyleSheet, Pressable, Switch } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";

const SETTINGS_STORAGE_KEY = "@voice_recorder_settings";

interface Settings {
  displayName: string;
  audioQuality: string;
  fileFormat: string;
  scheduleReminders: boolean;
  recordingNotifications: boolean;
}

const DEFAULT_SETTINGS: Settings = {
  displayName: "User",
  audioQuality: "High",
  fileFormat: "M4A",
  scheduleReminders: true,
  recordingNotifications: true,
};

export default function SettingsScreen() {
  const { theme } = useTheme();
  const [displayName, setDisplayName] = useState(DEFAULT_SETTINGS.displayName);
  const [audioQuality, setAudioQuality] = useState(DEFAULT_SETTINGS.audioQuality);
  const [fileFormat, setFileFormat] = useState(DEFAULT_SETTINGS.fileFormat);
  const [scheduleReminders, setScheduleReminders] = useState(DEFAULT_SETTINGS.scheduleReminders);
  const [recordingNotifications, setRecordingNotifications] = useState(DEFAULT_SETTINGS.recordingNotifications);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    if (isLoaded) {
      saveSettings();
    }
  }, [displayName, audioQuality, fileFormat, scheduleReminders, recordingNotifications, isLoaded]);

  const loadSettings = async () => {
    try {
      const stored = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
      if (stored) {
        const settings: Settings = JSON.parse(stored);
        setDisplayName(settings.displayName);
        setAudioQuality(settings.audioQuality);
        setFileFormat(settings.fileFormat);
        setScheduleReminders(settings.scheduleReminders);
        setRecordingNotifications(settings.recordingNotifications);
      }
    } catch (error) {
      console.error("Failed to load settings:", error);
    } finally {
      setIsLoaded(true);
    }
  };

  const saveSettings = async () => {
    try {
      const settings: Settings = {
        displayName,
        audioQuality,
        fileFormat,
        scheduleReminders,
        recordingNotifications,
      };
      await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error("Failed to save settings:", error);
    }
  };

  const renderSection = (title: string, children: React.ReactNode) => (
    <View style={styles.section}>
      <ThemedText style={[styles.sectionHeader, { color: theme.tabIconDefault }]}>
        {title}
      </ThemedText>
      <View style={[styles.sectionContent, { backgroundColor: theme.backgroundDefault }]}>
        {children}
      </View>
    </View>
  );

  const renderSettingRow = (
    icon: string,
    label: string,
    value?: string,
    onPress?: () => void,
    showChevron: boolean = true
  ) => (
    <Pressable
      style={({ pressed }) => [
        styles.settingRow,
        pressed && { opacity: 0.7 },
      ]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.settingLeft}>
        <Feather name={icon as any} size={20} color={theme.tabIconDefault} />
        <ThemedText style={styles.settingLabel}>{label}</ThemedText>
      </View>
      <View style={styles.settingRight}>
        {value && (
          <ThemedText style={[styles.settingValue, { color: theme.tabIconDefault }]}>
            {value}
          </ThemedText>
        )}
        {showChevron && <Feather name="chevron-right" size={20} color={theme.tabIconDefault} />}
      </View>
    </Pressable>
  );

  const renderSwitchRow = (
    icon: string,
    label: string,
    value: boolean,
    onValueChange: (value: boolean) => void
  ) => (
    <View style={styles.settingRow}>
      <View style={styles.settingLeft}>
        <Feather name={icon as any} size={20} color={theme.tabIconDefault} />
        <ThemedText style={styles.settingLabel}>{label}</ThemedText>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: theme.inactive, true: theme.primary }}
        thumbColor="#FFFFFF"
      />
    </View>
  );

  const renderDivider = () => <View style={[styles.divider, { backgroundColor: theme.backgroundSecondary }]} />;

  return (
    <ScreenScrollView>
      {renderSection(
        "General",
        <>
          {renderSettingRow("user", "Display name", displayName, () => {})}
          {renderDivider()}
          {renderSettingRow("moon", "Theme", "System", () => {})}
        </>
      )}

      {renderSection(
        "Recording",
        <>
          {renderSettingRow("sliders", "Audio quality", audioQuality, () => {})}
          {renderDivider()}
          {renderSettingRow("file", "File format", fileFormat, () => {})}
          {renderDivider()}
          {renderSettingRow("folder", "Storage location", "Internal storage", () => {})}
        </>
      )}

      {renderSection(
        "Notifications",
        <>
          {renderSwitchRow("bell", "Schedule reminders", scheduleReminders, setScheduleReminders)}
          {renderDivider()}
          {renderSwitchRow("volume-2", "Recording started", recordingNotifications, setRecordingNotifications)}
        </>
      )}

      {renderSection(
        "Storage",
        <>
          <View style={styles.storageInfo}>
            <View style={styles.storageRow}>
              <ThemedText style={styles.storageLabel}>Current usage</ThemedText>
              <ThemedText style={styles.storageValue}>156 MB of 64 GB</ThemedText>
            </View>
            <View style={[styles.storageBar, { backgroundColor: theme.backgroundSecondary }]}>
              <View style={[styles.storageBarFill, { backgroundColor: theme.primary, width: "5%" }]} />
            </View>
          </View>
          {renderDivider()}
          {renderSettingRow("trash-2", "Clear cache", undefined, () => {}, false)}
        </>
      )}

      {renderSection(
        "About",
        <>
          {renderSettingRow("info", "App version", "1.0.0", undefined, false)}
          {renderDivider()}
          {renderSettingRow("shield", "Privacy policy", undefined, () => {})}
        </>
      )}
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: Spacing.lg,
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: "600",
    textTransform: "uppercase",
    marginBottom: Spacing.sm,
    marginLeft: Spacing.lg,
    letterSpacing: 0.5,
  },
  sectionContent: {
    borderRadius: BorderRadius.xs,
    marginHorizontal: Spacing.lg,
    overflow: "hidden",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    minHeight: 56,
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
  },
  settingRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  settingValue: {
    fontSize: 16,
  },
  divider: {
    height: 1,
    marginLeft: Spacing.lg + 20 + Spacing.md,
  },
  storageInfo: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  storageRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.sm,
  },
  storageLabel: {
    fontSize: 16,
  },
  storageValue: {
    fontSize: 16,
    fontWeight: "500",
  },
  storageBar: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  storageBarFill: {
    height: "100%",
    borderRadius: 3,
  },
});
