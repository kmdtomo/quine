import type { Doc } from "../../_generated/dataModel";
import type { QueryCtx } from "../../_generated/server";

export async function resolveProfileImage(
  ctx: QueryCtx,
  user: Doc<"users">,
): Promise<string | undefined> {
  if (user.profileImageStorageId === undefined) {
    return user.image;
  }

  return (await ctx.storage.getUrl(user.profileImageStorageId)) ?? user.image;
}
