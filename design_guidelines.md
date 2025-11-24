# Voice Recorder App - Design Guidelines

## Architecture Decisions

### Authentication
**No authentication required.** This is a single-user utility app with local-only storage.

**Profile/Settings Requirements:**
- Include a Settings screen with:
  - User display name field (for exported file metadata)
  - Storage location preferences (default internal storage path)
  - Audio quality settings (sample rate, bitrate)
  - App theme (light/dark/system)
  - Notification preferences for scheduled recordings

### Navigation
**Tab Navigation (3 tabs):**
1. **Recordings** (leftmost) - List of all recorded files
2. **Schedule** (center) - Configure automated recording schedules
3. **Settings** (rightmost) - App preferences and storage management

**Floating Action Button:**
- Present on Recordings tab only
- Action: Start manual recording (independent of schedules)
- Position: Bottom-right with 16dp margin from edges and above tab bar

---

## Screen Specifications

### 1. Recordings Screen
**Purpose:** View, play, and manage all recorded audio files.

**Layout:**
- **Header:** Default Material toolbar
  - Title: "Recordings"
  - Right button: Search icon (expands to search bar when tapped)
  - Transparent background with elevation on scroll
- **Main Content:** Scrollable list (RecyclerView pattern)
  - Group recordings by date (Today, Yesterday, This Week, Older)
  - Each list item shows:
    - Recording title (auto-generated: "Recording_[Date]_[Time]" or schedule name)
    - Duration and file size
    - Timestamp
    - Visual waveform preview (simplified amplitude visualization)
  - Long-press for batch selection mode (delete, share)
- **Empty State:** Illustration with microphone icon and text "No recordings yet. Tap + to record manually or set up a schedule."
- **FAB:** Red circular button with microphone icon
- **Safe Area Insets:**
  - Top: headerHeight + 16dp
  - Bottom: tabBarHeight + 16dp
  - FAB bottom: tabBarHeight + 24dp

### 2. Schedule Screen
**Purpose:** Create and manage automated recording schedules.

**Layout:**
- **Header:** Default Material toolbar
  - Title: "Recording Schedule"
  - Right button: Add (+) icon to create new schedule
  - Transparent background
- **Main Content:** Scrollable list or empty state
  - Each schedule card shows:
    - Schedule name (user-defined, e.g., "Daily Morning Meeting")
    - Frequency indicator (Daily, Weekdays, Custom days, Interval-based)
    - Time range or interval
    - Toggle switch (enabled/disabled)
    - Status indicator: "Next recording at [time]" when enabled
  - Swipe-to-delete gesture
  - Tap card to edit schedule
- **Empty State:** "No schedules set up. Tap + to create your first automated recording schedule."
- **Safe Area Insets:**
  - Top: headerHeight + 16dp
  - Bottom: tabBarHeight + 16dp

### 3. Schedule Configuration Screen (Modal)
**Purpose:** Create or edit a recording schedule.

**Layout:**
- **Header:** Custom app bar
  - Left button: Close (X) icon
  - Title: "New Schedule" or "Edit Schedule"
  - Right button: "Save" text button (enabled when valid)
- **Main Content:** Scrollable form
  - Schedule name input (text field)
  - Frequency selector (segmented control or dropdown):
    - Daily, Weekdays, Weekends, Custom days, Interval-based
  - Time picker (for daily/weekly schedules)
  - Interval configuration (for interval-based: every X minutes/hours)
  - Maximum recording duration selector (15min, 30min, 1hr, 2hr, Until stopped)
  - Optional: Auto-delete after X days toggle
- **Buttons:** Submit/Cancel in header
- **Safe Area Insets:**
  - Top: 16dp (below custom header)
  - Bottom: insets.bottom + 24dp

### 4. Active Recording Screen (Full-screen overlay)
**Purpose:** Display recording in progress with controls.

**Layout:**
- **Header:** Transparent with status bar only
  - Shows schedule name if auto-triggered, or "Manual Recording"
- **Main Content:** Center-focused
  - Large animated waveform visualization (real-time amplitude)
  - Recording timer (MM:SS format, prominent)
  - File size indicator (updates in real-time)
  - Audio level meter (VU meter style)
- **Footer:** Fixed bottom controls
  - Pause/Resume button (center)
  - Stop button (red, with confirmation)
  - Background indicator: "Recording continues in background" (when minimized)
- **Safe Area Insets:**
  - Top: insets.top + 24dp
  - Bottom: insets.bottom + 24dp

### 5. Settings Screen
**Purpose:** Configure app preferences and manage storage.

**Layout:**
- **Header:** Default Material toolbar
  - Title: "Settings"
  - Transparent background
- **Main Content:** Scrollable grouped list
  - **General Section:**
    - Display name
    - Theme preference (Light/Dark/System)
  - **Recording Section:**
    - Audio quality (Low/Medium/High/Custom)
    - File format (M4A/MP3/WAV)
    - Storage location (with folder picker)
  - **Notifications Section:**
    - Schedule reminders toggle
    - Recording started notification toggle
  - **Storage Section:**
    - Current usage (X MB of Y GB)
    - Clear cache button
  - **About Section:**
    - App version
    - Privacy policy (placeholder link)
- **Safe Area Insets:**
  - Top: headerHeight + 16dp
  - Bottom: tabBarHeight + 16dp

---

## Design System

### Color Palette
**Primary:** Red (#E53935) - Recording, active states
**Primary Variant:** Dark Red (#C62828) - Pressed states
**Secondary:** Deep Purple (#512DA8) - Accents, schedule indicators
**Background:** White (#FFFFFF) light, Dark Gray (#121212) dark mode
**Surface:** Light Gray (#F5F5F5) light, Elevated Dark (#1E1E1E) dark mode
**Error:** Red (#D32F2F)
**Success:** Green (#43A047)

### Typography
**Material Design Type Scale:**
- **Headline 5:** Recording titles (24sp, Medium)
- **Headline 6:** Screen headers (20sp, Medium)
- **Subtitle 1:** Schedule names (16sp, Regular)
- **Body 1:** Timestamps, metadata (14sp, Regular)
- **Body 2:** Secondary info (12sp, Regular)
- **Button:** Action labels (14sp, Medium, ALL CAPS)

### Visual Design
- Use Material Icons for all UI elements (mic, schedule, settings, play, pause, delete)
- Recording waveform visualization: Animated vertical bars with primary color gradient
- List items: Ripple effect on tap (Material standard)
- Cards: 8dp corner radius, 2dp elevation
- FAB specifications:
  - 56dp diameter
  - Primary color background
  - shadowOffset: {width: 0, height: 4}
  - shadowOpacity: 0.30
  - shadowRadius: 8
  - elevation: 6
- Toggle switches: Use Material standard with primary color when enabled
- Status indicators: Small dot (8dp) with color coding (red = recording, green = scheduled, gray = inactive)

### Assets Required
**None.** Use standard Material Icons throughout. All visualizations (waveforms, meters) are programmatically generated from audio input data.

### Accessibility
- All interactive elements minimum 48dp touch target
- Contrast ratio 4.5:1 for text
- Recording status announced via screen reader ("Recording started", "Recording stopped")
- Timer updates announced every 30 seconds during recording
- VoiceOver labels for all icons and controls