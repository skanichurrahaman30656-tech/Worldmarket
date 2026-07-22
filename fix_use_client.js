const fs = require('fs');
let content = fs.readFileSync('app/page.tsx', 'utf8');

// Remove import Link from the top if it's there
content = content.replace('import Link from "next/link";\n', '');
// Re-insert after "use client";
content = content.replace("'use client';", "'use client';\nimport Link from \"next/link\";");

fs.writeFileSync('app/page.tsx', content);
