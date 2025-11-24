import { useState, useEffect } from "react";
import { Audio } from "expo-av";
import * as FileSystem from "expo-file-system";

export interface RecordingInfo {
  uri: string;
  duration: number;
  size: number;
}

export function useRecording() {
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [permissionGranted, setPermissionGranted] = useState(false);

  useEffect(() => {
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      setPermissionGranted(status === "granted");
      
      if (status === "granted") {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
        });
      }
    } catch (error) {
      console.error("Failed to request audio permissions:", error);
    }
  };

  const startRecording = async (): Promise<boolean> => {
    try {
      if (!permissionGranted) {
        const { status } = await Audio.requestPermissionsAsync();
        if (status !== "granted") {
          setPermissionGranted(false);
          return false;
        }
        
        setPermissionGranted(true);
        
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
        });
      }

      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      setRecording(newRecording);
      setIsRecording(true);
      setRecordingDuration(0);

      newRecording.setOnRecordingStatusUpdate((status: any) => {
        if (status.isRecording) {
          setRecordingDuration(Math.floor(status.durationMillis / 1000));
        }
      });

      return true;
    } catch (error) {
      console.error("Failed to start recording:", error);
      return false;
    }
  };

  const pauseRecording = async () => {
    if (recording) {
      try {
        await recording.pauseAsync();
      } catch (error) {
        console.error("Failed to pause recording:", error);
      }
    }
  };

  const resumeRecording = async () => {
    if (recording) {
      try {
        await recording.startAsync();
      } catch (error) {
        console.error("Failed to resume recording:", error);
      }
    }
  };

  const stopRecording = async (): Promise<RecordingInfo | null> => {
    if (!recording) return null;

    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      
      if (!uri) return null;

      const fileInfo = await FileSystem.getInfoAsync(uri);
      const duration = recordingDuration;
      const size = fileInfo.exists && 'size' in fileInfo ? fileInfo.size : 0;

      setRecording(null);
      setIsRecording(false);
      setRecordingDuration(0);

      return { uri, duration, size };
    } catch (error) {
      console.error("Failed to stop recording:", error);
      setRecording(null);
      setIsRecording(false);
      return null;
    }
  };

  return {
    isRecording,
    recordingDuration,
    permissionGranted,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
  };
}
