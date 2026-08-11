import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .max(2048, "URLは2,048文字以内で入力してください。")
  .refine(
    (value) => value.length === 0 || URL.canParse(value),
    "正しいURLを入力してください。",
  );

export const productEditFormSchema = z.object({
  content: z
    .string()
    .trim()
    .max(4000, "内容は4,000文字以内で入力してください。"),
  githubUrl: optionalUrl,
  isPublic: z.boolean(),
  name: z
    .string()
    .trim()
    .min(1, "プロダクト名を入力してください。")
    .max(80, "プロダクト名は80文字以内で入力してください。"),
  productUrl: optionalUrl,
  projectType: z.enum(["personal", "work", "open_source"]),
  roles: z
    .array(z.string().trim().min(1).max(48))
    .max(8, "Roleは8個まで選択できます。"),
  tagline: z
    .string()
    .trim()
    .min(1, "Taglineを入力してください。")
    .max(140, "Taglineは140文字以内で入力してください。"),
  teamSize: z.union([
    z.literal(""),
    z.enum(["solo", "2-5", "6-10", "11-30", "31+"]),
  ]),
  technologyKeys: z.array(z.string().min(1)).max(40),
});

export type ProductEditFormValues = z.infer<typeof productEditFormSchema>;
