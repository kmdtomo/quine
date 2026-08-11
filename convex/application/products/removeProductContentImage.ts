import { ConvexError } from "convex/values";

import type { Doc, Id } from "../../_generated/dataModel";
import type { MutationCtx } from "../../_generated/server";
import { deleteProductStorageIfUnreferenced } from "./productAssets";
import { MAX_PRODUCT_CONTENT_IMAGES } from "./productAssetLimits";
import { requireProductEditor } from "./productAccess";
import { normalizeContent } from "./productInput";

const PRODUCT_CONTENT_IMAGE_ASSET_KEY_PATTERN = /^[A-Za-z0-9_-]{1,80}$/;
const PRODUCT_CONTENT_IMAGE_MARKDOWN_PATTERN =
  /^!\[[^\]\n]*\]\(quine-asset:([A-Za-z0-9_-]{1,80})\)\s*$/;

export async function removeProductContentImage(
  ctx: MutationCtx,
  user: Doc<"users">,
  productId: Id<"products">,
  assetKey: string,
): Promise<null> {
  if (!PRODUCT_CONTENT_IMAGE_ASSET_KEY_PATTERN.test(assetKey)) {
    throw new ConvexError({
      code: "INVALID_INPUT",
      message: "The content image key is invalid.",
    });
  }

  const product = await requireProductEditor(ctx, productId, user);
  const rows = await ctx.db
    .query("productAssets")
    .withIndex("by_product_kind_order", (q) =>
      q.eq("productId", product._id).eq("kind", "content_image"),
    )
    .take(MAX_PRODUCT_CONTENT_IMAGES + 1);
  const matchingRows = rows.filter((row) => row.assetKey === assetKey);
  if (matchingRows.length > 1) {
    throw new ConvexError({
      code: "INVALID_PRODUCT_ASSET",
      message: "The product has duplicate content image mappings.",
    });
  }

  const nextContent = normalizeContent(
    product.content
      .split("\n")
      .filter((line) => {
        const match = PRODUCT_CONTENT_IMAGE_MARKDOWN_PATTERN.exec(line);
        return match?.[1] !== assetKey;
      })
      .join("\n"),
  );
  if (nextContent !== product.content) {
    await ctx.db.patch("products", product._id, { content: nextContent });
  }

  const row = matchingRows[0];
  if (row !== undefined) {
    await ctx.db.delete("productAssets", row._id);
    await deleteProductStorageIfUnreferenced(ctx, row.storageId);
  }
  return null;
}
