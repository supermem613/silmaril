import assert from 'node:assert/strict';
import test from 'node:test';
import { createServer } from 'node:http';
import { chromium } from 'playwright';

await import('../esbuild.mjs');
const { renderDeck } = await import('../.build/renderAdapter.mjs');

const paragraph = 'Traffic moves through the gateway, API, queue, and worker. '.repeat(4);
const denseBody = Array.from({ length: 18 }, () => paragraph).join('\n\n');

test('tables paint a rounded border at all four corners in slides and documents', async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage();
    const table = '## Results\n\n| A | B |\n|---|---|\n| 1 | 2 |\n| 3 | 4 |';
    const corners = {};
    for (const [mode, markdown] of [
      ['slide', table],
      ['document', `# Report\n\n:::silmaril document\n:::\n\n${table}`],
    ]) {
      const { html } = await renderDeck(markdown, 'tables.md');
      await page.emulateMedia({ media: mode === 'slide' ? 'print' : 'screen' });
      await page.setContent(html);
      // Isolate the outline from the header fill and text.
      await page.addStyleTag({ content: 'table { --border: red; }' });
      const grid = page.locator('table');
      const png = await grid.screenshot();
      corners[mode] = await grid.evaluate(async (element, data) => {
        const image = new Image();
        image.src = `data:image/png;base64,${data}`;
        await image.decode();
        const { width, height } = image;
        const ctx = new OffscreenCanvas(width, height).getContext('2d');
        ctx.drawImage(image, 0, 0);
        const radius = parseFloat(getComputedStyle(element).borderRadius);
        return [0, width - 1].flatMap(x => [0, height - 1].map(y => {
          for (let i = 0; i < radius; i++) {
            const [r, g, b] = ctx.getImageData(Math.abs(x - i), Math.abs(y - i), 1, 1).data;
            if (r > g && r > b) return i > 0;
          }
          return false;
        }));
      }, png.toString('base64'));
    }
    assert.deepEqual(corners, { slide: [true, true, true, true], document: [true, true, true, true] });
  } finally {
    await browser.close();
  }
});

test('typeset preview uses bundled outlines and follows the slide theme without a second title', async () => {
  const { html } = await renderDeck([
    '## Sound', '```typeset', 'style: title', 'target: heading', 'ornament: guilloche', '```',
    '## Discussion', '```typeset', 'style: fullscreen', 'text: Q&A', 'color: "#FFB347"', '```',
  ].join('\n'), 'titles.md');
  assert.ok(html.includes('aria-label="Sound"') && html.includes('aria-label="Q&amp;A"'));
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent(html);
    await page.waitForSelector('.engineering-card[data-slide-fit]');
    const cards = page.locator('.engineering-card');
    const first = cards.first();
    for (const theme of ['light', 'dark']) {
      const result = await first.evaluate((card, theme) => {
        card.dataset.theme = theme;
        card.style.transition = 'none';
        const svg = card.querySelector('.silmaril-typeset svg');
        const label = svg.querySelector('g[fill="currentColor"] path');
        const art = svg.querySelector('ellipse');
        return {
          text: getComputedStyle(label).fill,
          accent: getComputedStyle(art).stroke,
          fits: svg.clientWidth > 0 && card.scrollWidth <= card.clientWidth && card.scrollHeight <= card.clientHeight,
          heading: card.querySelector('h2').offsetHeight,
        };
      }, theme);
      assert.deepEqual(result, {
        text: theme === 'dark' ? 'rgb(243, 247, 246)' : 'rgb(17, 24, 32)',
        accent: theme === 'dark' ? 'rgb(103, 211, 194)' : 'rgb(19, 111, 99)',
        fits: true, heading: 0,
      });
    }
    assert.equal(await cards.last().locator('h2').isVisible(), false);
    assert.equal(await cards.last().locator('svg path').first().evaluate(p => getComputedStyle(p).fill), 'rgb(255, 179, 71)');
  } finally {
    await browser.close();
  }
});

async function renderImageDeck(markdown, image) {
  const server = createServer((_request, response) => {
    response.writeHead(200, { 'Content-Type': 'image/svg+xml' });
    response.end(image);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const source = `http://127.0.0.1:${server.address().port}/image.svg`;
    return await renderDeck(markdown.replaceAll('IMAGE_URL', source), 'fit.md');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('fits every paragraph inside an overflowing slide without changing its frame', async () => {
  const { html } = await renderDeck(`## Request path\n\n${denseBody}\n\n## Normal\n\nShort text.`, 'fit.md');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.setContent(html);
    await page.waitForFunction(() => document.querySelector('.step.active'));
    const sizes = await page.locator('.engineering-card').first().evaluate((card) => ({
      width: card.clientWidth,
      height: card.clientHeight,
      contentWidth: card.scrollWidth,
      contentHeight: card.scrollHeight,
    }));

    assert.ok(sizes.contentWidth <= sizes.width && sizes.contentHeight <= sizes.height, JSON.stringify(sizes));
    const typography = await page.evaluate(() => Array.from(
      document.querySelectorAll('.engineering-card'),
      (card) => ({
        scale: Number(card.dataset.slideFit),
        body: parseFloat(getComputedStyle(card).fontSize),
        heading: parseFloat(getComputedStyle(card.querySelector('h2')).fontSize),
        gap: parseFloat(getComputedStyle(card).rowGap),
        width: card.offsetWidth,
        height: card.offsetHeight,
        maximumHeight: parseFloat(getComputedStyle(card).maxHeight),
        paragraphs: card.querySelectorAll('p').length,
      }),
    ));
    assert.ok(typography[0].scale > 0 && typography[0].scale < 1);
    assert.ok(typography[0].body < typography[1].body && typography[0].heading < typography[1].heading);
    assert.ok(typography[0].gap < typography[1].gap);
    assert.equal(typography[0].width, typography[1].width);
    assert.equal(typography[0].height, typography[0].maximumHeight);
    assert.equal(typography[0].paragraphs, 18);
    assert.equal(typography[1].scale, 1);
  } finally {
    await browser.close();
  }
});

test('refits changed content and restores normal typography when content becomes short', async () => {
  const { html } = await renderDeck('## Editable\n\nShort text.', 'fit.md');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent(html);
    await page.waitForFunction(() => document.querySelector('.engineering-card[data-slide-fit]'));
    const originalFont = await page.locator('.engineering-card').evaluate((card) => getComputedStyle(card).fontSize);
    await page.evaluate((paragraph) => {
      const body = document.querySelector('[data-slide-content]');
      body.replaceChildren(...Array.from({ length: 18 }, () => {
        const element = document.createElement('p');
        element.textContent = paragraph;
        return element;
      }));
    }, paragraph);
    await page.waitForFunction(() => {
      const card = document.querySelector('.engineering-card');
      return card.scrollHeight <= card.clientHeight && Number(card.dataset.slideFit) < 1;
    });
    await page.evaluate(() => {
      document.querySelector('.engineering-card').style.fontFamily = 'monospace';
      document.fonts.dispatchEvent(new Event('loadingdone'));
    });
    await page.waitForFunction(() => {
      const card = document.querySelector('.engineering-card');
      return card.scrollHeight <= card.clientHeight;
    });
    await page.evaluate(() => {
      const paragraph = document.createElement('p');
      paragraph.textContent = 'Short text again.';
      document.querySelector('[data-slide-content]').replaceChildren(paragraph);
    });
    await page.waitForFunction(() => document.querySelector('.engineering-card').dataset.slideFit === '1');
    assert.equal(await page.locator('.engineering-card').evaluate((card) => getComputedStyle(card).fontSize), originalFont);
  } finally {
    await browser.close();
  }
});

function measureFences(blocks) {
  return blocks.map((pre) => {
    const code = pre.querySelector('code');
    if (!code) {
      throw new Error('Expected a code element inside the rendered fence.');
    }
    const card = pre.closest('.engineering-card');
    pre.scrollLeft = pre.scrollWidth;
    pre.scrollTop = pre.scrollHeight;
    return {
      rows: new Set(Array.from(code.getClientRects(), (rect) => rect.top)).size,
      text: code.innerText,
      scroll: [pre.scrollLeft, pre.scrollTop],
      scale: card && Number(card.dataset.slideFit),
      fits: card && card.scrollWidth <= card.clientWidth && card.scrollHeight <= card.clientHeight,
    };
  });
}

test('wraps a wide Markdown example before shrinking the slide', async () => {
  const example = [
    '## Example: PR decision packet (synthetic)',
    '- Decision: Service owner and area reviewer, approve the logging change at 8c4e19b.',
    '- Work: Stop emitting a customer identifier from one logging path.',
    '- Evidence: The independent check found no customer identifier in the event. The current consumer still accepts it.',
    '- Risk and rollback: Reverting restores the identifier. If a consumer regresses, fix forward or escalate to the service owner and area reviewer.',
  ].join('\n');
  const slide = (language) => [
    '## Give people the decision and evidence',
    'State what needs deciding, then give the person the evidence and the tradeoff. Use the same format for a scope choice, a recovery decision, or a review.',
    `\`\`\`${language}\n${example}\n\`\`\``,
    '**Review decision:** The reviewers can approve this revision if the consumer check covers the affected path and they accept the fix-forward plan. If the check misses a consumer, ask for that evidence before approving.',
    '**Further reading:** [Designing for scarce reviewer attention](#example), [Getting started with a shadow review](#example)',
  ].join('\n\n');
  const { html } = await renderDeck(`${slide('markdown')}\n\n${slide('')}`, 'fit.md');
  const browser = await chromium.launch({ channel: 'msedge', headless: true, ignoreDefaultArgs: ['--hide-scrollbars'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1396, height: 1163 } });
    await page.setContent(html);
    await page.waitForSelector('.engineering-card[data-slide-fit]');
    for (const zoom of [1, 1.25, 1.5]) {
      await page.evaluate((zoom) => {
        document.documentElement.style.zoom = zoom;
        window.dispatchEvent(new Event('beforeprint'));
      }, zoom);
      const [wrapped, literal] = await page.locator('.engineering-card pre').evaluateAll(measureFences);
      assert.ok(wrapped.rows > literal.rows && wrapped.scale > literal.scale, `zoom ${zoom}`);
      assert.equal(literal.rows, example.split('\n').length);
      assert.equal(wrapped.text, `${example}\n`);
      assert.deepEqual(wrapped.scroll, [0, 0], `zoom ${zoom}`);
      assert.ok(wrapped.fits);
    }
  } finally {
    await browser.close();
  }
});

test('wraps Markdown at words, breaking long tokens only on slides', async () => {
  const words = Array(3).fill('processCustomerRegistrationRequestAsync');
  const url = `https://example.org/items/${'a'.repeat(144)}`;
  const source = [
    `## Words\n\n\`\`\`MarkDown\n  ${words.join(' ')}\n\`\`\``,
    `## Link\n\n\`\`\`md\n${url}\n\`\`\``,
    `## Code\n\n\`\`\`js\n${url}\n\`\`\``,
    '## Short\n\n```md\n- one\n  - two\n```',
  ].join('\n\n');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent((await renderDeck(source, 'fit.md')).html);
    await page.waitForSelector('.engineering-card[data-slide-fit]');
    const [phrase, link, code, short] = await page.locator('.engineering-card pre').evaluateAll(measureFences);
    // Each identifier fits on its own line. Splitting words arbitrarily would take only two lines.
    assert.equal(phrase.rows, words.length);
    assert.equal(phrase.scale, 1);
    assert.ok(link.rows > 1 && link.scale === 1);
    assert.equal(link.text, `${url}\n`);
    assert.deepEqual(link.scroll, [0, 0]);
    assert.equal(code.rows, 1);
    assert.equal(short.text, '- one\n  - two\n');
    assert.equal(short.rows, 2);
    assert.equal(short.scale, 1);

    await page.setContent((await renderDeck(`:::silmaril document\n:::\n\n${source}`, 'fit.md')).html);
    const [documentLink] = await page.locator('.engineering-document__section pre:has(.language-md)').evaluateAll(measureFences);
    assert.equal(documentLink.rows, 1);
    assert.equal(documentLink.text, link.text);
  } finally {
    await browser.close();
  }
});

test('fits an unwrapped code fence without a horizontal scrollbar at fractional zoom', async () => {
  const example = [
    '## Example: PR decision packet (synthetic)',
    '- Risk and rollback: Reverting restores the identifier.',
    '  If a consumer regresses, fix forward or escalate to the service owner and area reviewer.',
  ].join('\n');
  const { html } = await renderDeck(`## Review\n\n\`\`\`text\n${example}\n\`\`\``, 'fit.md');
  const browser = await chromium.launch({ channel: 'msedge', headless: true, ignoreDefaultArgs: ['--hide-scrollbars'] });
  try {
    const page = await browser.newPage();
    await page.setContent(`${html}<style>html { zoom: 1.25; }</style>`);
    const block = await page.locator('.engineering-card[data-slide-fit] pre').evaluate((pre) => {
      pre.scrollLeft = pre.scrollWidth;
      return { text: pre.innerText.trimEnd(), scroll: pre.scrollLeft };
    });
    assert.deepEqual(block, { text: example, scroll: 0 });
  } finally {
    await browser.close();
  }
});

test('fits wide code, tables, columns, and media across responsive layout changes', async () => {
  const image = '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="2000"><rect width="100" height="2000" fill="red"/></svg>';
  const bodies = [
    `\`\`\`js\nconst payload = "${'gateway'.repeat(200)}";\n\`\`\``,
    `| Field | Value |\n| --- | --- |\n${Array.from({ length: 12 }, (_, index) => `| ${index} | ${paragraph} |`).join('\n')}`,
    `:::columns\n${denseBody}\n\n---\n\n${denseBody}\n:::`,
    `${paragraph}\n\n![One](IMAGE_URL)\n\n![Two](IMAGE_URL)\n\n![Three](IMAGE_URL)\n\n\`\`\`mermaid\nflowchart TD\nA --> B\nB --> C\nC --> D\n\`\`\``,
  ];
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    for (const body of bodies) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
      const { html } = await renderImageDeck(`## Content\n\n${body}`, image);
      await page.setContent(html);
      await page.locator('img').evaluateAll((images) => Promise.all(images.map((image) => image.decode())));
      if (body.includes('IMAGE_URL')) {
        assert.equal(await page.locator('img').count(), 3);
      }
      const scales = [];
      for (const width of [1280, 390, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        await page.waitForFunction(() => {
          const card = document.querySelector('.engineering-card');
          return Number(card.dataset.slideFit) > 0 &&
            [card, ...card.querySelectorAll('pre, table')].every((element) =>
              element.scrollHeight <= element.clientHeight && element.scrollWidth <= element.clientWidth);
        });
        scales.push(await page.locator('.engineering-card').evaluate((card) => card.dataset.slideFit));
        if (body.startsWith(':::columns')) {
          assert.equal(await page.locator('.columns').evaluate((columns) => getComputedStyle(columns).flexDirection),
            width === 390 ? 'column' : 'row');
        }
      }
      assert.equal(scales[2], scales[0]);
      await page.close();
    }
  } finally {
    await browser.close();
  }
});

test('refits after image source changes finish loading', async () => {
  const small = '<svg xmlns="http://www.w3.org/2000/svg" width="4000" height="1"/>';
  const tall = `data:image/svg+xml;base64,${Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="4000"/>',
  ).toString('base64')}`;
  const { html } = await renderImageDeck('## Images\n\n![One](IMAGE_URL)\n\n![Two](IMAGE_URL)\n\n![Three](IMAGE_URL)', small);
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent(html);
    await page.waitForFunction(() => document.querySelector('.engineering-card').dataset.slideFit === '1');
    await page.locator('img').evaluateAll(async (images, source) => {
      for (const image of images) {
        image.src = source;
      }
      await Promise.all(images.map((image) => image.decode()));
    }, tall);
    await page.waitForFunction(() => {
      const card = document.querySelector('.engineering-card');
      return card.scrollHeight <= card.clientHeight && Number(card.dataset.slideFit) > 0;
    });
    assert.deepEqual(await page.locator('img').evaluateAll((images) => images.map((image) => ({
      width: image.naturalWidth,
      height: image.naturalHeight,
      fit: getComputedStyle(image).objectFit,
    }))), Array.from({ length: 3 }, () => ({ width: 100, height: 4000, fit: 'contain' })));
  } finally {
    await browser.close();
  }
});

test('keeps content readable and scrollable when structural borders alone exceed the frame', async () => {
  const table = `| Row |\n| --- |\n${Array.from({ length: 1000 }, (_, index) => `| Row ${index} |`).join('\n')}`;
  const { html } = await renderDeck(`## Dense table\n\n${table}`, 'fit.md');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent(html);
    await page.waitForFunction(() => document.querySelector('.engineering-card[data-slide-fit="overflow"]'));
    const state = await page.locator('.engineering-card').evaluate((card) => ({
      overflow: getComputedStyle(card).overflow,
      scrollable: card.scrollHeight > card.clientHeight,
      finalRow: card.querySelector('tbody tr:last-child').textContent.trim(),
    }));
    assert.deepEqual(state, { overflow: 'auto', scrollable: true, finalRow: 'Row 999' });
  } finally {
    await browser.close();
  }
});
