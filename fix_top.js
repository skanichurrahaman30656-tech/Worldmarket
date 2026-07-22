const fs = require('fs');
let content = fs.readFileSync('app/page.tsx', 'utf8');

content = content.replace("/* eslint-disable @next/next/no-img-element */\n'use client';", "'use client';\n/* eslint-disable @next/next/no-img-element */");

fs.writeFileSync('app/page.tsx', content);
