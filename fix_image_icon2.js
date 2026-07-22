const fs = require('fs');
let content = fs.readFileSync('app/page.tsx', 'utf8');

const regex = /Image as ImageIcon/g;
let matchCount = 0;
content = content.replace(regex, (match) => {
  matchCount++;
  if (matchCount === 2) {
    return ''; // Remove the second one
  }
  return match;
});

// Since the string becomes `Ticket, , Store`, we need to fix commas.
content = content.replace(/,\s*,/g, ',');

fs.writeFileSync('app/page.tsx', content);
