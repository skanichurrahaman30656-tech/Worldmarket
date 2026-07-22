const fs = require('fs');
let content = fs.readFileSync('app/page.tsx', 'utf8');

// The issue is that the old HomeView is still there starting at line 747.
// We need to remove from line 747 until the end of that old HomeView function.
const lines = content.split('\n');
let startLine = -1;
let endLine = -1;

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes(': { onProductClick: (id: number) => void }) {')) {
    startLine = i;
    break;
  }
}

if (startLine !== -1) {
  let depth = 1; // Since we found the opening brace at startLine
  for (let i = startLine + 1; i < lines.length; i++) {
    if (lines[i].includes('{')) {
      const openCount = (lines[i].match(/\{/g) || []).length;
      depth += openCount;
    }
    if (lines[i].includes('}')) {
      const closeCount = (lines[i].match(/\}/g) || []).length;
      depth -= closeCount;
    }
    if (depth === 0) {
      endLine = i;
      break;
    }
  }
}

if (startLine !== -1 && endLine !== -1) {
  lines.splice(startLine, endLine - startLine + 1);
  fs.writeFileSync('app/page.tsx', lines.join('\n'));
  console.log('Successfully fixed HomeView duplicate');
} else {
  console.log('Could not find duplicate to fix');
}
