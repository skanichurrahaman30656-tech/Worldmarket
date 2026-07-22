const fs = require('fs');
// Let's create an empty next-env.d.ts if it's missing, or update tsconfig.
if (!fs.existsSync('next-env.d.ts')) {
  fs.writeFileSync('next-env.d.ts', '/// <reference types="next" />\n/// <reference types="next/image-types/global" />\n/// <reference types="next/navigation-types/compat/navigation" />\n');
}
