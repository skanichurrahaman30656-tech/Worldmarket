const fs = require('fs');
const content = fs.readFileSync('app/page.tsx', 'utf8');

const startIdx = content.indexOf('function SellerDashboard() {');
let endIdx = -1;
if (startIdx !== -1) {
  let depth = 0;
  let i = startIdx;
  while (i < content.length) {
    if (content[i] === '{') depth++;
    else if (content[i] === '}') {
      depth--;
      if (depth === 0) {
        endIdx = i;
        break;
      }
    }
    i++;
  }
}
console.log(startIdx, endIdx);
