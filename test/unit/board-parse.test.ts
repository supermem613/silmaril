import { strict as assert } from "node:assert";
import { describe, it } from "node:test";
import { parseBoard } from "../../src/pipeline/parse.js";

describe("parseBoard", () => {
  it("defaults to presentation and accepts explicit output types", () => {
    assert.equal(parseBoard("# Deck\n\n## First\n\nBody").type, "presentation");
    assert.equal(parseBoard([
      "# Deck",
      "",
      ":::silmaril document",
      ":::",
      "",
      "## First",
      "Body",
    ].join("\n")).type, "document");
    assert.equal(parseBoard([
      "# Deck",
      "",
      ":::silmaril presentation",
      ":::",
      "",
      "## First",
      "Body",
    ].join("\n")).type, "presentation");
  });

  it("rejects invalid Silmaril output directives", () => {
    assert.throws(
      () => parseBoard("# Deck\n\n:::silmaril\n:::\n\n## First"),
      /silmaril type is required/,
    );
    assert.throws(
      () => parseBoard("# Deck\n\n:::silmaril poster\n:::\n\n## First"),
      /unknown silmaril type: poster/,
    );
    assert.throws(
      () => parseBoard("# Deck\n\n:::silmaril document\n\n## First"),
      /unterminated silmaril document directive/,
    );
    assert.throws(
      () => parseBoard("# Deck\n\n:::silmaril document\n:::\n\n:::silmaril presentation\n:::\n\n## First"),
      /duplicate silmaril directive/,
    );
  });

  it("maps the document title and ordered slide headings", () => {
    const board = parseBoard([
      "# Board Title",
      "",
      "## First Slide",
      "",
      "Paragraph",
      "",
      "```ts",
      "## Not a slide",
      "```",
      "",
      "## Same Name",
      "Second body",
      "",
      "## Same Name",
      "Third body",
    ].join("\n"));

    assert.equal(board.title, "Board Title");
    assert.deepEqual(
      board.slides.map(({ id, title }) => ({ id, title })),
      [
        { id: "first-slide", title: "First Slide" },
        { id: "same-name", title: "Same Name" },
        { id: "same-name-2", title: "Same Name" },
      ],
    );
    assert.match(board.slides[0].body, /## Not a slide/);
  });

  it("uses the filename when the document has no title", () => {
    assert.equal(parseBoard("## Intro\nBody", "system-design").title, "system-design");
  });

  it("reads only the first paragraph after the deck title as a plain-text subtitle", () => {
    const board = parseBoard([
      "# Architecture review",
      "",
      "Request paths, **storage**,",
      "and recovery",
      "",
      "Other preamble text",
      "",
      "## Request path",
      "",
      "Slide body",
    ].join("\r\n"));

    assert.equal(board.subtitle, "Request paths, **storage**,\nand recovery");
  });

  it("parses title-only and subtitle section slides", () => {
    const board = parseBoard([
      "# Architecture review",
      "",
      "## Architecture",
      ":::section",
      ":::",
      "",
      "## Architecture",
      ":::section",
      "Paths, storage, and recovery",
      ":::",
      "",
      "## Request path",
      "",
      "Slide body",
    ].join("\n"));

    assert.deepEqual(
      board.slides.map(({ kind, title, subtitle, body }) => ({ kind, title, subtitle, body })),
      [
        { kind: "section", title: "Architecture", subtitle: undefined, body: "" },
        { kind: "section", title: "Architecture", subtitle: "Paths, storage, and recovery", body: "" },
        { kind: "content", title: "Request path", subtitle: undefined, body: "\nSlide body" },
      ],
    );
  });

  it("rejects malformed section slide blocks", () => {
    assert.throws(
      () => parseBoard("## Architecture\n:::section\nPaths, storage, and recovery"),
      /unterminated section block/,
    );
    assert.throws(
      () => parseBoard("## Architecture\n:::section\nPaths, storage, and recovery\n:::\nSlide body"),
      /section block must be the entire slide body/,
    );
  });

  it("parses deck-wide footer blocks from the title preamble", () => {
    const board = parseBoard([
      "# Architecture review",
      "",
      ":::footer left",
      "![Logo](./logo.png) Acme Engineering",
      ":::",
      "",
      ":::footer right",
      "Internal · 2026",
      ":::",
      "",
      "## Request path",
      "",
      "Slide body",
    ].join("\n"));

    assert.equal(board.subtitle, undefined);
    assert.equal(board.footer?.left, "![Logo](./logo.png) Acme Engineering");
    assert.equal(board.footer?.right, "Internal · 2026");
  });

  it("rejects invalid deck-wide footer blocks", () => {
    assert.throws(
      () => parseBoard("# Deck\n\n:::footer left\nFirst\nSecond\n:::\n\n## Slide"),
      /footer left must contain exactly one non-empty line/,
    );
    assert.throws(
      () => parseBoard("# Deck\n\n:::footer center\nText\n:::\n\n## Slide"),
      /unknown footer side: center/,
    );
    assert.throws(
      () => parseBoard("# Deck\n\n:::footer left\nOne\n:::\n\n:::footer left\nTwo\n:::\n\n## Slide"),
      /duplicate footer block: left/,
    );
  });

  it("extracts document intro content after an immediate subtitle and ignores leading YAML frontmatter", () => {
    const board = parseBoard([
      "---",
      "tags: [cutover]",
      "# yaml comment should not become title",
      "---",
      "# Production Cutover",
      "Dec 2026",
      "",
      ":::silmaril document",
      ":::",
      "",
      ":::footer left",
      "Platform Team",
      ":::",
      "",
      "> TL;DR: Cutover completes in two phases.",
      "",
      "Lead **summary** paragraph.",
      "",
      "## Phase 1",
      "",
      "Body",
    ].join("\n"));

    assert.equal(board.type, "document");
    assert.equal(board.title, "Production Cutover");
    assert.equal(board.subtitle, "Dec 2026");
    assert.equal(board.footer?.left, "Platform Team");
    assert.equal(
      board.intro,
      "> TL;DR: Cutover completes in two phases.\n\nLead **summary** paragraph.",
    );
    assert.equal(board.slides.length, 1);
  });

  it("treats text after a directive as document intro rather than subtitle", () => {
    const board = parseBoard([
      "# Design Doc",
      "",
      ":::silmaril document",
      ":::",
      "",
      "This **intro** replaces the legacy router.",
      "",
      "> Key callout.",
      "",
      "## Context",
      "",
      "Body",
    ].join("\n"));

    assert.equal(board.type, "document");
    assert.equal(board.subtitle, undefined);
    assert.equal(
      board.intro,
      "This **intro** replaces the legacy router.\n\n> Key callout.",
    );
  });

  it("extracts document intro when title or section headings are omitted", () => {
    const noTitle = parseBoard([
      "---",
      "owner: team",
      "---",
      ":::silmaril document",
      ":::",
      "",
      "> Standalone note without headings.",
    ].join("\n"), "fallback");

    assert.equal(noTitle.type, "document");
    assert.equal(noTitle.title, "fallback");
    assert.equal(noTitle.subtitle, undefined);
    assert.equal(noTitle.intro, "> Standalone note without headings.");
    assert.equal(noTitle.slides.length, 0);
  });

  it("does not populate intro in presentation mode and requires subtitle directly after title", () => {
    const board = parseBoard([
      "# Architecture review",
      "",
      ":::footer left",
      "Acme",
      ":::",
      "",
      "Not immediately after title",
      "",
      "## Request path",
      "",
      "Body",
    ].join("\n"));

    assert.equal(board.type, "presentation");
    assert.equal(board.subtitle, undefined);
    assert.equal(board.intro, undefined);
  });
});
