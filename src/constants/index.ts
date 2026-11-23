import { StyleSheet } from "react-native";

export const PURPLE = "#4A35D7";
// Replace this constant with your backend response later.
export const RECENT_CAPTION = {
  id: "sample-gym-progress",
  title: "Gym Progress",
  platform: "Instagram",
  date: "Today",
  text: "Still showing up. Still getting stronger...",
};
export const WRITING_STYLE = ["Casual", "Short", "Minimal emojis"];

export const TOPICS = [
  "Fitness",
  "Travel",
  "Food",
  "Lifestyle",
  "Business",
  "Fashion",
  "Personal",
  "Other",
];
export const TONES = [
  "Casual",
  "Motivational",
  "Funny",
  "Professional",
  "Storytelling",
  "Minimal",
];
export const GOALS = [
  {
    title: "Get engagement",
    description: "Start conversations and get comments.",
  },
  {
    title: "Build my brand",
    description: "Make the post feel authentic & trusted.",
  },
  {
    title: "Promote something",
    description: "Focus on a product, service, or offer.",
  },
  {
    title: "Share a moment",
    description: "Keep it natural, light, and personal.",
  },
];
export const PLATFORMS = [
  { short: "IG", name: "Instagram" },
  { short: "FB", name: "Facebook" },
  { short: "IN", name: "LinkedIn" },
  { short: "X", name: "X / Twitter" },
];

export const DEFAULT_DETAILS = {
  topic: "Fitness",
  goal: "Get engagement",
  platform: "Instagram",
  tone: "Casual",
  language: "English",
};
export const SAMPLE_CAPTIONS = [
  {
    title: "Storytelling",
    text: "Some days you don’t feel like showing up. Those are usually the days that matter most. Still working, still learning, still getting stronger.",
  },
  {
    title: "Engagement",
    text: "Progress isn’t always about the biggest change. What’s one goal you’re currently working toward?",
  },
  {
    title: "Short & bold",
    text: "Still showing up. Still getting stronger. 💪",
  },
];

export const ACTIVE_COLOR = "#4A35D7";
export const INACTIVE_COLOR = "#8A8793";

export const TAB_STYLES = StyleSheet.create({
  tabBar: {
    height: 64,
    paddingTop: 8,
    paddingBottom: 7,
    backgroundColor: "#FFFFFF",
    borderTopColor: "#EEEAF1",
    borderTopWidth: 1,
    elevation: 0,
  },
  tabItem: {
    paddingVertical: 2,
  },
  createButton: {
    width: 34,
    height: 34,
    marginTop: -12,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 17,
    backgroundColor: ACTIVE_COLOR,
    shadowColor: ACTIVE_COLOR,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 5,
  },
  labelContainer: {
    minHeight: 23,
    alignItems: "center",
  },
  label: {
    color: INACTIVE_COLOR,
    fontSize: 11,
    fontWeight: "600",
  },
  activeLabel: {
    color: ACTIVE_COLOR,
  },
  activeDot: {
    width: 5,
    height: 5,
    marginTop: 4,
    borderRadius: 3,
    backgroundColor: ACTIVE_COLOR,
  },
});

export const EDIT_CAPTION_STYLES = StyleSheet.create({
  screen: { flex: 1, padding: 20, backgroundColor: "#FAF8FC" },
  link: { color: "#4A35D7", fontSize: 14, paddingVertical: 12 },
  title: {
    color: "#182033",
    fontSize: 24,
    fontWeight: "700",
    marginVertical: 20,
  },
  input: {
    backgroundColor: "white",
    borderColor: "#E5DFF4",
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    minHeight: 180,
    fontSize: 16,
    lineHeight: 24,
    color: "#253047",
  },
  note: { color: "#75849D", fontSize: 12, lineHeight: 18, marginTop: 12 },
});

// Create flow choices and preview settings.
export const LANGUAGES = ["English", "Urdu (اردو)", "Roman Urdu"];
export const CREATE_STEPS = ["Content", "Details", "Generate"];
export const GENERATION_STAGES = [
  "Understanding your photo",
  "Understanding your goal",
  "Matching your tone",
  "Writing your captions…",
];
export const PREVIEW_GENERATION_DELAY_MS = 2200;
export const BYTES_PER_MB = 1024 * 1024;
export const MAX_PHOTO_SIZE_MB = 10;
export const MAX_PHOTO_SIZE_BYTES = MAX_PHOTO_SIZE_MB * BYTES_PER_MB;

// Sample History metadata; caption text comes from the existing dummy captions.
export const HISTORY_FILTERS = ["All", "Favorites", "Instagram", "LinkedIn"];

// Local writing preferences until the profile backend is connected.
export const DEFAULT_WRITING_PROFILE = {
  tone: "Casual",
  length: "Short",
  emoji: "Minimal",
  voice: "Natural & authentic",
};
export const WRITING_PROFILE_FIELDS = [
  {
    key: "tone",
    label: "Tone",
    options: ["Casual", "Professional", "Motivational", "Funny"],
    icon: {
      ios: "face.smiling",
      android: "sentiment_satisfied",
      web: "sentiment_satisfied",
    },
  },
  {
    key: "length",
    label: "Length",
    options: ["Short", "Medium", "Long"],
    icon: { ios: "ruler", android: "straighten", web: "straighten" },
  },
  {
    key: "emoji",
    label: "Emoji usage",
    options: ["None", "Minimal", "Expressive"],
    icon: {
      ios: "face.smiling",
      android: "sentiment_satisfied",
      web: "sentiment_satisfied",
    },
  },
  {
    key: "voice",
    label: "Writing voice",
    options: ["Natural & authentic", "Bold & confident", "Warm & friendly"],
    icon: {
      ios: "person.wave.2",
      android: "record_voice_over",
      web: "record_voice_over",
    },
  },
] as const;
export const HISTORY_CAPTIONS = [
  {
    id: "history-1",
    title: "Gym Progress",
    platform: "Instagram",
    date: "Sep 28",
    tone: "Motivational",
    text: SAMPLE_CAPTIONS[0].text,
    favorite: true,
  },
  {
    id: "history-2",
    title: "BashForge Launch",
    platform: "LinkedIn",
    date: "Sep 27",
    tone: "Thought Leadership",
    text: SAMPLE_CAPTIONS[1].text,
    favorite: false,
  },
  {
    id: "history-3",
    title: "Morning Rituals",
    platform: "Instagram",
    date: "Sep 25",
    tone: "Reflective",
    text: SAMPLE_CAPTIONS[2].text,
    favorite: true,
  },
];
