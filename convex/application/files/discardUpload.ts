import { ConvexError } from "convex/values";

import type { Id } from "../../_generated/dataModel";
import type { MutationCtx } from "../../_generated/server";
import type { UploadIntentPurpose } from "../../lib/uploadIntents";

type DiscardUploadArgs = {
  purpose: UploadIntentPurpose;
  storageId: Id<"_storage">;
  userId: Id<"users">;
};

export async function discardUpload(
  ctx: MutationCtx,
  args: DiscardUploadArgs,
): Promise<null> {
  const [uploadIntent, duplicateUploadIntent] = await ctx.db
    .query("uploadIntents")
    .withIndex("by_storage", (q) => q.eq("storageId", args.storageId))
    .take(2);
  if (uploadIntent === undefined) {
    return null;
  }
  if (
    duplicateUploadIntent !== undefined ||
    uploadIntent.userId !== args.userId
  ) {
    throw new ConvexError({ code: "UPLOAD_INTENT_NOT_FOUND" });
  }
  if (uploadIntent.purpose !== args.purpose) {
    throw new ConvexError({ code: "UPLOAD_INTENT_PURPOSE_MISMATCH" });
  }
  if (uploadIntent.status !== "uploaded") {
    throw new ConvexError({ code: "UPLOAD_INTENT_ALREADY_CONSUMED" });
  }

  const metadata = await ctx.db.system.get("_storage", args.storageId);
  if (metadata !== null) {
    await ctx.storage.delete(args.storageId);
  }
  await ctx.db.delete("uploadIntents", uploadIntent._id);
  return null;
}
