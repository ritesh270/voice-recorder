import React, { useState, useEffect } from "react";
import { View, StyleSheet, Pressable, FlatList, Modal } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { useScreenInsets } from "@/hooks/useScreenInsets";
import { Spacing, BorderRadius } from "@/constants/theme";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useRecording } from "@/hooks/useRecording";
import { usePlayback } from "@/hooks/usePlayback";
import ActiveRecordingScreen from "@/screens/ActiveRecordingScreen";
import * as FileSystem from "expo-file-system";
import { Audio } from "expo-av";

interface Recording {
  id: string;
  title: string;
  duration: string;
  size: string;
  timestamp: Date;
  category: "today" | "yesterday" | "thisWeek" | "older";
  uri: string;
}

const MOCK_RECORDINGS: Recording[] = [];

export default function RecordingsScreen() {
  const { theme } = useTheme();
  const screenInsets = useScreenInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const [recordings, setRecordings] = useState<Recording[]>(MOCK_RECORDINGS);
  const [showRecordingModal, setShowRecordingModal] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  
  const {
    isRecording,
    recordingDuration,
    permissionGranted,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
  } = useRecording();

  const {
    isPlaying,
    currentUri,
    loadAndPlay,
    stop: stopPlayback,
  } = usePlayback();

  useEffect(() => {
    loadRecordings();
  }, []);

  const loadRecordings = async () => {
    try {
      const recordingsDir = `${FileSystem.documentDirectory}recordings/`;
      
      const dirInfo = await FileSystem.getInfoAsync(recordingsDir);
      if (!dirInfo.exists) {
        return;
      }
      
      const files = await FileSystem.readDirectoryAsync(recordingsDir);
      
      const loadedRecordings: Recording[] = [];
      
      for (const file of files) {
        if (file.endsWith('.m4a')) {
          const uri = `${recordingsDir}${file}`;
          const fileInfo = await FileSystem.getInfoAsync(uri);
          
          if (fileInfo.exists && !fileInfo.isDirectory) {
            const timestampMatch = file.match(/Recording_([^.]+)\.m4a/);
            const timestamp = timestampMatch ? timestampMatch[1].replace(/_/g, ' ').replace(/-/g, ':') : '';
            
            const creationTime = fileInfo.modificationTime ? new Date(fileInfo.modificationTime * 1000) : new Date();
            
            const formatSize = (bytes: number) => {
              if (bytes < 1024 * 1024) {
                return `${(bytes / 1024).toFixed(1)} KB`;
              }
              return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
            };
            
            const getCategory = (date: Date): Recording["category"] => {
              const today = new Date();
              const yesterday = new Date(today);
              yesterday.setDate(yesterday.getDate() - 1);
              const weekAgo = new Date(today);
              weekAgo.setDate(weekAgo.getDate() - 7);
              
              if (date.toDateString() === today.toDateString()) return "today";
              if (date.toDateString() === yesterday.toDateString()) return "yesterday";
              if (date > weekAgo) return "thisWeek";
              return "older";
            };

            let durationStr = "0:00";
            try {
              const { sound } = await Audio.Sound.createAsync({ uri });
              const status = await sound.getStatusAsync();
              if (status.isLoaded && status.durationMillis) {
                const durationSeconds = Math.floor(status.durationMillis / 1000);
                const mins = Math.floor(durationSeconds / 60);
                const secs = durationSeconds % 60;
                durationStr = `${mins}:${secs.toString().padStart(2, "0")}`;
              }
              await sound.unloadAsync();
            } catch (error) {
              console.error("Failed to load audio duration:", error);
            }
            
            loadedRecordings.push({
              id: file,
              title: `Recording_${timestamp}`,
              duration: durationStr,
              size: formatSize(fileInfo.size || 0),
              timestamp: creationTime,
              category: getCategory(creationTime),
              uri,
            });
          }
        }
      }
      
      loadedRecordings.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
      setRecordings(loadedRecordings);
    } catch (error) {
      console.error("Failed to load recordings:", error);
    }
  };

  const handleStartRecording = async () => {
    const started = await startRecording();
    if (started) {
      setShowRecordingModal(true);
      setIsPaused(false);
    } else {
      alert("Recording permission was denied. Please enable microphone access in your device settings.");
    }
  };

  const handlePauseRecording = async () => {
    await pauseRecording();
    setIsPaused(true);
  };

  const handleResumeRecording = async () => {
    await resumeRecording();
    setIsPaused(false);
  };

  const handleStopRecording = async () => {
    const recordingInfo = await stopRecording();
    setShowRecordingModal(false);
    
    if (recordingInfo) {
      const now = new Date();
      const timestamp = now.toLocaleString("en-US", {
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).replace(",", "");
      
      const recordingsDir = `${FileSystem.documentDirectory}recordings/`;
      await FileSystem.makeDirectoryAsync(recordingsDir, { intermediates: true });
      
      const fileName = `Recording_${timestamp.replace(/\s/g, "_").replace(/:/g, "-")}.m4a`;
      const newUri = `${recordingsDir}${fileName}`;
      
      await FileSystem.moveAsync({
        from: recordingInfo.uri,
        to: newUri,
      });
      
      const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, "0")}`;
      };
      
      const formatSize = (bytes: number) => {
        if (bytes < 1024 * 1024) {
          return `${(bytes / 1024).toFixed(1)} KB`;
        }
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
      };
      
      const getCategory = (): Recording["category"] => {
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);
        
        if (now.toDateString() === today.toDateString()) return "today";
        if (now.toDateString() === yesterday.toDateString()) return "yesterday";
        if (now > weekAgo) return "thisWeek";
        return "older";
      };
      
      const newRecording: Recording = {
        id: Date.now().toString(),
        title: `Recording_${timestamp}`,
        duration: formatDuration(recordingInfo.duration),
        size: formatSize(recordingInfo.size),
        timestamp: now,
        category: getCategory(),
        uri: newUri,
      };
      
      setRecordings((prev) => [newRecording, ...prev]);
      await loadRecordings();
    }
  };

  const groupedRecordings = recordings.reduce((acc, recording) => {
    const category = recording.category;
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(recording);
    return acc;
  }, {} as Record<string, Recording[]>);

  const sections = Object.entries(groupedRecordings).map(([category, items]) => ({
    title: category === "today" ? "Today" : category === "yesterday" ? "Yesterday" : category === "thisWeek" ? "This Week" : "Older",
    data: items,
  }));

  const handlePlayPause = async (recording: Recording) => {
    await loadAndPlay(recording.uri);
  };

  const renderRecording = ({ item }: { item: Recording }) => {
    const isThisPlaying = isPlaying && currentUri === item.uri;

    return (
      <Pressable
        style={({ pressed }) => [
          styles.recordingItem,
          { backgroundColor: theme.backgroundDefault },
          pressed && { opacity: 0.7 },
        ]}
      >
        <View style={styles.recordingWaveform}>
          {[...Array(30)].map((_, i) => (
            <View
              key={i}
              style={[
                styles.waveformBar,
                {
                  height: Math.random() * 20 + 10,
                  backgroundColor: theme.primary,
                  opacity: 0.6,
                },
              ]}
            />
          ))}
        </View>
        <View style={styles.recordingInfo}>
          <ThemedText style={styles.recordingTitle}>{item.title}</ThemedText>
          <View style={styles.recordingMeta}>
            <ThemedText style={[styles.recordingMetaText, { color: theme.tabIconDefault }]}>
              {item.duration}
            </ThemedText>
            <View style={[styles.metaDot, { backgroundColor: theme.tabIconDefault }]} />
            <ThemedText style={[styles.recordingMetaText, { color: theme.tabIconDefault }]}>
              {item.size}
            </ThemedText>
            <View style={[styles.metaDot, { backgroundColor: theme.tabIconDefault }]} />
            <ThemedText style={[styles.recordingMetaText, { color: theme.tabIconDefault }]}>
              {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </ThemedText>
          </View>
        </View>
        <Pressable
          style={({ pressed }) => [
            styles.playButton,
            { backgroundColor: theme.primary },
            pressed && { opacity: 0.7 },
          ]}
          onPress={() => handlePlayPause(item)}
        >
          <Feather
            name={isThisPlaying ? "pause" : "play"}
            size={18}
            color="#FFFFFF"
            style={!isThisPlaying && { marginLeft: 2 }}
          />
        </Pressable>
      </Pressable>
    );
  };

  const renderSection = ({ item }: { item: typeof sections[0] }) => (
    <View>
      <ThemedText style={[styles.sectionHeader, { color: theme.tabIconDefault }]}>
        {item.title}
      </ThemedText>
      {item.data.map((recording) => (
        <View key={recording.id}>{renderRecording({ item: recording })}</View>
      ))}
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <View style={[styles.emptyIcon, { backgroundColor: theme.backgroundDefault }]}>
        <Feather name="mic" size={48} color={theme.tabIconDefault} />
      </View>
      <ThemedText style={styles.emptyTitle}>No recordings yet</ThemedText>
      <ThemedText style={[styles.emptySubtitle, { color: theme.tabIconDefault }]}>
        Tap the button below to record manually or set up a schedule
      </ThemedText>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={sections}
        renderItem={renderSection}
        keyExtractor={(item) => item.title}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: screenInsets.paddingTop,
            paddingBottom: tabBarHeight + Spacing.xl,
          },
          recordings.length === 0 && styles.emptyListContent,
        ]}
        ListEmptyComponent={renderEmpty}
      />
      <Pressable
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: theme.primary,
            bottom: tabBarHeight + Spacing.xl,
          },
          pressed && { opacity: 0.8 },
        ]}
        onPress={handleStartRecording}
      >
        <Feather name="mic" size={24} color="#FFFFFF" />
      </Pressable>

      <Modal
        visible={showRecordingModal}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        {isRecording && (
          <ActiveRecordingScreen
            duration={recordingDuration}
            isPaused={isPaused}
            onPause={handlePauseRecording}
            onResume={handleResumeRecording}
            onStop={handleStopRecording}
          />
        )}
      </Modal>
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
  sectionHeader: {
    fontSize: 14,
    fontWeight: "600",
    textTransform: "uppercase",
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
    letterSpacing: 0.5,
  },
  recordingItem: {
    borderRadius: BorderRadius.xs,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    flexDirection: "row",
    alignItems: "center",
  },
  recordingWaveform: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    height: 30,
    marginRight: Spacing.md,
  },
  waveformBar: {
    width: 2,
    borderRadius: 1,
  },
  recordingInfo: {
    flex: 1,
  },
  recordingTitle: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: Spacing.xs,
  },
  recordingMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  recordingMetaText: {
    fontSize: 12,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: Spacing.sm,
  },
  fab: {
    position: "absolute",
    right: Spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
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
});
