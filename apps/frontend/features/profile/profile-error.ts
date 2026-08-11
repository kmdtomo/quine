import { ConvexError } from "convex/values";

export function getProfileErrorMessage(error: unknown): string {
  switch (readConvexErrorCode(error)) {
    case "PROFILE_NAME_REQUIRED":
      return "表示名を入力してください。";
    case "PROFILE_NAME_TOO_LONG":
      return "表示名は80文字以内で入力してください。";
    case "PROFILE_ROLE_REQUIRED":
      return "Roleを入力してください。";
    case "PROFILE_ROLE_TOO_LONG":
      return "Roleは80文字以内で入力してください。";
    case "PROFILE_COMPANY_REQUIRED":
      return "Companyを入力してください。";
    case "PROFILE_COMPANY_TOO_LONG":
      return "Companyは100文字以内で入力してください。";
    case "PROFILE_BIO_TOO_LONG":
      return "Bioは120文字以内で入力してください。";
    case "PROFILE_FILE_TOO_LARGE":
      return "画像は6MB以下にしてください。";
    case "PROFILE_INVALID_FILE_TYPE":
      return "JPEG、PNG、WebP、GIF形式の画像を選択してください。";
    case "PROFILE_FILE_NOT_FOUND":
      return "アップロードした画像の有効期限が切れました。もう一度選択してください。";
    case "PROFILE_INVALID_BANNER":
      return "用意された画像からバナーを選択してください。";
    case "PROFILE_TOO_MANY_SOCIAL_LINKS":
      return "ソーシャルリンクは4件まで追加できます。";
    case "PROFILE_INVALID_SOCIAL_PLATFORM":
      return "対応しているソーシャルサービスを選択してください。";
    case "PROFILE_INVALID_SOCIAL_URL":
      return "正しいhttpまたはhttpsのURLを入力してください。";
    default:
      return "プロフィールを保存できませんでした。";
  }
}

export function getProductErrorMessage(error: unknown): string {
  void error;
  return "プロダクトを作成できませんでした。";
}

export function getConnectionErrorMessage(error: unknown): string {
  void error;
  return "つながりを追加できませんでした。";
}

function readConvexErrorCode(error: unknown): string | null {
  if (
    !(error instanceof ConvexError) ||
    typeof error.data !== "object" ||
    error.data === null ||
    !("code" in error.data) ||
    typeof error.data.code !== "string"
  ) {
    return null;
  }
  return error.data.code;
}
