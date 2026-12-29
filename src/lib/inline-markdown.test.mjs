import assert from "node:assert/strict";
import test from "node:test";
import { renderInlineMarkdown, stripInlineMarkdown } from "./inline-markdown.ts";

const rendered = [
  ["bold", "a **big** idea", "a <strong>big</strong> idea"],
  ["italic with underscores", "the game _Fallout_, among", "the game <em>Fallout</em>, among"],
  ["italic with asterisks", "an *old* one", "an <em>old</em> one"],
  ["bold and italic together", "***both***", "<strong><em>both</em></strong>"],
  ["italic inside bold", "**a _b_ c**", "<strong>a <em>b</em> c</strong>"],
  ["bold inside italic", "_a **b** c_", "<em>a <strong>b</strong> c</em>"],
  ["several marks on one line", "**a** and **b**", "<strong>a</strong> and <strong>b</strong>"],
  ["accented letters", "_Cáceres_ **ñ**", "<em>Cáceres</em> <strong>ñ</strong>"],
  ["underscores inside words", "snake_case_name", "snake_case_name"],
  ["asterisks as operators", "2 * 3 * 4 and 2*3*4", "2 * 3 * 4 and 2*3*4"],
  ["unclosed marks", "**open and _open", "**open and _open"],
  ["marks split across lines", "**a\nb**", "**a\nb**"],
  ["line breaks", "a\n\nb", "a\n\nb"],
  ["HTML is escaped", '**<img src="x">** & co', "<strong>&lt;img src=&quot;x&quot;&gt;</strong> &amp; co"],
];

for (const [name, input, expected] of rendered) {
  test(`renderInlineMarkdown: ${name}`, () => {
    assert.equal(renderInlineMarkdown(input), expected);
  });
}

test("stripInlineMarkdown removes marks and keeps the text unescaped", () => {
  assert.equal(
    stripInlineMarkdown("**a _b_** & snake_case"),
    "a b & snake_case",
  );
});
