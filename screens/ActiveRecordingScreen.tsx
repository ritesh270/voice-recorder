import React, { useState, useEffect } from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface ActiveRecordingScreenProps {
  duration: number;
  isPaused: boolean;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  scheduleName?: string;
}

export default function ActiveRecordingScreen({
  duration,
  isPaused,
  onPause,
  onResume,
  onStop,
  scheduleName,
}: ActiveRecordingScreenProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [waveformData, setWaveformData] = useState<number[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setWaveformData((prev) => {
        const newData = [...prev, Math.random() * 60 + 20];
        return newData.slice(-50);
      });
    }, 100);

    return () => clearInterval(interval);
  }, []);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const formatSize = (duration: number) => {
    const estimatedKB = (duration * 128) / 8;
    if (estimatedKB < 1024) {
      return `${Math.round(estimatedKB)} KB`;
    }
    return `${(estimatedKB / 1024).toFixed(1)} MB`;
  };

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.xl }]}>
        <ThemedText style={styles.headerTitle}>
          {scheduleName || "Manual Recording"}
        </ThemedText>
      </View>

      <View style={styles.content}>
        <View style={styles.waveformContainer}>
          {waveformData.map((height, index) => (
            <View
              key={index}
              style={[
                styles.waveformBar,
                {
                  height,
                  backgroundColor: isPaused ? theme.inactive : theme.recording,
                  opacity: isPaused ? 0.5 : 0.8,
                },
              ]}
            />
          ))}
        </View>

        <View style={styles.statsContainer}>
          <ThemedText style={styles.timer}>{formatDuration(duration)}</ThemedText>
          <ThemedText style={[styles.fileSize, { color: theme.tabIconDefault }]}>
            {formatSize(duration)}
          </ThemedText>
          <View style={[styles.levelMeter, { borderColor: theme.backgroundSecondary }]}>
            <View
              style={[
                styles.levelMeterFill,
                {
                  backgroundColor: theme.recording,
                  width: `${Math.min(100, (waveformData[waveformData.length - 1] || 0) + 20)}%`,
                },
              ]}
            />
          </View>
        </View>
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.xl }]}>
        <Pressable
          style={({ pressed }) => [
            styles.controlButton,
            { backgroundColor: theme.backgroundDefault },
            pressed && { opacity: 0.7 },
          ]}
          onPress={isPaused ? onResume : onPause}
        >
          <Feather name={isPaused ? "play" : "pause"} size={28} color={theme.text} />
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.stopButton,
            { backgroundColor: theme.recording },
            pressed && { opacity: 0.7 },
          ]}
          onPress={onStop}
        >
          <Feather name="square" size={28} color="#FFFFFF" />
        </Pressable>
      </View>

      {isPaused ? null : (
        <View style={styles.backgroundIndicator}>
          <ThemedText style={[styles.backgroundText, { color: theme.tabIconDefault }]}>
            Recording continues in background
          </ThemedText>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "600",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
  waveformContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 200,
    gap: 4,
    marginBottom: Spacing["3xl"],
  },
  waveformBar: {
    width: 4,
    borderRadius: 2,
  },
  statsContainer: {
    alignItems: "center",
    width: "100%",
  },
  timer: {
    fontSize: 48,
    fontWeight: "700",
    marginBottom: Spacing.sm,
  },
  fileSize: {
    fontSize: 16,
    marginBottom: Spacing.xl,
  },
  levelMeter: {
    width: "80%",
    height: 8,
    borderRadius: 4,
    borderWidth: 2,
    overflow: "hidden",
  },
  levelMeterFill: {
    height: "100%",
    borderRadius: 2,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  controlButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  stopButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  backgroundIndicator: {
    position: "absolute",
    bottom: 120,
    alignSelf: "center",
  },
  backgroundText: {
    fontSize: 12,
  },
});
