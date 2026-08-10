import type { EditorThemeClasses, Klass, LexicalNode } from "lexical";

import { CodeHighlightNode, CodeNode } from "@lexical/code";
import { LinkNode } from "@lexical/link";
import { ListItemNode, ListNode } from "@lexical/list";
import { TRANSFORMERS } from "@lexical/markdown";
import { HeadingNode, QuoteNode } from "@lexical/rich-text";

export const productContentEditorNodes: Array<Klass<LexicalNode>> = [
  CodeHighlightNode,
  CodeNode,
  HeadingNode,
  LinkNode,
  ListItemNode,
  ListNode,
  QuoteNode,
];

export const productContentMarkdownTransformers = TRANSFORMERS;

export const productContentEditorTheme: EditorThemeClasses = {
  code:
    "relative my-4 block min-h-24 overflow-x-auto rounded-[10px] bg-white/[0.055] px-[22px] pt-12 pb-6 font-mono text-[13.6px] leading-[1.5] whitespace-pre text-[#D8D8D8] outline-none [tab-size:2] selection:bg-[#3A7A5D]/55",
  codeHighlight: {
    atrule: "text-[#C792EA]",
    attr: "text-[#D19A66]",
    boolean: "text-[#D19A66]",
    builtin: "text-[#56B6C2]",
    cdata: "text-[#707784]",
    char: "text-[#98C379]",
    class: "text-[#E5C07B]",
    "class-name": "text-[#E5C07B]",
    comment: "text-[#707784] italic",
    constant: "text-[#D19A66]",
    deleted: "text-[#E06C75]",
    doctype: "text-[#707784]",
    entity: "text-[#D19A66]",
    function: "text-[#E06C75]",
    important: "text-[#C678DD]",
    inserted: "text-[#98C379]",
    keyword: "text-[#61AFEF]",
    namespace: "text-[#56B6C2]",
    number: "text-[#D19A66]",
    operator: "text-[#D19A66]",
    parameter: "text-[#D8D8D8]",
    prolog: "text-[#707784]",
    property: "text-[#E5C07B]",
    punctuation: "text-[#8B9098]",
    regex: "text-[#C678DD]",
    selector: "text-[#E06C75]",
    string: "text-[#98C379]",
    symbol: "text-[#D19A66]",
    tag: "text-[#61AFEF]",
    url: "text-[#56B6C2] underline",
    variable: "text-[#D8D8D8]",
  },
  heading: {
    h1: "mt-7 mb-2 text-[30px] leading-[1.3] font-semibold text-white first:mt-0",
    h2: "mt-6 mb-2 text-[24px] leading-[1.35] font-semibold text-white first:mt-0",
    h3: "mt-5 mb-1.5 text-[20px] leading-7 font-semibold text-white first:mt-0",
  },
  link: "cursor-pointer text-[#39D98A] underline decoration-[#39D98A]/50 underline-offset-2",
  list: {
    checklist: "my-1 list-none pl-0",
    listitem: "relative min-h-7 py-0.5",
    listitemChecked:
      "relative min-h-7 py-0.5 pl-7 text-[#777777] line-through before:absolute before:top-1 before:left-0 before:grid before:size-5 before:place-items-center before:rounded before:bg-[#27C77B] before:text-[12px] before:text-[#07120D] before:content-['✓']",
    listitemUnchecked:
      "relative min-h-7 py-0.5 pl-7 before:absolute before:top-1 before:left-0 before:size-5 before:rounded before:border before:border-white/25 before:bg-[#171717]",
    nested: {
      listitem: "list-none",
    },
    ol: "my-1 list-decimal space-y-0 pl-7 marker:text-[#9A9A9A]",
    ul: "my-1 list-disc space-y-0 pl-7 marker:text-[#9A9A9A]",
  },
  paragraph:
    "relative min-h-7 py-0.5 text-[16px] leading-6 text-[#E7E7E7] data-[empty-paragraph-hint]:before:pointer-events-none data-[empty-paragraph-hint]:before:absolute data-[empty-paragraph-hint]:before:top-0.5 data-[empty-paragraph-hint]:before:left-0 data-[empty-paragraph-hint]:before:whitespace-nowrap data-[empty-paragraph-hint]:before:text-[#5C5C5C] data-[empty-paragraph-hint]:before:content-[attr(data-empty-paragraph-hint)]",
  quote:
    "my-3 border-l-2 border-[#39D98A]/70 pl-4 text-[16px] leading-7 text-[#CFCFCF]",
  text: {
    bold: "font-semibold text-white",
    code: "rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[0.9em] text-[#A7F3D0]",
    italic: "italic",
    strikethrough: "line-through",
  },
};
