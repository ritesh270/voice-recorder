import React, { useState, useEffect } from "react";
import { View, StyleSheet, Pressable, FlatList, Switch } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { useScreenInsets } from "@/hooks/useScreenInsets";
import { Spacing, BorderRadius } from "@/constants/theme";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import ScheduleModal from "@/screens/ScheduleModal";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface Schedule {
  id: string;
  name: string;
  frequency: "daily" | "weekly" | "interval";
  time?: string;
  daysOfWeek?: string[];
  intervalMinutes?: number;
  enabled: boolean;
}

const STORAGE_KEY = "@voice_recorder_schedules";

export default function ScheduleScreen() {
  const { theme } = useTheme();
  const screenInsets = useScreenInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | undefined>();

  useEffect(() => {
    loadSchedules();
  }, []);

  const loadSchedules = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setSchedules(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Failed to load schedules:", error);
    }
  };

  const saveSchedules = async (newSchedules: Schedule[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newSchedules));
      setSchedules(newSchedules);
    } catch (error) {
      console.error("Failed to save schedules:", error);
    }
  };

  const toggleSchedule = (id: string) => {
    const newSchedules = schedules.map((schedule) =>
      schedule.id === id ? { ...schedule, enabled: !schedule.enabled } : schedule
    );
    saveSchedules(newSchedules);
  };

  const handleAddSchedule = () => {
    setEditingSchedule(undefined);
    setShowModal(true);
  };

  const handleEditSchedule = (schedule: Schedule) => {
    setEditingSchedule(schedule);
    setShowModal(true);
  };

  const handleSaveSchedule = (schedule: Schedule | Omit<Schedule, "id">) => {
    if ("id" in schedule) {
      const newSchedules = schedules.map((s) => (s.id === schedule.id ? schedule : s));
      saveSchedules(newSchedules);
    } else {
      const newSchedule = {
        ...schedule,
        id: Date.now().toString(),
      };
      saveSchedules([...schedules, newSchedule]);
    }
  };

  const formatScheduleDisplay = (schedule: Schedule) => {
    if (schedule.frequency === "daily") {
      return "Daily";
    } else if (schedule.frequency === "weekly" && schedule.daysOfWeek) {
      const dayMap: Record<string, string> = {
        sun: "Sun",
        mon: "Mon",
        tue: "Tue",
        wed: "Wed",
        thu: "Thu",
        fri: "Fri",
        sat: "Sat",
      };
      return schedule.daysOfWeek.map((d) => dayMap[d]).join(", ");
    } else if (schedule.frequency === "interval") {
      return `Every ${schedule.intervalMinutes} min`;
    }
    return schedule.frequency;
  };

  const formatTimeDisplay = (schedule: Schedule) => {
    if (schedule.frequency === "interval") {
      return "Continuous";
    }
    return schedule.time || "Not set";
  };

  const renderSchedule = ({ item }: { item: Schedule }) => (
    <Pressable
      style={({ pressed }) => [
        styles.scheduleCard,
        { backgroundColor: theme.backgroundDefault },
        pressed && { opacity: 0.7 },
      ]}
      onPress={() => handleEditSchedule(item)}
    >
      <View style={styles.scheduleHeader}>
        <View style={styles.scheduleInfo}>
          <View style={styles.scheduleNameRow}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: item.enabled ? theme.scheduled : theme.inactive },
              ]}
            />
            <ThemedText style={styles.scheduleName}>{item.name}</ThemedText>
          </View>
          <View style={styles.scheduleDetails}>
            <View style={styles.scheduleDetailRow}>
              <Feather name="repeat" size={14} color={theme.tabIconDefault} />
              <ThemedText style={[styles.scheduleDetailText, { color: theme.tabIconDefault }]}>
                {formatScheduleDisplay(item)}
              </ThemedText>
            </View>
            <View style={styles.scheduleDetailRow}>
              <Feather name="clock" size={14} color={theme.tabIconDefault} />
              <ThemedText style={[styles.scheduleDetailText, { color: theme.tabIconDefault }]}>
                {formatTimeDisplay(item)}
              </ThemedText>
            </View>
          </View>
        </View>
        <Switch
          value={item.enabled}
          onValueChange={() => toggleSchedule(item.id)}
          trackColor={{ false: theme.inactive, true: theme.scheduled }}
          thumbColor="#FFFFFF"
        />
      </View>
    </Pressable>
  );

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <View style={[styles.emptyIcon, { backgroundColor: theme.backgroundDefault }]}>
        <Feather name="clock" size={48} color={theme.tabIconDefault} />
      </View>
      <ThemedText style={styles.emptyTitle}>No schedules set up</ThemedText>
      <ThemedText style={[styles.emptySubtitle, { color: theme.tabIconDefault }]}>
        Tap + to create your first automated recording schedule
      </ThemedText>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={schedules}
        renderItem={renderSchedule}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: screenInsets.paddingTop,
            paddingBottom: tabBarHeight + Spacing.xl + 60,
          },
          schedules.length === 0 && styles.emptyListContent,
        ]}
        ListEmptyComponent={renderEmpty}
      />

      <Pressable
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: theme.secondary,
            bottom: tabBarHeight + Spacing.xl,
          },
          pressed && { opacity: 0.8 },
        ]}
        onPress={handleAddSchedule}
      >
        <Feather name="plus" size={24} color="#FFFFFF" />
      </Pressable>

      <ScheduleModal
        visible={showModal}
        schedule={editingSchedule}
        onClose={() => setShowModal(false)}
        onSave={handleSaveSchedule}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  scheduleCard: {
    borderRadius: BorderRadius.xs,
    padding: Spacing.lg,
    marginTop: Spacing.lg,
  },
  scheduleHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  scheduleInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  scheduleNameRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.sm,
  },
  scheduleName: {
    fontSize: 16,
    fontWeight: "500",
  },
  scheduleDetails: {
    gap: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  scheduleDetailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  scheduleDetailText: {
    fontSize: 14,
  },
  nextRecording: {
    fontSize: 12,
    fontWeight: "500",
    marginTop: Spacing.xs,
  },
  emptyState: {
    alignItems: "center",
    paddingHorizontal: Spacing["3xl"],
  },
  emptyIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  fab: {
    position: "absolute",
    right: Spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
});
