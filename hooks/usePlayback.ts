import { useState, useEffect, useRef } from "react";
import { Audio } from "expo-av";

export function usePlayback() {
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);
  const [currentUri, setCurrentUri] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  const loadAndPlay = async (uri: string) => {
    try {
      if (sound && currentUri === uri) {
        const status = await sound.getStatusAsync();
        if (status.isLoaded) {
          if (status.isPlaying) {
            await sound.pauseAsync();
            setIsPlaying(false);
          } else {
            await sound.playAsync();
            setIsPlaying(true);
          }
          return;
        }
      }

      if (sound) {
        await sound.unloadAsync();
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
      });

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: true },
        onPlaybackStatusUpdate
      );

      setSound(newSound);
      setCurrentUri(uri);
      setIsPlaying(true);
    } catch (error) {
      console.error("Failed to load/play audio:", error);
    }
  };

  const pause = async () => {
    if (sound) {
      try {
        await sound.pauseAsync();
        setIsPlaying(false);
      } catch (error) {
        console.error("Failed to pause audio:", error);
      }
    }
  };

  const resume = async () => {
    if (sound) {
      try {
        await sound.playAsync();
        setIsPlaying(true);
      } catch (error) {
        console.error("Failed to resume audio:", error);
      }
    }
  };

  const stop = async () => {
    if (sound) {
      try {
        await sound.stopAsync();
        await sound.unloadAsync();
        setSound(null);
        setIsPlaying(false);
        setPosition(0);
        setCurrentUri(null);
      } catch (error) {
        console.error("Failed to stop audio:", error);
      }
    }
  };

  const seek = async (positionMillis: number) => {
    if (sound) {
      try {
        await sound.setPositionAsync(positionMillis);
      } catch (error) {
        console.error("Failed to seek audio:", error);
      }
    }
  };

  const onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      setDuration(status.durationMillis || 0);
      setPosition(status.positionMillis || 0);
      setIsPlaying(status.isPlaying);

      if (status.didJustFinish) {
        setIsPlaying(false);
        setPosition(0);
      }
    }
  };

  return {
    isPlaying,
    duration,
    position,
    currentUri,
    loadAndPlay,
    pause,
    resume,
    stop,
    seek,
  };
}
