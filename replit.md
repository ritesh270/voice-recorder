# Voice Recorder App

## Overview

A React Native mobile application built with Expo for recording, scheduling, and managing audio recordings. The app provides manual recording capabilities with a floating action button, scheduled automatic recordings, and playback functionality. All data is stored locally on the device with no authentication required, making it a single-user utility app.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework:** React Native with Expo SDK 54
- **Navigation:** React Navigation v7 with bottom tab navigation (3 tabs: Recordings, Schedule, Settings)
- **State Management:** React hooks (useState, useEffect) for local component state
- **UI Components:** Custom themed components with support for light/dark modes
- **Animations:** React Native Reanimated for smooth UI transitions and spring animations
- **Styling:** StyleSheet API with centralized theme constants

**Design Pattern:**
- Component-based architecture with separation of concerns
- Custom hooks for business logic (useRecording, usePlayback, useTheme)
- Themed components (ThemedText, ThemedView) for consistent styling
- Screen-level components with smart scrolling containers that handle keyboard and safe area insets

**Key Architectural Decisions:**
1. **No Authentication:** Single-user app with local-only storage eliminates need for user management
2. **Tab-based Navigation:** Simple three-tab structure (Recordings, Schedule, Settings) provides clear feature separation
3. **Theme System:** Centralized color and spacing constants with automatic dark mode support via useColorScheme hook
4. **Custom Hooks:** Business logic extracted into reusable hooks (useRecording for audio capture, usePlayback for audio playback)
5. **Safe Area Management:** Custom useScreenInsets hook calculates proper padding for header, tab bar, and device safe areas

### Data Storage

**Local Storage Solutions:**
- **AsyncStorage:** Used for persisting user settings and recording schedules (key-value pairs)
- **File System:** Expo FileSystem API for storing audio files locally on device
- **Storage Keys:**
  - `@voice_recorder_settings` - User preferences (display name, audio quality, notifications)
  - `@voice_recorder_schedules` - Recording schedule configurations

**No Database:** Simple key-value storage sufficient for app requirements

### Audio System

**Recording Architecture:**
- **Audio API:** Expo AV (expo-av) for recording and playback
- **Audio Mode Configuration:** Separate configurations for recording vs playback mode
- **Permission Handling:** Runtime audio permission requests with fallback UI
- **Recording Features:**
  - Manual recording via FAB (Floating Action Button)
  - Scheduled automatic recordings
  - Pause/resume capability
  - Real-time duration tracking
  - Estimated file size calculation

**Playback Architecture:**
- Custom usePlayback hook manages sound instance lifecycle
- Toggle play/pause on same recording
- Automatic cleanup on unmount
- Status update callbacks for duration and position tracking

### Platform Support

**Multi-platform Considerations:**
- **iOS/Android:** Full native functionality via Expo modules
- **Web:** Fallback implementations for native-only features (KeyboardAwareScrollView falls back to ScreenScrollView)
- **Responsive Design:** Safe area insets and platform-specific styling

### Error Handling

**Error Boundary Implementation:**
- Custom ErrorBoundary component catches React component errors
- Development mode shows detailed error stack traces with expandable modal
- Production mode shows user-friendly error message with app restart option
- Error recovery via app reload (reloadAppAsync)

### Build System

**Development Workflow:**
- Babel configuration with module resolver for `@/` path aliases
- TypeScript support with strict mode enabled
- ESLint with Expo and Prettier configurations
- React Compiler experimental feature enabled

**Replit Integration:**
- Custom build scripts for Replit deployment environment
- Environment variable handling for REPLIT_DEV_DOMAIN and REPLIT_INTERNAL_APP_DOMAIN
- Metro bundler configuration for Replit hosting

## External Dependencies

### Core Framework
- **expo** (v54.0.23) - Development platform and build tooling
- **react** (v19.1.0) - UI framework
- **react-native** (v0.81.5) - Mobile application framework

### Navigation
- **@react-navigation/native** - Navigation container and core functionality
- **@react-navigation/bottom-tabs** - Bottom tab navigator
- **@react-navigation/native-stack** - Stack navigator for each tab
- **@react-navigation/elements** - Shared navigation elements (header)

### Audio & Media
- **expo-av** - Audio recording and playback API
- **expo-file-system** - File system access for storing recordings

### UI & Interaction
- **react-native-gesture-handler** - Touch gesture system
- **react-native-reanimated** - Animation library for smooth transitions
- **react-native-keyboard-controller** - Keyboard-aware scroll views
- **react-native-safe-area-context** - Safe area inset handling
- **@expo/vector-icons** - Icon library (Feather icons)
- **expo-blur** - Blur effects for iOS headers
- **expo-haptics** - Haptic feedback

### Storage
- **@react-native-async-storage/async-storage** - Key-value storage for settings and schedules

### Platform Integration
- **expo-constants** - App configuration and constants
- **expo-status-bar** - Status bar styling
- **expo-splash-screen** - Splash screen management
- **expo-web-browser** - In-app browser functionality
- **expo-linking** - Deep linking support

### Development Tools
- **TypeScript** - Type safety
- **ESLint** - Code linting with Expo and Prettier configs
- **Prettier** - Code formatting
- **babel-plugin-module-resolver** - Path alias resolution

### Future Considerations
The app uses AsyncStorage for simple data persistence. If more complex data relationships are needed (e.g., recording metadata with tags, categories, or search functionality), a database solution like SQLite with Drizzle ORM could be added.