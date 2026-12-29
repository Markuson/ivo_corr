/**
 * Minimal inline formatting for CMS text: **bold**, _italic_ and *italic*.
 * Marks must open and close on the same line. Anything else stays literal.
 */

const BOLD = /\*\*(?=\S)(.+?)(?<=\S)\*\*(?!\*)/g;
// Underscores and asterisks inside words (snake_case, 2*3*4) are not marks.
const ITALIC_UNDERSCORE =
  /(?<![\p{L}\p{N}_])_(?=\S)([^_\n]+?)(?<=\S)_(?![\p{L}\p{N}_])/gu;
const ITALIC_ASTERISK =
  /(?<![\p{L}\p{N}*])\*(?=[^\s*])([^*\n]+?)(?<=\S)\*(?![\p{L}\p{N}*])/gu;

function replaceMarks(text: string, bold: string, italic: string): string {
  return text
    .replace(BOLD, bold)
    .replace(ITALIC_UNDERSCORE, italic)
    .replace(ITALIC_ASTERISK, italic);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Returns safe HTML: the text is escaped before the marks become tags. */
export function renderInlineMarkdown(text: string): string {
  return replaceMarks(
    escapeHtml(text),
    "<strong>$1</strong>",
    "<em>$1</em>",
  );
}

/** Returns the text without marks, for meta tags and structured data. */
export function stripInlineMarkdown(text: string): string {
  return replaceMarks(text, "$1", "$1");
}
