const fs = require('fs');
const path = require('path');

const docsDir = path.join(__dirname, '..', 'docs');

// Find all HTML files in docs directory
function findHtmlFiles(dir) {
  const files = [];
  const items = fs.readdirSync(dir);
  
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      files.push(...findHtmlFiles(fullPath));
    } else if (item.endsWith('.html')) {
      files.push(fullPath);
    }
  }
  
  return files;
}

// CSS to inject
const darkThemeCSS = `
<style>
  :root {
    --bg-color: #0d1117;
    --bg-secondary: #161b22;
    --border-color: #30363d;
    --text-color: #c9d1d9;
    --text-muted: #8b949e;
    --accent: #3fb950;
    --link: #7ee787;
    --code-bg: #1f2428;
  }
  html, body {
    background-color: var(--bg-color) !important;
    color: var(--text-color) !important;
  }
  nav {
    background-color: var(--bg-secondary) !important;
    border-right: 1px solid var(--border-color) !important;
  }
  nav h2, nav h3 {
    color: var(--accent) !important;
  }
  nav a {
    color: var(--text-muted) !important;
  }
  nav a:hover, nav .active a {
    color: var(--accent) !important;
  }
  #main {
    background-color: var(--bg-color) !important;
  }
  h1, h2, h3, h4, h5, h6 {
    color: var(--text-color) !important;
  }
  h1, .page-title {
    color: var(--accent) !important;
  }
  a {
    color: var(--link) !important;
  }
  a:hover {
    color: var(--accent) !important;
  }
  pre, code, .prettyprint {
    background-color: var(--code-bg) !important;
    color: var(--text-color) !important;
    border: 1px solid var(--border-color) !important;
  }
  table {
    background-color: var(--bg-secondary) !important;
    border-collapse: collapse !important;
  }
  th {
    background-color: var(--bg-secondary) !important;
    color: var(--accent) !important;
    border: 1px solid var(--border-color) !important;
  }
  td {
    color: var(--text-color) !important;
    border: 1px solid var(--border-color) !important;
  }
  tr:nth-child(even) {
    background-color: var(--bg-secondary) !important;
  }
  tr:nth-child(odd) {
    background-color: var(--bg-color) !important;
  }
  .type-signature {
    color: var(--accent) !important;
  }
  .signature {
    color: var(--text-muted) !important;
  }
  .description, p, li {
    color: var(--text-color) !important;
  }
  footer {
    background-color: var(--bg-secondary) !important;
    color: var(--text-muted) !important;
    border-top: 1px solid var(--border-color) !important;
  }
  #search {
    background-color: var(--bg-secondary) !important;
    color: var(--text-color) !important;
    border: 1px solid var(--border-color) !important;
  }
  .pln { color: var(--text-color) !important; }
  .str { color: #7ee787 !important; }
  .kwd { color: #ff7b72 !important; }
  .com { color: var(--text-muted) !important; }
  .typ { color: #ffa657 !important; }
  .lit { color: #79c0ff !important; }
  .tag { color: #7ee787 !important; }
  .atn { color: #79c0ff !important; }
  .atv { color: #a5d6ff !important; }
  .fun { color: #d2a8ff !important; }
  article, section, .container-overview {
    background-color: var(--bg-color) !important;
  }
  dl {
    background-color: var(--bg-secondary) !important;
    border: 1px solid var(--border-color) !important;
    padding: 10px !important;
    border-radius: 4px !important;
  }
  dt {
    color: var(--accent) !important;
  }
  dd {
    color: var(--text-color) !important;
  }
  .params, .props {
    border-color: var(--border-color) !important;
  }
  .source-link {
    color: var(--link) !important;
  }
  .ancestors a {
    color: var(--text-muted) !important;
  }
  input, button {
    background-color: var(--bg-secondary) !important;
    color: var(--text-color) !important;
    border: 1px solid var(--border-color) !important;
  }
</style>
`;

// Inject CSS into HTML files
const htmlFiles = findHtmlFiles(docsDir);

for (const file of htmlFiles) {
  let content = fs.readFileSync(file, 'utf8');
  
  // Inject before </head>
  if (!content.includes('--bg-color')) {
    content = content.replace('</head>', darkThemeCSS + '\n</head>');
    fs.writeFileSync(file, content);
    console.log(`Injected dark theme: ${path.basename(file)}`);
  }
}

console.log(`\nDark theme applied to ${htmlFiles.length} files.`);