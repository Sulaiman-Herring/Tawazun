import type { PageCategory, ReminderTheme } from "../types";

export interface KnownSiteProfile {
  category: PageCategory;
  themes: ReminderTheme[];
  purpose: string;
  reminderIds: string[];
}

export const SOCIAL_POST_REMINDER_IDS = [
  "speak-good-001", "careless-word-001", "no-insults-001", "no-mockery-001",
  "truthfulness-001", "anger-control-001", "argument-001",
  "unnecessary-dispute-001", "concealment-001", "avoid-suspicion-001",
  "gentle-conduct-001", "public-evil-001"
];

const profiles: Array<[RegExp, KnownSiteProfile]> = [
  [/(^|\.)x\.com$|(^|\.)twitter\.com$/, {
    category: "Social Media", themes: ["guarding_speech", "social_media", "patience"],
    purpose: "Public social posts and replies; emphasize mindful, truthful, restrained speech",
    reminderIds: SOCIAL_POST_REMINDER_IDS
  }],
  [/(^|\.)reddit\.com$/, {
    category: "Social Media", themes: ["guarding_speech", "social_media", "kindness"],
    purpose: "Community discussions and comments; emphasize respectful speech and avoiding arguments",
    reminderIds: SOCIAL_POST_REMINDER_IDS
  }],
  [/(^|\.)facebook\.com$|(^|\.)instagram\.com$|(^|\.)tiktok\.com$/, {
    category: "Social Media", themes: ["social_media", "modesty", "privacy"],
    purpose: "Social sharing; emphasize privacy, modesty, sincerity, and careful speech",
    reminderIds: [
      "speak-good-001", "concealment-001", "no-spying-001", "public-evil-001",
      "showing-off-001", "comparison-001", "modesty-002", "envy-protection-001"
    ]
  }],
  [/(^|\.)linkedin\.com$/, {
    category: "Social Media", themes: ["honesty", "humility", "intentions"],
    purpose: "Professional networking; emphasize honesty, humility, intention, and measured praise",
    reminderIds: [
      "truthfulness-001", "arrogance-001", "showing-off-001",
      "measured-praise-001", "speak-good-001", "hearts-deeds-001"
    ]
  }],
  [/(^|\.)youtube\.com$|(^|\.)netflix\.com$|(^|\.)spotify\.com$/, {
    category: "Entertainment", themes: ["moderation", "stewardship", "intentions"],
    purpose: "Streaming entertainment; emphasize balanced use of time and attention",
    reminderIds: [
      "time-health-001", "rights-balance-001", "balanced-worship-001",
      "discipline-001", "world-test-001", "temporary-life-001",
      "companionship-001", "blind-imitation-001", "measured-praise-001"
    ]
  }],
  [/(^|\.)amazon\.[a-z.]+$|(^|\.)ebay\.com$|(^|\.)etsy\.com$|(^|\.)walmart\.com$/, {
    category: "Shopping", themes: ["moderation", "gratitude", "stewardship"],
    purpose: "Online shopping; emphasize contentment, avoiding excess, and honest trade",
    reminderIds: [
      "contentment-001", "inner-wealth-001", "honest-trade-001",
      "fair-commerce-001", "comparison-001", "blessing-accountability-001",
      "sufficient-provision-001", "clothing-pride-001"
    ]
  }],
  [/(^|\.)wikipedia\.org$|(^|\.)khanacademy\.org$|(^|\.)coursera\.org$|(^|\.)udemy\.com$/, {
    category: "Education", themes: ["seeking_knowledge", "intentions", "sincerity"],
    purpose: "Learning and reference; emphasize beneficial knowledge, intention, humility, and patience",
    reminderIds: [
      "intentions-001", "learning-patience-001", "beneficial-knowledge-001",
      "path-knowledge-001", "teaching-balance-001", "convey-knowledge-001",
      "asking-questions-001", "consistency-001"
    ]
  }],
  [/(^|\.)github\.com$|(^|\.)gitlab\.com$|(^|\.)notion\.so$|(^|\.)docs\.google\.com$/, {
    category: "Productivity", themes: ["intentions", "stewardship", "honesty"],
    purpose: "Creating and organizing work; emphasize intention, time, consistency, and responsibility",
    reminderIds: [
      "intentions-001", "consistency-001", "time-health-001",
      "rights-balance-001", "attention-001", "beneficial-effort-001",
      "guardianship-001", "honor-agreements-001"
    ]
  }],
  [/(^|\.)cnn\.com$|(^|\.)bbc\.(com|co\.uk)$|(^|\.)reuters\.com$|(^|\.)apnews\.com$/, {
    category: "News", themes: ["honesty", "justice", "guarding_speech"],
    purpose: "News and current events; emphasize verification and restraint before sharing",
    reminderIds: [
      "false-attribution-001", "truthfulness-001", "clarity-001",
      "careless-word-001", "avoid-suspicion-001", "confusion-001",
      "truth-destiny-001", "loyalty-truth-001"
    ]
  }]
];

export function getKnownSiteProfile(hostname: string): KnownSiteProfile | undefined {
  const host = hostname.toLowerCase();
  return profiles.find(([pattern]) => pattern.test(host))?.[1];
}
