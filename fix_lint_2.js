const fs = require('fs');
let content = fs.readFileSync('app/page.tsx', 'utf8');

content = content.replace(
  `You haven't followed any stores yet.`,
  `You haven&apos;t followed any stores yet.`
);

fs.writeFileSync('app/page.tsx', content);
