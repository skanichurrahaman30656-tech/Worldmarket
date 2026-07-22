const fs = require('fs');
let content = fs.readFileSync('app/page.tsx', 'utf8');
content = content.replace(
  '<a href="/store/techelectro" className="px-6 py-3.5 flex items-center text-sm font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors"><Globe className="w-5 h-5 mr-4 text-slate-400" /> View Public Store</a>',
  '<Link href="/store/techelectro" className="px-6 py-3.5 flex items-center text-sm font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors"><Globe className="w-5 h-5 mr-4 text-slate-400" /> View Public Store</Link>'
);
fs.writeFileSync('app/page.tsx', content);
