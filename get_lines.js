const fs = require('fs');
const lines = fs.readFileSync('/project/app/page.tsx', 'utf8').split('\n');
console.log("\n--- line 440-460 ---");
for(let i=440; i<460; i++) console.log((i+1) + ": " + lines[i]);
