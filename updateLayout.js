const fs = require('fs');
let layout = fs.readFileSync('app/layout.tsx', 'utf8');

if (!layout.includes('registerServiceWorker()')) {
  layout = layout.replace(
    'export default function RootLayout({children}: {children: React.ReactNode}) {',
    "import { registerServiceWorker } from '../lib/registerSw';\n\nexport default function RootLayout({children}: {children: React.ReactNode}) {\n  if (typeof window !== 'undefined') { registerServiceWorker(); }"
  );
  fs.writeFileSync('app/layout.tsx', layout);
}
