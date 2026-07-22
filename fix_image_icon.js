const fs = require('fs');
let content = fs.readFileSync('app/page.tsx', 'utf8');

// There are multiple "Image as ImageIcon" in the imports
content = content.replace(', Image as ImageIcon, Store, CreditCard, BellRing', ', Store, CreditCard, BellRing');

fs.writeFileSync('app/page.tsx', content);
