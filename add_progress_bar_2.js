const fs = require('fs');
let content = fs.readFileSync('app/page.tsx', 'utf8');

const regex = /\{imageFiles\.map\(\(file, i\) => \([\s\S]*?<\/div>\s*\)\)\}\s*<\/div>\s*<\/div>/;

const match = content.match(regex);
if (match) {
  const replacement = match[0].replace('</div>\n            </div>', `</div>\n              {uploadProgress > 0 && (\n                <div className="w-full bg-slate-200 rounded-full h-2.5 mt-4">\n                  <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" style={{ width: \`\${uploadProgress}%\` }}></div>\n                </div>\n              )}\n            </div>`);
  content = content.replace(match[0], replacement);
  fs.writeFileSync('app/page.tsx', content);
  console.log('Added progress bar');
} else {
  console.log('Could not find regex match');
}
