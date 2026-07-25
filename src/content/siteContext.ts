import type { PageCategory, ReminderTheme } from "../types";

export interface KnownSiteProfile {
  category: PageCategory;
  themes: ReminderTheme[];
  purpose: string;
}

const profiles: Array<[RegExp, KnownSiteProfile]> = [
  [/(^|\.)x\.com$|(^|\.)twitter\.com$/, {
    category: "Social Media", themes: ["guarding_speech", "social_media", "patience"],
    purpose: "Public social posts, replies, and current discussion"
  }],
  [/(^|\.)reddit\.com$/, {
    category: "Social Media", themes: ["guarding_speech", "social_media", "kindness"],
    purpose: "Community discussions, posts, and comments"
  }],
  [/(^|\.)facebook\.com$|(^|\.)instagram\.com$|(^|\.)tiktok\.com$/, {
    category: "Social Media", themes: ["social_media", "modesty", "privacy"],
    purpose: "Social sharing and public interaction"
  }],
  [/(^|\.)linkedin\.com$/, {
    category: "Social Media", themes: ["honesty", "humility", "intentions"],
    purpose: "Professional networking and public professional posts"
  }],
  [/(^|\.)youtube\.com$|(^|\.)netflix\.com$|(^|\.)spotify\.com$/, {
    category: "Entertainment", themes: ["moderation", "stewardship", "intentions"],
    purpose: "Video, music, or streaming entertainment"
  }],
  [/(^|\.)amazon\.[a-z.]+$|(^|\.)ebay\.com$|(^|\.)etsy\.com$|(^|\.)walmart\.com$/, {
    category: "Shopping", themes: ["moderation", "gratitude", "stewardship"],
    purpose: "Online shopping and product browsing"
  }],
  [/(^|\.)wikipedia\.org$|(^|\.)khanacademy\.org$|(^|\.)coursera\.org$|(^|\.)udemy\.com$/, {
    category: "Education", themes: ["seeking_knowledge", "intentions", "sincerity"],
    purpose: "Learning, reference, and educational material"
  }],
  [/(^|\.)github\.com$|(^|\.)gitlab\.com$|(^|\.)notion\.so$|(^|\.)docs\.google\.com$/, {
    category: "Productivity", themes: ["intentions", "stewardship", "honesty"],
    purpose: "Creating, collaborating, or organizing work"
  }],
  [/(^|\.)cnn\.com$|(^|\.)bbc\.(com|co\.uk)$|(^|\.)reuters\.com$|(^|\.)apnews\.com$/, {
    category: "News", themes: ["honesty", "justice", "guarding_speech"],
    purpose: "News reporting and current events"
  }]
];

export function getKnownSiteProfile(hostname: string): KnownSiteProfile | undefined {
  const host = hostname.toLowerCase();
  return profiles.find(([pattern]) => pattern.test(host))?.[1];
}
