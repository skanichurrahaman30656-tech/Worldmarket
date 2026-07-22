const fs = require('fs');
let layout = fs.readFileSync('app/layout.tsx', 'utf8');

layout = layout.replace(
  "import { registerServiceWorker } from '../lib/registerSw';\n\nexport default function RootLayout({children}: {children: React.ReactNode}) {\n  if (typeof window !== 'undefined') { registerServiceWorker(); }",
  "export default function RootLayout({children}: {children: React.ReactNode}) {"
);
fs.writeFileSync('app/layout.tsx', layout);
