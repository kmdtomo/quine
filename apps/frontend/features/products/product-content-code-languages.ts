export const productContentCodeLanguageOptions = [
  { label: "Plain Text", value: "plain" },
  { label: "C", value: "c" },
  { label: "C++", value: "cpp" },
  { label: "CSS", value: "css" },
  { label: "Go", value: "go" },
  { label: "HTML", value: "html" },
  { label: "Java", value: "java" },
  { label: "JavaScript", value: "javascript" },
  { label: "Markdown", value: "markdown" },
  { label: "Objective-C", value: "objectivec" },
  { label: "PowerShell", value: "powershell" },
  { label: "Python", value: "python" },
  { label: "Rust", value: "rust" },
  { label: "SQL", value: "sql" },
  { label: "Swift", value: "swift" },
  { label: "TypeScript", value: "typescript" },
  { label: "XML", value: "xml" },
] as const;

export const PRODUCT_CONTENT_PLAIN_TEXT_LANGUAGE = "plain";

const PRODUCT_CONTENT_CODE_LANGUAGE_ALIASES: Record<string, string> = {
  golang: "go",
  js: "javascript",
  md: "markdown",
  objc: "objectivec",
  plaintext: PRODUCT_CONTENT_PLAIN_TEXT_LANGUAGE,
  py: "python",
  text: PRODUCT_CONTENT_PLAIN_TEXT_LANGUAGE,
  ts: "typescript",
};

export function normalizeProductContentCodeLanguage(language: string): string {
  const normalizedLanguage = language.trim().toLowerCase();
  return (
    PRODUCT_CONTENT_CODE_LANGUAGE_ALIASES[normalizedLanguage] ??
    normalizedLanguage
  );
}
