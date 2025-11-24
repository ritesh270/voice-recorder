import React, { useState, useEffect } from "react";
import { View, StyleSheet, Pressable, Modal, ScrollView, TextInput, Switch } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Spacing, BorderRadius } from "@/constants/theme";
import { ScreenKeyboardAwareScrollView } from "@/components/ScreenKeyboardAwareScrollView";

interface Schedule {
  id: string;
  name: string;
  frequency: "daily" | "weekly" | "interval";
  time?: string;
  daysOfWeek?: string[];
  intervalMinutes?: number;
  enabled: boolean;
}

interface ScheduleModalProps {
  visible: boolean;
  schedule?: Schedule;
  onClose: () => void;
  onSave: (schedule: Omit<Schedule, "id"> | Schedule) => void;
}

const DAYS_OF_WEEK = [
  { key: "sun", label: "Sun" },
  { key: "mon", label: "Mon" },
  { key: "tue", label: "Tue" },
  { key: "wed", label: "Wed" },
  { key: "thu", label: "Thu" },
  { key: "fri", label: "Fri" },
  { key: "sat", label: "Sat" },
];

export default function ScheduleModal({ visible, schedule, onClose, onSave }: ScheduleModalProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState("");
  const [frequency, setFrequency] = useState<"daily" | "weekly" | "interval">("daily");
  const [time, setTime] = useState("09:00");
  const [daysOfWeek, setDaysOfWeek] = useState<string[]>(["mon", "tue", "wed", "thu", "fri"]);
  const [intervalMinutes, setIntervalMinutes] = useState("60");
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (visible) {
      if (schedule) {
        setName(schedule.name);
        setFrequency(schedule.frequency);
        setTime(schedule.time || "09:00");
        setDaysOfWeek(schedule.daysOfWeek || ["mon", "tue", "wed", "thu", "fri"]);
        setIntervalMinutes(schedule.intervalMinutes?.toString() || "60");
      } else {
        setName("");
        setFrequency("daily");
        setTime("09:00");
        setDaysOfWeek(["mon", "tue", "wed", "thu", "fri"]);
        setIntervalMinutes("60");
      }
      setValidationError("");
    }
  }, [visible, schedule]);

  const handleSave = () => {
    setValidationError("");

    if (frequency === "weekly" && daysOfWeek.length === 0) {
      setValidationError("Please select at least one day for weekly schedules");
      return;
    }

    if (frequency === "interval") {
      const interval = parseInt(intervalMinutes);
      if (isNaN(interval) || interval <= 0) {
        setValidationError("Please enter a valid interval in minutes");
        return;
      }
    }

    const newSchedule: Omit<Schedule, "id"> = {
      name: name || "Untitled Schedule",
      frequency,
      time: frequency !== "interval" ? time : undefined,
      daysOfWeek: frequency === "weekly" ? daysOfWeek : undefined,
      intervalMinutes: frequency === "interval" ? parseInt(intervalMinutes) : undefined,
      enabled: schedule ? schedule.enabled : true,
    };

    onSave(schedule ? { ...newSchedule, id: schedule.id } : newSchedule);
    onClose();
  };

  const toggleDay = (day: string) => {
    setDaysOfWeek((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <ThemedView style={styles.container}>
        <View style={[styles.header, { paddingTop: insets.top + Spacing.lg }]}>
          <Pressable
            style={({ pressed }) => [styles.closeButton, pressed && { opacity: 0.6 }]}
            onPress={onClose}
          >
            <Feather name="x" size={24} color={theme.text} />
          </Pressable>
          <ThemedText style={styles.headerTitle}>
            {schedule ? "Edit Schedule" : "New Schedule"}
          </ThemedText>
          <Pressable
            style={({ pressed }) => [styles.saveButton, pressed && { opacity: 0.6 }]}
            onPress={handleSave}
          >
            <ThemedText style={[styles.saveButtonText, { color: theme.primary }]}>
              Save
            </ThemedText>
          </Pressable>
        </View>

        <ScreenKeyboardAwareScrollView
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.xl }]}
        >
          {validationError ? (
            <View style={[styles.errorBanner, { backgroundColor: "#FFEBEE" }]}>
              <Feather name="alert-circle" size={20} color="#C62828" />
              <ThemedText style={[styles.errorText, { color: "#C62828" }]}>
                {validationError}
              </ThemedText>
            </View>
          ) : null}

          <View style={styles.section}>
            <ThemedText style={styles.sectionLabel}>Schedule Name</ThemedText>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.backgroundDefault,
                  color: theme.text,
                  borderColor: theme.inactive,
                },
              ]}
              value={name}
              onChangeText={setName}
              placeholder="Enter schedule name"
              placeholderTextColor={theme.tabIconDefault}
            />
          </View>

          <View style={styles.section}>
            <ThemedText style={styles.sectionLabel}>Frequency</ThemedText>
            <View style={styles.frequencyButtons}>
              {[
                { key: "daily", label: "Daily" },
                { key: "weekly", label: "Weekly" },
                { key: "interval", label: "Interval" },
              ].map((item) => (
                <Pressable
                  key={item.key}
                  style={({ pressed }) => [
                    styles.frequencyButton,
                    {
                      backgroundColor:
                        frequency === item.key ? theme.primary : theme.backgroundDefault,
                      borderColor: frequency === item.key ? theme.primary : theme.inactive,
                    },
                    pressed && { opacity: 0.7 },
                  ]}
                  onPress={() => setFrequency(item.key as any)}
                >
                  <ThemedText
                    style={[
                      styles.frequencyButtonText,
                      {
                        color: frequency === item.key ? "#FFFFFF" : theme.text,
                      },
                    ]}
                  >
                    {item.label}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          </View>

          {frequency === "weekly" && (
            <View style={styles.section}>
              <ThemedText style={styles.sectionLabel}>Days of Week</ThemedText>
              <View style={styles.daysContainer}>
                {DAYS_OF_WEEK.map((day) => (
                  <Pressable
                    key={day.key}
                    style={({ pressed }) => [
                      styles.dayButton,
                      {
                        backgroundColor: daysOfWeek.includes(day.key)
                          ? theme.primary
                          : theme.backgroundDefault,
                        borderColor: daysOfWeek.includes(day.key) ? theme.primary : theme.inactive,
                      },
                      pressed && { opacity: 0.7 },
                    ]}
                    onPress={() => toggleDay(day.key)}
                  >
                    <ThemedText
                      style={[
                        styles.dayButtonText,
                        {
                          color: daysOfWeek.includes(day.key) ? "#FFFFFF" : theme.text,
                        },
                      ]}
                    >
                      {day.label}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {frequency !== "interval" && (
            <View style={styles.section}>
              <ThemedText style={styles.sectionLabel}>Time</ThemedText>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.backgroundDefault,
                    color: theme.text,
                    borderColor: theme.inactive,
                  },
                ]}
                value={time}
                onChangeText={setTime}
                placeholder="09:00"
                placeholderTextColor={theme.tabIconDefault}
              />
              <ThemedText style={[styles.helpText, { color: theme.tabIconDefault }]}>
                24-hour format (e.g., 09:00 or 14:30)
              </ThemedText>
            </View>
          )}

          {frequency === "interval" && (
            <View style={styles.section}>
              <ThemedText style={styles.sectionLabel}>Interval (minutes)</ThemedText>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.backgroundDefault,
                    color: theme.text,
                    borderColor: theme.inactive,
                  },
                ]}
                value={intervalMinutes}
                onChangeText={setIntervalMinutes}
                placeholder="60"
                keyboardType="numeric"
                placeholderTextColor={theme.tabIconDefault}
              />
              <ThemedText style={[styles.helpText, { color: theme.tabIconDefault }]}>
                Recording will start every {intervalMinutes || "60"} minutes
              </ThemedText>
            </View>
          )}
        </ScreenKeyboardAwareScrollView>
      </ThemedView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.1)",
  },
  closeButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  saveButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "flex-end",
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  content: {
    padding: Spacing.lg,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: Spacing.md,
  },
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.xs,
    padding: Spacing.md,
    fontSize: 16,
  },
  helpText: {
    fontSize: 12,
    marginTop: Spacing.xs,
  },
  frequencyButtons: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  frequencyButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: BorderRadius.xs,
    padding: Spacing.md,
    alignItems: "center",
  },
  frequencyButtonText: {
    fontSize: 14,
    fontWeight: "500",
  },
  daysContainer: {
    flexDirection: "row",
    gap: Spacing.sm,
    flexWrap: "wrap",
  },
  dayButton: {
    borderWidth: 1,
    borderRadius: BorderRadius.xs,
    padding: Spacing.md,
    minWidth: 50,
    alignItems: "center",
  },
  dayButtonText: {
    fontSize: 14,
    fontWeight: "500",
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.lg,
  },
  errorText: {
    fontSize: 14,
    flex: 1,
  },
});
