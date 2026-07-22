const fs = require('fs');
const lines = fs.readFileSync('/project/app/page.tsx', 'utf8').split('\n');

console.log("--- line 15-25 ---");
for(let i=15; i<25; i++) console.log((i+1) + ": " + lines[i]);

console.log("\n--- line 470-490 ---");
for(let i=470; i<490; i++) console.log((i+1) + ": " + lines[i]);

console.log("\n--- line 1585-1595 ---");
for(let i=1585; i<1595; i++) console.log((i+1) + ": " + lines[i]);

