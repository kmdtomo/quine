export const productContentTextColors = [
  { key: "red", label: "赤", value: "#FF7B86" },
  { key: "orange", label: "オレンジ", value: "#FFAD66" },
  { key: "yellow", label: "黄", value: "#F3D66B" },
  { key: "green", label: "緑", value: "#63D99A" },
  { key: "blue", label: "青", value: "#70B7FF" },
  { key: "purple", label: "紫", value: "#C69BFF" },
] as const;

export type ProductContentTextColorKey =
  (typeof productContentTextColors)[number]["key"];

export function getProductContentTextColorByKey(
  key: string,
) {
  return productContentTextColors.find((color) => color.key === key) ?? null;
}

export function getProductContentTextColorByValue(
  value: string,
) {
  const normalizedValue = value.trim().toLowerCase();
  return (
    productContentTextColors.find(
      (color) => color.value.toLowerCase() === normalizedValue,
    ) ?? null
  );
}

export function stripProductContentTextColorMarkup(value: string) {
  return value.replace(
    /<span data-quine-color="(?:red|orange|yellow|green|blue|purple)" data-quine-format="[^"]*" style="color:#[A-Fa-f0-9]{6}">([\s\S]*?)<\/span>/g,
    (_match, content: string) =>
      decodeProductContentTextColorHtml(
        content.replace(/<\/?(?:code|em|mark|s|strong)>/g, ""),
      ),
  );
}

export function decodeProductContentTextColorHtml(value: string) {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}
