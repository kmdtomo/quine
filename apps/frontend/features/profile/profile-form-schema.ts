import { z } from "zod";

import { profileBannerGalleryPaths } from "@data/profile-banner-gallery";

export type ProfileSocialPlatform =
  | "facebook"
  | "github"
  | "instagram"
  | "linkedin"
  | "website"
  | "x"
  | "youtube";

export const profileSocialPlatforms: readonly ProfileSocialPlatform[] = [
  "facebook",
  "github",
  "instagram",
  "linkedin",
  "website",
  "x",
  "youtube",
];

export const profileSocialLinkSchema = z.object({
  platform: z.enum(
    [
      "facebook",
      "github",
      "instagram",
      "linkedin",
      "website",
      "x",
      "youtube",
    ],
    {
      error: "対応しているソーシャルサービスを選択してください。",
    },
  ),
  url: z
    .string()
    .trim()
    .max(2_048, "ソーシャルリンクが長すぎます。")
    .refine(isSafeHttpUrl, "正しいhttpまたはhttpsのURLを入力してください。"),
});

export const profileBannerGallerySchema = z.enum(
  profileBannerGalleryPaths,
  {
    error: "用意された画像からバナーを選択してください。",
  },
);

export const profileFormSchema = z
  .object({
    banner: profileBannerGallerySchema.optional(),
    bio: z.string().trim().max(120, "Bioは120文字以内で入力してください。"),
    company: z
      .string()
      .trim()
      .min(1, "Companyを入力してください。")
      .max(100, "Companyは100文字以内で入力してください。"),
    name: z
      .string()
      .trim()
      .min(1, "表示名を入力してください。")
      .max(80, "表示名は80文字以内で入力してください。"),
    role: z
      .string()
      .trim()
      .min(1, "Roleを入力してください。")
      .max(80, "Roleは80文字以内で入力してください。"),
    socialLinks: z
      .array(profileSocialLinkSchema)
      .max(4, "ソーシャルリンクは4件まで追加できます。"),
  })
  .superRefine((value, ctx) => {
    const platforms = new Set<string>();
    for (const [index, link] of value.socialLinks.entries()) {
      if (platforms.has(link.platform)) {
        ctx.addIssue({
          code: "custom",
          message: "同じソーシャルサービスは1件だけ追加できます。",
          path: ["socialLinks", index, "platform"],
        });
      }
      platforms.add(link.platform);
    }
  });

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
export type ProfileSocialLink = z.infer<typeof profileSocialLinkSchema>;
function isSafeHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      (url.protocol === "http:" || url.protocol === "https:") &&
      url.username.length === 0 &&
      url.password.length === 0
    );
  } catch {
    return false;
  }
}
