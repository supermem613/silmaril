export const engineeringSubtitleCss = `
  .engineering-board-subtitle {
    margin: calc(0.75rem * var(--board-title-scale, 1)) 0 0;
    color: var(--muted);
    font-size: calc(1.35rem * var(--board-title-scale, 1));
    line-height: 1.5;
    overflow-wrap: anywhere;
  }

`;

export const engineeringFooterCss = `
  .engineering-footer {
    position: fixed;
    bottom: 1.25rem;
    z-index: 10000;
    max-width: 42%;
    color: var(--muted);
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.02em;
    pointer-events: none;
  }

  .engineering-footer--left {
    left: 1.25rem;
  }

  .engineering-footer--right {
    right: 1.25rem;
  }

  .engineering-footer p {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    margin: 0;
    white-space: nowrap;
  }

  .engineering-footer img {
    width: auto;
    height: auto;
    max-width: none;
    max-height: none;
    object-fit: contain;
  }

  body:has(.engineering-footer--left) .engineering-slide-progress {
    left: 12rem;
  }

  body:has(.engineering-footer--right) .engineering-board-signature {
    bottom: 3.25rem;
  }
`;

export const engineeringTokensCss = `
  :root {
    --light-bg: #EEF2F3;
    --light-surface: #FFFFFF;
    --light-text: #111820;
    --light-muted: #52606B;
    --light-border: #C8D0D5;
    --light-accent: #136F63;
    --light-accent-strong: #0B5148;
    --light-code-bg: #E8EEF0;
    --light-code-text: #14212C;
    --light-shadow: rgba(15, 23, 42, 0.14);
    --light-strong: #7C4700;
    --dark-bg: #000000;
    --dark-surface: #14191D;
    --dark-text: #F3F7F6;
    --dark-muted: #B2BDC3;
    --dark-border: #354047;
    --dark-accent: #67D3C2;
    --dark-accent-strong: #9BE9DC;
    --dark-code-bg: #1B2228;
    --dark-code-text: #F1FAF7;
    --dark-shadow: rgba(0, 0, 0, 0.42);
    --dark-strong: #D98C00;
    --surface: var(--dark-surface);
    --text: var(--dark-text);
    --muted: var(--dark-muted);
    --border: var(--dark-border);
    --accent: var(--dark-accent);
    --accent-strong: var(--dark-accent-strong);
    --code-bg: var(--dark-code-bg);
    --code-text: var(--dark-code-text);
    --shadow: var(--dark-shadow);
    --strong: var(--dark-strong);
    --token-mermaid-node-fill: rgba(103, 211, 194, 0.14);
    --token-mermaid-node-fill-diamond: rgba(103, 211, 194, 0.14);
    --token-mermaid-node-fill-ellipse: rgba(103, 211, 194, 0.14);
    --token-mermaid-node-text: var(--dark-accent-strong);
    --token-mermaid-node-text-diamond: var(--dark-accent-strong);
    --token-mermaid-node-text-ellipse: var(--dark-accent-strong);
    --token-mermaid-edge: var(--dark-muted);
    --token-mermaid-label: var(--dark-muted);
    --token-mermaid-subgraph-fill: var(--dark-code-bg);
    --token-mermaid-subgraph-stroke: var(--dark-border);
    --token-mermaid-subgraph-label: var(--dark-muted);
    --hljs-keyword: #7DD3FC;
    --hljs-string: #86EFAC;
    --hljs-number: #FDBA74;
    --hljs-title: #C4B5FD;
    --hljs-comment: #8B9AA5;
    --hljs-type: #67D3C2;
    --hljs-attr: #FDE047;
    --hljs-meta: #F9A8D4;
    --hljs-addition: #4ADE80;
    --hljs-deletion: #FCA5A5;
  }

  html,
  body.engineering-theme {
    height: 100%;
    margin: 0;
    overflow: hidden;
    background: var(--dark-bg);
    color: var(--text);
    font-family: "Segoe UI Variable Text", "Aptos", "Segoe UI", sans-serif;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }

  html[data-theme="light"],
  body.engineering-theme[data-theme="light"] {
    --surface: var(--light-surface);
    --text: var(--light-text);
    --muted: var(--light-muted);
    --border: var(--light-border);
    --accent: var(--light-accent);
    --accent-strong: var(--light-accent-strong);
    --code-bg: var(--light-code-bg);
    --code-text: var(--light-code-text);
    --shadow: var(--light-shadow);
    --strong: var(--light-strong);
    --token-mermaid-node-fill: rgba(103, 211, 194, 0.14);
    --token-mermaid-node-fill-diamond: rgba(103, 211, 194, 0.14);
    --token-mermaid-node-fill-ellipse: rgba(103, 211, 194, 0.14);
    --token-mermaid-node-text: var(--light-accent-strong);
    --token-mermaid-node-text-diamond: var(--light-accent-strong);
    --token-mermaid-node-text-ellipse: var(--light-accent-strong);
    --token-mermaid-edge: var(--light-muted);
    --token-mermaid-label: var(--light-muted);
    --token-mermaid-subgraph-fill: var(--light-code-bg);
    --token-mermaid-subgraph-stroke: var(--light-border);
    --token-mermaid-subgraph-label: var(--light-muted);
    --hljs-keyword: #0369A1;
    --hljs-string: #15803D;
    --hljs-number: #B45309;
    --hljs-title: #6D28D9;
    --hljs-comment: #5B6B76;
    --hljs-type: #0F766E;
    --hljs-attr: #9A3412;
    --hljs-meta: #9D174D;
    --hljs-addition: #166534;
    --hljs-deletion: #B91C1C;
    background: var(--light-bg);
  }

  .engineering-shell {
    position: fixed;
    top: 1rem;
    right: 1rem;
    z-index: 10000;
    pointer-events: none;
    transition: opacity 180ms ease, transform 180ms ease;
  }

  body:not(:has(.step.active[data-id="overview"])) .engineering-shell {
    opacity: 0;
    transform: translateY(-0.5rem);
  }

  body:not(:has(.step.active[data-id="overview"])) .engineering-toggle {
    pointer-events: none;
  }

  .engineering-board-overview {
    position: relative;
  }

  .engineering-board-title {
    position: absolute;
    top: calc(2rem * var(--board-title-scale, 1));
    left: 3rem;
    right: 3rem;
    color: var(--text);
    font-family: "Segoe UI Variable Display", "Aptos Display", "Segoe UI", sans-serif;
  }

  .engineering-board-title h1 {
    margin: 0;
    font-size: calc(3.4rem * var(--board-title-scale, 1));
    font-weight: 650;
    letter-spacing: -0.035em;
    line-height: 1;
  }

  .engineering-board-signature {
    position: absolute;
    right: 1rem;
    bottom: 1rem;
    z-index: 2;
    color: var(--muted);
    font-size: 0.58rem;
    font-weight: 500;
    letter-spacing: 0.025em;
    opacity: 0.68;
  }

  .engineering-board-signature a {
    color: inherit;
    text-decoration: none;
    pointer-events: auto;
  }

  .engineering-board-signature a:hover {
    color: var(--text);
    text-decoration: underline;
  }

  .engineering-board-signature a:focus-visible {
    border-radius: 0.15rem;
    outline: 2px solid var(--accent-strong);
    outline-offset: 2px;
  }

  .engineering-slide-progress {
    position: fixed;
    left: 1.25rem;
    bottom: 1.25rem;
    z-index: 10000;
    color: var(--muted);
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.04em;
    pointer-events: none;
  }

  .engineering-slide-progress[hidden] {
    display: none;
  }

  html[data-theme="light"] .engineering-board-title,
  body.engineering-theme[data-theme="light"] .engineering-board-title {
    color: #14212c;
  }

  .engineering-mermaid {
    display: block;
    width: auto;
    max-width: 100%;
    height: auto;
    min-height: 0;
    flex-shrink: 0;
    max-height: 520px;
    margin: calc(0.25rem * var(--slide-fit, 1)) auto;
  }

  .engineering-card .engineering-mermaid {
    max-height: calc(520px * var(--slide-fit, 1));
  }

  .engineering-mermaid .mermaid-subgraph {
    fill: var(--token-mermaid-subgraph-fill);
    stroke: var(--token-mermaid-subgraph-stroke);
    stroke-width: 1;
    stroke-dasharray: 4 4;
  }

  .engineering-mermaid .mermaid-subgraph-label {
    fill: var(--token-mermaid-subgraph-label);
    font-size: 12px;
    font-weight: 600;
    font-family: inherit;
  }

  .engineering-mermaid .mermaid-node {
    fill: var(--token-mermaid-node-fill);
    stroke: none;
  }

  .engineering-mermaid .mermaid-node--diamond {
    fill: var(--token-mermaid-node-fill-diamond);
  }

  .engineering-mermaid .mermaid-node--ellipse {
    fill: var(--token-mermaid-node-fill-ellipse);
  }

  .engineering-mermaid .mermaid-node-text {
    fill: var(--token-mermaid-node-text);
    font-size: 14px;
    font-weight: 600;
    font-family: inherit;
  }

  .engineering-mermaid .mermaid-node-text--diamond {
    fill: var(--token-mermaid-node-text-diamond);
  }

  .engineering-mermaid .mermaid-node-text--ellipse {
    fill: var(--token-mermaid-node-text-ellipse);
  }

  .engineering-mermaid .mermaid-edge {
    fill: none;
    stroke: var(--token-mermaid-edge);
    stroke-width: 1.5;
  }

  .engineering-mermaid .mermaid-arrowhead {
    fill: var(--token-mermaid-edge);
    stroke: none;
  }

  .engineering-mermaid .mermaid-edge-label-bg {
    fill: var(--surface);
    opacity: 0.9;
  }

  .engineering-mermaid .mermaid-edge-label {
    fill: var(--token-mermaid-label);
    font-size: 11px;
    font-weight: 600;
    font-family: inherit;
  }

  .engineering-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--border);
    border-radius: 999px;
    background: color-mix(in srgb, var(--surface) 88%, transparent);
    color: var(--text);
    padding: 0.45rem 0.75rem;
    font-family: inherit;
    font-size: 0.78rem;
    font-weight: 600;
    cursor: pointer;
    pointer-events: auto;
    backdrop-filter: blur(12px);
    transition: transform 180ms ease, border-color 180ms ease, background 180ms ease;
  }

  .engineering-toggle:hover {
    transform: translateY(-1px);
    border-color: var(--accent);
  }

  .engineering-toggle:focus-visible {
    outline: 3px solid var(--accent-strong);
    outline-offset: 3px;
  }

  .engineering-card {
    display: flex;
    flex-direction: column;
    gap: calc(1.35rem * var(--slide-fit, 1));
    width: 1000px;
    min-height: 700px;
    max-height: 780px;
    overflow: hidden;
    box-sizing: border-box;
    border: 1px solid var(--border);
    border-radius: 1rem;
    padding: 3rem 3.5rem;
    background: var(--surface);
    color: var(--text);
    box-shadow: 0 18px 40px var(--shadow);
    font-family: "Segoe UI Variable Text", "Aptos", "Segoe UI", sans-serif;
    font-size: calc(1.35rem * var(--slide-fit, 1));
    line-height: 1.5;
    transition: transform 240ms ease, background 180ms ease, color 180ms ease, border-color 180ms ease, box-shadow 240ms ease;
  }

  .engineering-card[data-slide-fit="overflow"] {
    overflow: auto;
  }

  .engineering-card[data-theme="light"] {
    --surface: var(--light-surface);
    --text: var(--light-text);
    --muted: var(--light-muted);
    --border: var(--light-border);
    --accent: var(--light-accent);
    --accent-strong: var(--light-accent-strong);
    --code-bg: var(--light-code-bg);
    --code-text: var(--light-code-text);
    --shadow: var(--light-shadow);
    --strong: var(--light-strong);
    background: var(--surface);
    color: var(--text);
  }

  .engineering-card[data-theme="dark"] {
    --surface: var(--dark-surface);
    --text: var(--dark-text);
    --muted: var(--dark-muted);
    --border: var(--dark-border);
    --accent: var(--dark-accent);
    --accent-strong: var(--dark-accent-strong);
    --code-bg: var(--dark-code-bg);
    --code-text: var(--dark-code-text);
    --shadow: var(--dark-shadow);
    --strong: var(--dark-strong);
    background: #000000;
    color: var(--text);
  }

  .engineering-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 1000px;
    height: 700px;
    box-sizing: border-box;
    border: 1px solid transparent;
    border-radius: 1rem;
    text-align: center;
    background: #000000;
    color: var(--text);
    font-family: "Segoe UI Variable Text", "Aptos", "Segoe UI", sans-serif;
  }

  html[data-theme="light"] .engineering-section,
  .engineering-section[data-theme="light"] {
    background: var(--light-surface);
    color: var(--light-text);
    border-color: var(--light-border);
    box-shadow: 0 18px 40px var(--light-shadow);
  }

  .engineering-section h2 {
    margin: 0;
    font-family: "Segoe UI Variable Display", "Aptos Display", "Segoe UI", sans-serif;
    font-size: 5rem;
    font-weight: 650;
    letter-spacing: -0.035em;
    line-height: 1.05;
    color: var(--text);
  }

  .engineering-section__subtitle {
    max-width: 760px;
    margin: 1.5rem 0 0;
    color: var(--muted);
    font-size: 1.5rem;
    line-height: 1.35;
  }

  html[data-theme="light"] .engineering-mermaid text,
  html[data-theme="light"] .engineering-mermaid .nodeLabel,
  html[data-theme="light"] .engineering-mermaid .label text,
  html[data-theme="light"] .engineering-mermaid .cluster-label text,
  html[data-theme="light"] .engineering-mermaid .edgeLabel text,
  .engineering-card[data-theme="light"] .engineering-mermaid text,
  .engineering-card[data-theme="light"] .engineering-mermaid .nodeLabel {
    fill: var(--light-text) !important;
    color: var(--light-text) !important;
  }

  html[data-theme="light"] .engineering-mermaid .node rect,
  html[data-theme="light"] .engineering-mermaid .node circle,
  html[data-theme="light"] .engineering-mermaid .node ellipse,
  html[data-theme="light"] .engineering-mermaid .node polygon,
  html[data-theme="light"] .engineering-mermaid .node path {
    fill: rgba(19, 111, 99, 0.12) !important;
    stroke: var(--light-accent) !important;
  }

  html[data-theme="light"] .engineering-mermaid .cluster rect {
    fill: var(--light-code-bg) !important;
    stroke: var(--light-border) !important;
  }

  html[data-theme="light"] .engineering-mermaid .flowchart-link,
  html[data-theme="light"] .engineering-mermaid .edgePath .path,
  html[data-theme="light"] .engineering-mermaid line {
    stroke: var(--light-muted) !important;
  }

  html[data-theme="light"] .engineering-mermaid .marker,
  html[data-theme="light"] .engineering-mermaid marker path {
    fill: var(--light-muted) !important;
    stroke: var(--light-muted) !important;
  }

  html[data-theme="light"] .engineering-mermaid .edgeLabel rect,
  html[data-theme="light"] .engineering-mermaid .labelBkg {
    fill: var(--light-surface) !important;
    background-color: var(--light-surface) !important;
  }

  body:not(:has(.step.active[data-id="overview"])) .step:not(.active) {
    visibility: hidden;
    opacity: 0 !important;
    pointer-events: none;
  }

  .engineering-slide-cue {
    position: fixed;
    top: 50%;
    z-index: 9000;
    margin: 0;
    padding: 0.4rem 0.6rem;
    background: transparent;
    border: 0;
    color: var(--muted);
    font-family: "Segoe UI Variable Display", "Aptos Display", "Segoe UI", sans-serif;
    font-size: 1.6rem;
    font-weight: 400;
    line-height: 1;
    opacity: 0.55;
    cursor: pointer;
    transform: translateY(-50%);
    transition: opacity 0.15s ease;
  }

  .engineering-slide-cue:hover,
  .engineering-slide-cue:focus-visible {
    opacity: 1;
  }

  .engineering-slide-cue:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
    border-radius: 6px;
  }

  .engineering-slide-cue[hidden] {
    display: none;
  }

  .engineering-slide-cue--previous {
    left: 0.75rem;
  }

  .engineering-slide-cue--next {
    right: 0.75rem;
  }

  body:not(:has(.step.active[data-id="overview"])) .step.active .engineering-card {
    transition: none;
  }

  body:not(:has(.step.active[data-id="overview"])) .step.active .engineering-card[data-theme="dark"] {
    background: #000000;
    border-color: transparent;
    box-shadow: none;
  }

  .engineering-board-subtitle mark,
  .engineering-card__content mark,
  .engineering-card mark,
  .engineering-footer mark,
  .engineering-document__footer mark {
    border-radius: 0.15em;
    background: #F4D35E;
    color: #2A2100;
    padding: 0 0.12em;
  }

  .engineering-card__content strong,
  .engineering-card strong {
    color: var(--strong);
  }

  .engineering-card__content a,
  .engineering-card a,
  .engineering-footer a,
  .engineering-document__footer a {
    color: var(--accent);
    text-decoration: underline;
    text-underline-offset: 0.18em;
    text-decoration-thickness: 0.08em;
  }

  .engineering-card__content a:visited,
  .engineering-card a:visited,
  .engineering-footer a:visited,
  .engineering-document__footer a:visited {
    color: var(--accent);
  }

  .engineering-card__content a:hover,
  .engineering-card a:hover,
  .engineering-footer a:hover,
  .engineering-document__footer a:hover {
    color: var(--accent-strong);
  }

  .engineering-card__content a:focus-visible,
  .engineering-card a:focus-visible,
  .engineering-footer a:focus-visible,
  .engineering-document__footer a:focus-visible {
    color: var(--accent-strong);
    outline: 2px solid var(--accent-strong);
    outline-offset: 2px;
    border-radius: 0.15rem;
  }

  .engineering-card h2 {
    margin: 0;
    font-family: "Segoe UI Variable Display", "Aptos Display", "Segoe UI", sans-serif;
    font-size: calc(3rem * var(--slide-fit, 1));
    font-weight: 650;
    letter-spacing: -0.035em;
    line-height: 1.05;
    color: var(--text);
  }

  .engineering-card h3,
  .engineering-card h4,
  .engineering-card h5,
  .engineering-card h6 {
    margin: 0;
    font-family: "Segoe UI Variable Display", "Aptos Display", "Segoe UI", sans-serif;
    font-weight: 650;
    letter-spacing: -0.02em;
    line-height: 1.2;
    color: var(--text);
  }

  .engineering-card h3 {
    font-size: calc(1.75rem * var(--slide-fit, 1));
  }

  .engineering-card h4 {
    font-size: calc(1.35rem * var(--slide-fit, 1));
  }

  .engineering-card h5,
  .engineering-card h6 {
    font-size: calc(1.1rem * var(--slide-fit, 1));
  }

  .engineering-card p,
  .engineering-card li,
  .engineering-card td,
  .engineering-card th {
    color: var(--text);
  }

  .engineering-card__content {
    display: contents;
  }

  .engineering-card p {
    margin: 0;
  }

  .engineering-card ul,
  .engineering-card ol {
    margin: 0;
    padding-left: 1.4em;
  }

  .engineering-card__content li + li,
  .engineering-card li + li {
    margin-top: 0.35em;
  }

  body:has(.step.active[data-id="overview"]) .step:not(.overview) {
    cursor: pointer;
  }

  body:has(.step.active[data-id="overview"]) .step:not(.overview):hover .engineering-card,
  body:has(.step.active[data-id="overview"]) .step:not(.overview):focus-visible .engineering-card,
  body:has(.step.active[data-id="overview"]) .step:not(.overview):hover .engineering-section,
  body:has(.step.active[data-id="overview"]) .step:not(.overview):focus-visible .engineering-section {
    transform: translateY(-12px) scale(1.015);
    border-color: var(--accent);
    box-shadow: 0 28px 60px var(--shadow);
  }

  body:has(.step.active[data-id="overview"]) .step:not(.overview):focus-visible {
    outline: none;
  }

  .engineering-card__content table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    border: 1px solid var(--border);
    overflow: hidden;
    border-radius: 0.75rem;
  }

  .engineering-card__content tr > * + * {
    border-left: 1px solid var(--border);
  }

  .engineering-card__content tr + tr > *,
  .engineering-card__content thead + tbody > tr:first-child > * {
    border-top: 1px solid var(--border);
  }

  .engineering-card th,
  .engineering-card td {
    padding: calc(0.7rem * var(--slide-fit, 1)) calc(0.8rem * var(--slide-fit, 1));
    text-align: left;
  }

  .engineering-card th {
    background: rgba(103, 211, 194, 0.14);
    color: var(--accent-strong);
  }

  .engineering-card__content pre,
  .engineering-card pre {
    margin: 0;
    padding: calc(1rem * var(--slide-fit, 1)) calc(1.1rem * var(--slide-fit, 1));
    border-radius: 0.8rem;
    background: var(--code-bg);
    color: var(--code-text);
    border: 1px solid var(--border);
    overflow: auto;
  }

  .engineering-card__content code,
  .engineering-card code {
    font-family: "Cascadia Code", Consolas, monospace;
    background: rgba(103, 211, 194, 0.12);
    border-radius: 0.3rem;
    padding: calc(0.12rem * var(--slide-fit, 1)) calc(0.3rem * var(--slide-fit, 1));
    color: var(--code-text);
  }

  .engineering-card__content pre code,
  .engineering-card pre code {
    background: transparent;
    padding: 0;
    border-radius: 0;
  }

  .engineering-card pre > code:is([class~="language-markdown" i], [class~="language-md" i]) {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  .hljs-keyword,
  .hljs-selector-tag,
  .hljs-built_in,
  .hljs-name {
    color: var(--hljs-keyword);
    font-weight: 600;
  }

  .hljs-string,
  .hljs-regexp,
  .hljs-symbol,
  .hljs-bullet {
    color: var(--hljs-string);
  }

  .hljs-number,
  .hljs-literal {
    color: var(--hljs-number);
  }

  .hljs-title,
  .hljs-section,
  .hljs-function {
    color: var(--hljs-title);
  }

  .hljs-comment,
  .hljs-quote {
    color: var(--hljs-comment);
    font-style: italic;
  }

  .hljs-type,
  .hljs-class {
    color: var(--hljs-type);
  }

  .hljs-attr,
  .hljs-attribute,
  .hljs-variable,
  .hljs-template-variable {
    color: var(--hljs-attr);
  }

  .hljs-meta,
  .hljs-doctag {
    color: var(--hljs-meta);
  }

  .hljs-addition {
    color: var(--hljs-addition);
  }

  .hljs-deletion {
    color: var(--hljs-deletion);
  }

  .engineering-card__content img,
  .engineering-card img {
    display: block;
    width: auto;
    height: auto;
    max-width: 100%;
    margin: 0 auto;
    object-fit: contain;
    border-radius: 0.5rem;
  }

  .engineering-card img {
    max-height: calc(var(--slide-media-height) * var(--slide-fit, 1));
  }

  .engineering-card img.silmaril-img--left {
    margin-left: 0;
    margin-right: auto;
  }

  .engineering-card img.silmaril-img--right {
    margin-left: auto;
    margin-right: 0;
  }

  .engineering-card img.silmaril-img--center {
    margin-left: auto;
    margin-right: auto;
  }

  .engineering-card figure.silmaril-figure {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: calc(0.4rem * var(--slide-fit, 1));
    margin: 0;
  }

  .engineering-card figure.silmaril-figure figcaption {
    color: var(--muted);
    font-size: calc(0.9rem * var(--slide-fit, 1));
    text-align: center;
  }

  .silmaril-typeset {
    margin: 0;
    min-width: 0;
    color: var(--text);
    break-inside: avoid;
  }

  .silmaril-typeset > svg {
    display: block;
    max-width: 100%;
    height: auto;
    margin: 0 auto;
  }

  /* Keep the original heading in the DOM for presenter navigation. */
  h2:has(+ [data-slide-content] > [data-typeset-heading]:first-child),
  h2:has(+ [data-typeset-heading]),
  .engineering-card:has(> [data-slide-content] > [data-typeset-slide]:only-child) > h2 {
    display: none;
  }

  .engineering-card:has(> [data-slide-content] > [data-typeset-slide]:only-child) {
    justify-content: center;
    padding: 0;
  }

  .engineering-card figure.silmaril-svg,
  .engineering-card figure.silmaril-chart,
  .engineering-card figure.silmaril-iso,
  .engineering-card__content figure.silmaril-svg,
  .engineering-card__content figure.silmaril-chart,
  .engineering-card__content figure.silmaril-iso {
    margin: 1rem auto;
    text-align: center;
    color: var(--text);
  }

  .engineering-card figure.silmaril-iso figcaption,
  .engineering-card__content figure.silmaril-iso figcaption {
    margin-top: 0.45rem;
    color: var(--muted);
    font-size: calc(0.86rem * var(--slide-fit, 1));
    text-align: center;
  }

  .engineering-card figure.silmaril-svg > svg,
  .engineering-card figure.silmaril-chart > svg,
  .engineering-card figure.silmaril-iso > svg,
  .engineering-card__content figure.silmaril-svg > svg,
  .engineering-card__content figure.silmaril-chart > svg,
  .engineering-card__content figure.silmaril-iso > svg,
  .engineering-card .silmaril-inline-svg > svg {
    max-width: 100%;
    height: auto;
    display: block;
    margin: 0 auto;
  }

  /* Shared isometric technical drawing role styles for both \`\`\`iso blocks and class="iso" \`\`\`svg blocks.
     Dark theme explicitly lifts top faces and deepens right faces so lighting stays top-down. */
  svg.iso {
    --iso-surface: var(--surface);
    --iso-ink: var(--text);
    --iso-accent: var(--accent);
    --iso-top: color-mix(in oklab, var(--iso-surface), #ffffff 9%);
    --iso-left: color-mix(in oklab, var(--iso-surface), #ffffff 3%);
    --iso-right: color-mix(in oklab, var(--iso-surface), #000000 22%);
    --iso-edge: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 42%);
    --iso-etch: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 20%);
    stroke-width: 1;
    stroke-linecap: round;
    stroke-linejoin: miter;
    font: 11px "Segoe UI", system-ui, -apple-system, sans-serif;
  }

  svg.iso .on,
  svg.iso .partial,
  svg.iso .colored {
    --iso-top: color-mix(in oklab, var(--iso-surface), var(--iso-accent) 24%);
    --iso-left: color-mix(in oklab, var(--iso-surface), var(--iso-accent) 14%);
    --iso-right: color-mix(in oklab, var(--iso-surface), var(--iso-accent) 7%);
    --iso-edge: var(--iso-accent);
  }

  svg.iso .custom-fill {
    --iso-top: var(--iso-part-fill);
    --iso-left: color-mix(in oklab, var(--iso-part-fill), #000000 8%);
    --iso-right: color-mix(in oklab, var(--iso-part-fill), #000000 18%);
  }

  svg.iso.iso--technical {
    --iso-accent: #f05a4f;
    --iso-top: color-mix(in oklab, var(--iso-surface), #ffffff 10%);
    --iso-left: color-mix(in oklab, var(--iso-surface), #ffffff 3%);
    --iso-right: color-mix(in oklab, var(--iso-surface), #000000 18%);
    --iso-edge: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 52%);
    --iso-etch: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 28%);
    stroke-width: 1.05;
  }

  html[data-theme="light"] svg.iso,
  body.engineering-theme[data-theme="light"] svg.iso,
  .engineering-card[data-theme="light"] svg.iso {
    --iso-surface: var(--light-surface);
    --iso-ink: var(--light-text);
    --iso-accent: var(--light-accent);
    --iso-top: var(--iso-surface);
    --iso-left: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 4%);
    --iso-right: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 10%);
    --iso-edge: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 38%);
    --iso-etch: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 18%);
  }

  html[data-theme="light"] svg.iso.iso--technical,
  body.engineering-theme[data-theme="light"] svg.iso.iso--technical,
  .engineering-card[data-theme="light"] svg.iso.iso--technical {
    --iso-surface: #ffffff;
    --iso-ink: #171717;
    --iso-accent: #c51e17;
    --iso-top: var(--iso-surface);
    --iso-left: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 3%);
    --iso-right: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 7%);
    --iso-edge: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 32%);
    --iso-etch: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 16%);
    --muted: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 55%);
    stroke-width: 1;
  }

  html[data-theme="light"] svg.iso.iso--technical .accent-stroke,
  body.engineering-theme[data-theme="light"] svg.iso.iso--technical .accent-stroke,
  .engineering-card[data-theme="light"] svg.iso.iso--technical .accent-stroke,
  html[data-theme="light"] svg.iso.iso--technical .leader,
  body.engineering-theme[data-theme="light"] svg.iso.iso--technical .leader,
  .engineering-card[data-theme="light"] svg.iso.iso--technical .leader {
    stroke-width: 1;
  }

  html[data-theme="light"] svg.iso .on,
  html[data-theme="light"] svg.iso .partial,
  html[data-theme="light"] svg.iso .colored,
  body.engineering-theme[data-theme="light"] svg.iso .on,
  body.engineering-theme[data-theme="light"] svg.iso .partial,
  body.engineering-theme[data-theme="light"] svg.iso .colored,
  .engineering-card[data-theme="light"] svg.iso .on,
  .engineering-card[data-theme="light"] svg.iso .partial,
  .engineering-card[data-theme="light"] svg.iso .colored {
    --iso-top: color-mix(in oklab, var(--iso-surface), var(--iso-accent) 8%);
    --iso-left: color-mix(in oklab, var(--iso-surface), var(--iso-accent) 16%);
    --iso-right: color-mix(in oklab, var(--iso-surface), var(--iso-accent) 26%);
    --iso-edge: var(--iso-accent);
  }

  html[data-theme="light"] svg.iso .custom-fill,
  html[data-theme="light"] svg.iso.iso--technical .custom-fill,
  body.engineering-theme[data-theme="light"] svg.iso .custom-fill,
  body.engineering-theme[data-theme="light"] svg.iso.iso--technical .custom-fill,
  .engineering-card[data-theme="light"] svg.iso .custom-fill,
  .engineering-card[data-theme="light"] svg.iso.iso--technical .custom-fill {
    --iso-top: var(--iso-part-fill);
    --iso-left: color-mix(in oklab, var(--iso-part-fill), #000000 8%);
    --iso-right: color-mix(in oklab, var(--iso-part-fill), #000000 18%);
  }

  svg.iso .partial .top { stroke-dasharray: 2.5 2.5; }
  svg.iso .off { --iso-edge: var(--iso-etch); }
  svg.iso .top { fill: var(--iso-top); stroke: var(--iso-edge); }
  svg.iso .left { fill: var(--iso-left); }
  svg.iso .right { fill: var(--iso-right); }
  svg.iso .edges,
  svg.iso .rim,
  svg.iso .cable { fill: none; stroke: var(--iso-edge); }
  svg.iso .cable.on { stroke: var(--iso-accent); stroke-width: 1.4; }
  svg.iso .cable.partial { stroke: var(--iso-accent); stroke-dasharray: 4 3; }
  svg.iso .cable.off { stroke: var(--iso-etch); }
  svg.iso .cable.dashed { stroke-dasharray: 4 3; }
  svg.iso .etch { fill: none; stroke: var(--iso-etch); }
  svg.iso .etch-strong { fill: none; stroke: var(--iso-edge); }
  svg.iso .accent-stroke { fill: none; stroke: var(--iso-accent); stroke-width: 1.3; }
  svg.iso .dashed,
  svg.iso .dashed .top,
  svg.iso .dashed .edges { stroke-dasharray: 3.5 3; }
  svg.iso .ghost .top,
  svg.iso .ghost .left,
  svg.iso .ghost .right { fill: none; }
  svg.iso .ghost .top,
  svg.iso .ghost .edges { stroke-dasharray: 3.5 3; }
  svg.iso .fill-accent { fill: var(--iso-accent); stroke: none; }
  svg.iso .fill-etch { fill: var(--iso-etch); stroke: none; }
  svg.iso .fill-surface { fill: var(--iso-surface); stroke: var(--iso-edge); }
  svg.iso .light { fill: var(--iso-accent); stroke: none; }
  svg.iso .light-off { fill: var(--iso-etch); stroke: none; }
  svg.iso .leader { stroke: var(--iso-edge); stroke-width: 0.9; }
  svg.iso .anchor { fill: var(--iso-surface); stroke: var(--iso-edge); }
  svg.iso .name { fill: var(--muted); font-weight: 600; }
  svg.iso.iso--technical .name { font-weight: 400; }
  svg.iso .value { fill: var(--iso-ink); font-variant-numeric: tabular-nums; }

  .engineering-card .silmaril-inline-svg {
    display: inline-block;
    max-width: 100%;
    color: var(--text);
    vertical-align: middle;
  }

  .engineering-card .silmaril-inline-svg.silmaril-img--left {
    display: block;
    margin-left: 0;
    margin-right: auto;
  }

  .engineering-card .silmaril-inline-svg.silmaril-img--right {
    display: block;
    margin-left: auto;
    margin-right: 0;
  }

  .engineering-card .silmaril-callout {
    margin: 1rem 0;
    padding: calc(0.75rem * var(--slide-fit, 1)) calc(1rem * var(--slide-fit, 1));
    border-left: 4px solid var(--accent);
    border-radius: 6px;
    background: color-mix(in srgb, var(--accent) 10%, var(--surface));
  }

  .engineering-card .silmaril-callout-title {
    font-weight: 700;
    font-size: calc(0.88rem * var(--slide-fit, 1));
    letter-spacing: 0.03em;
    text-transform: uppercase;
    margin-bottom: 0.4rem;
    color: var(--accent);
  }

  .engineering-card .silmaril-callout > p:last-child {
    margin-bottom: 0;
  }

  .engineering-card .silmaril-callout--tip {
    border-left-color: #10b981;
    background: color-mix(in srgb, #10b981 10%, var(--surface));
  }
  .engineering-card .silmaril-callout--tip .silmaril-callout-title { color: #10b981; }

  .engineering-card .silmaril-callout--important {
    border-left-color: #a855f7;
    background: color-mix(in srgb, #a855f7 10%, var(--surface));
  }
  .engineering-card .silmaril-callout--important .silmaril-callout-title { color: #a855f7; }

  .engineering-card .silmaril-callout--warning {
    border-left-color: #f59e0b;
    background: color-mix(in srgb, #f59e0b 10%, var(--surface));
  }
  .engineering-card .silmaril-callout--warning .silmaril-callout-title { color: #f59e0b; }

  .engineering-card .silmaril-callout--caution {
    border-left-color: #ef4444;
    background: color-mix(in srgb, #ef4444 10%, var(--surface));
  }
  .engineering-card .silmaril-callout--caution .silmaril-callout-title { color: #ef4444; }

  .engineering-card .silmaril-math-block {
    margin: 1rem 0;
    text-align: center;
    font-size: calc(1.15rem * var(--slide-fit, 1));
    overflow-x: auto;
  }

  .engineering-card .silmaril-math-inline {
    display: inline;
  }

  .engineering-card__content blockquote,
  .engineering-card blockquote {
    margin: 0;
    padding: calc(0.75rem * var(--slide-fit, 1)) calc(1rem * var(--slide-fit, 1));
    border-left: 3px solid var(--accent);
    border-radius: 0 0.45rem 0.45rem 0;
    color: var(--muted);
    background: rgba(103, 211, 194, 0.08);
  }

  .engineering-card__content blockquote p,
  .engineering-card blockquote p {
    margin: 0;
    color: inherit;
  }

  .engineering-card__content blockquote p + p,
  .engineering-card blockquote p + p {
    margin-top: calc(0.5rem * var(--slide-fit, 1));
  }

  .engineering-card__content blockquote blockquote,
  .engineering-card blockquote blockquote {
    margin-top: calc(0.6rem * var(--slide-fit, 1));
    background: rgba(103, 211, 194, 0.06);
  }

  .engineering-card__content hr,
  .engineering-card hr {
    border: 0;
    border-top: 1px solid var(--border);
    margin: calc(0.1rem * var(--slide-fit, 1)) 0 calc(0.3rem * var(--slide-fit, 1));
  }

  .columns {
    display: flex;
    gap: calc(1.25rem * var(--slide-fit, 1));
  }

  .columns > .column {
    flex: 1 1 0;
    min-width: 0;
  }

  .engineering-grid {
    display: grid;
    grid-template-columns: repeat(var(--grid-cols, 3), minmax(0, 1fr));
    gap: calc(1rem * var(--slide-fit, 1));
    margin: 0.75rem 0;
  }

  .engineering-grid-card {
    padding: calc(0.85rem * var(--slide-fit, 1)) calc(1rem * var(--slide-fit, 1));
    border: 1px solid var(--border);
    border-radius: 10px;
    background: color-mix(in srgb, var(--surface) 75%, var(--bg));
    min-width: 0;
  }

  .engineering-grid-card > :first-child {
    margin-top: 0;
  }

  .engineering-grid-card > :last-child {
    margin-bottom: 0;
  }

  @media (max-width: 768px) {
    .columns {
      flex-direction: column;
    }
    .engineering-grid {
      grid-template-columns: 1fr;
    }
  }
`;

// Presentation-only drawer and fixed-slide print layout styles; excluded from
// scrolling documents so document output keeps natural flow and document print rules.
export const engineeringPresentationCss = `
  .silmaril-presenter-panel {
    position: fixed;
    left: 1rem;
    right: 1rem;
    bottom: 1rem;
    z-index: 40;
    max-height: 34vh;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 0.85rem 1.1rem;
    border-radius: 12px;
    border: 1px solid var(--border);
    background: rgba(15, 23, 38, 0.94);
    color: #f3f7ff;
    backdrop-filter: blur(10px);
    box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45);
    font-family: var(--font-sans);
    font-size: 0.95rem;
  }

  .silmaril-presenter-panel[hidden] {
    display: none;
  }

  .silmaril-presenter-header {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-wrap: wrap;
    border-bottom: 1px solid rgba(148, 163, 184, 0.25);
    padding-bottom: 0.45rem;
  }

  .silmaril-presenter-next {
    color: #9fb3cc;
    font-size: 0.85rem;
    margin-right: auto;
  }

  .silmaril-presenter-timer {
    font-family: var(--font-mono);
    font-weight: 600;
    color: #67d3c2;
  }

  .silmaril-presenter-btn {
    border: 1px solid rgba(148, 163, 184, 0.35);
    border-radius: 6px;
    background: rgba(30, 41, 59, 0.85);
    color: #f3f7ff;
    padding: 0.2rem 0.55rem;
    font-size: 0.8rem;
    cursor: pointer;
  }

  .silmaril-presenter-notes {
    overflow-y: auto;
    line-height: 1.5;
  }

  .silmaril-presenter-empty {
    color: #9fb3cc;
    font-style: italic;
    margin: 0;
  }

  @media print {
    @page {
      size: 1120px 820px;
      margin: 0;
    }

    html,
    body,
    body.engineering-theme {
      overflow: visible !important;
      height: auto !important;
      width: 1120px !important;
      margin: 0 !important;
      padding: 0 !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    #impress,
    #impress > div {
      position: static !important;
      transform: none !important;
      width: auto !important;
      height: auto !important;
    }

    .engineering-shell,
    .engineering-slide-progress,
    .engineering-slide-cue,
    .silmaril-presenter-panel,
    .step[data-id="overview"] {
      display: none !important;
    }

    .step:not([data-id="overview"]) {
      position: relative !important;
      transform: none !important;
      opacity: 1 !important;
      width: 1120px !important;
      height: 820px !important;
      margin: 0 !important;
      padding: 0 !important;
      page-break-after: always !important;
      break-after: page !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
    }

    .step:not([data-id="overview"]):last-of-type {
      page-break-after: auto !important;
      break-after: auto !important;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .engineering-toggle,
    .engineering-card {
      transition: none !important;
    }
  }
`;
