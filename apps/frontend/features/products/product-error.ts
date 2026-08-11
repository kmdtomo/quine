const PRODUCT_ERROR_MESSAGES: Record<string, string> = {
  ACTIVE_RUN_EXISTS: "別のProduct AIリクエストを処理中です。",
  ATTACHMENT_NOT_FOUND: "アップロードした添付画像が見つかりません。",
  ATTACHMENT_TOO_LARGE: "アップロードした画像のサイズが大きすぎます。",
  CONTENT_IMAGE_NOT_FOUND:
    "Content内の画像が見つかりません。画像を追加し直してください。",
  DRAFT_ALREADY_SAVED:
    "この下書きはすでに保存されています。既存のプロダクトを開いて編集してください。",
  DRAFT_CONTEXT_CONFLICT:
    "この下書きは別のプロダクト情報に紐づいています。再読み込みしてからやり直してください。",
  DRAFT_TOO_LARGE: "この下書きは履歴が多すぎるため、安全に添付できません。",
  FILE_NOT_FOUND: "アップロードした画像が見つかりません。",
  FILE_NOT_OWNED: "この画像は、このプロダクトでは使用できません。",
  FILE_TOO_LARGE: "アップロードした画像のサイズが大きすぎます。",
  FORBIDDEN: "この操作を行う権限がありません。",
  INVALID_DRAFT_KEY: "プロダクトの下書きが無効です。再読み込みしてからやり直してください。",
  INVALID_FILE_TYPE: "対応している画像ファイルを選択してください。",
  INVALID_INPUT: "入力内容を確認して、もう一度お試しください。",
  INVALID_PRODUCT_ASSET:
    "Content内の画像情報が壊れています。再読み込みしてからやり直してください。",
  PRODUCT_ASSET_IN_USE: "この画像は別の場所ですでに使用されています。",
  PRODUCT_NOT_FOUND: "プロダクトが見つかりません。",
  PROPOSAL_ALREADY_RESOLVED: "この提案はすでに処理されています。",
  PROPOSAL_NOT_FOUND: "提案が見つかりません。",
  RUN_NOT_RETRYABLE: "このProduct AIリクエストは再実行できません。",
  SLUG_CONFLICT: "同じ名前のプロダクトがすでに存在します。",
  TOO_MANY_ATTACHMENTS: "選択できる添付ファイル数を超えています。",
  TOO_MANY_FILES: "選択できる画像数を超えています。",
  UNAUTHORIZED: "続行するにはログインしてください。",
  UNSUPPORTED_ATTACHMENT: "添付できるのは画像ファイルだけです。",
};

export function getProductErrorMessage(
  unknownError: unknown,
  fallback: string,
) {
  const code = readErrorCode(unknownError);
  return code === undefined ? fallback : PRODUCT_ERROR_MESSAGES[code] ?? fallback;
}

function readErrorCode(value: unknown): string | undefined {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }
  if ("code" in value && typeof value.code === "string") {
    return value.code;
  }
  if ("data" in value) {
    return readErrorCode(value.data);
  }
  return undefined;
}
