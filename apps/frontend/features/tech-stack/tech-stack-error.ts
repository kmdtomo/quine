const TECH_STACK_ERROR_MESSAGES: Record<string, string> = {
  FORBIDDEN: "この操作を行う権限がありません。",
  GITHUB_ANALYSIS_NOT_FOUND:
    "この分析結果は利用できません。GitHubをもう一度接続してください。",
  GITHUB_ANALYSIS_NOT_RETRYABLE:
    "この分析は再実行できません。GitHubをもう一度接続してください。",
  GITHUB_ANALYSIS_REQUEST_FAILED:
    "GitHubリポジトリを分析できませんでした。もう一度お試しください。",
  GITHUB_APP_NOT_CONFIGURED: "GitHub Appが設定されていません。",
  GITHUB_INSTALLATION_NOT_FOUND:
    "確認済みのGitHub App連携が利用できません。",
  INVALID_YEARS: "経験年数は1から11までの整数で入力してください。",
  TECHNOLOGY_NOT_SELECTED: "この技術は選択されていません。",
  UNAUTHORIZED: "続行するにはログインしてください。",
  UNKNOWN_TECHNOLOGY: "対応している技術を選択してください。",
};

export function getTechStackErrorMessage(
  unknownError: unknown,
  fallback: string,
) {
  const code = readErrorCode(unknownError);
  return code === undefined
    ? fallback
    : TECH_STACK_ERROR_MESSAGES[code] ?? fallback;
}

export function getAnalysisErrorMessage(
  errorCode: string | undefined,
): string {
  return errorCode === undefined
    ? "GitHubリポジトリを分析できませんでした。もう一度お試しください。"
    : TECH_STACK_ERROR_MESSAGES[errorCode] ??
        "GitHubリポジトリを分析できませんでした。もう一度お試しください。";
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
