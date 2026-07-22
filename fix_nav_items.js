const fs = require('fs');
let content = fs.readFileSync('app/page.tsx', 'utf8');

// Fix 1: SellerDashboard NavItem
content = content.replace(
  `  const NavItem = ({ id, icon: Icon, label }: { id: string, icon: any, label: string }) => (
    <button onClick={() => setActiveTab(id as any)} className={\`px-6 py-3.5 flex items-center text-sm transition-colors \${activeTab === id ? 'font-black text-blue-600 bg-blue-50 border-r-4 border-blue-600' : 'font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900'}\`}>
      <Icon className={\`w-5 h-5 mr-4 \${activeTab === id ? '' : 'text-slate-400'}\`} /> {label}
    </button>
  );`,
  `  const renderNavItem = (id: string, Icon: any, label: string) => (
    <button key={id} onClick={() => setActiveTab(id as any)} className={\`px-6 py-3.5 flex items-center text-sm transition-colors \${activeTab === id ? 'font-black text-blue-600 bg-blue-50 border-r-4 border-blue-600' : 'font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900'}\`}>
      <Icon className={\`w-5 h-5 mr-4 \${activeTab === id ? '' : 'text-slate-400'}\`} /> {label}
    </button>
  );`
);

// Fix 2: AdminDashboard NavItem
content = content.replace(
  `  const NavItem = ({ id, icon: Icon, label }: { id: string, icon: any, label: string }) => (
    <button onClick={() => setActiveTab(id)} className={\`px-6 py-4 flex items-center text-sm font-black text-left \${activeTab === id ? 'text-blue-600 bg-blue-50 border-l-4 border-blue-600' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 border-l-4 border-transparent transition-colors'}\`}>
      <Icon className="w-5 h-5 mr-3" /> {label}
    </button>
  );`,
  `  const renderNavItem = (id: string, Icon: any, label: string) => (
    <button key={id} onClick={() => setActiveTab(id as any)} className={\`px-6 py-4 flex items-center text-sm font-black text-left \${activeTab === id ? 'text-blue-600 bg-blue-50 border-l-4 border-blue-600' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 border-l-4 border-transparent transition-colors'}\`}>
      <Icon className="w-5 h-5 mr-3" /> {label}
    </button>
  );`
);

content = content.replace(/<NavItem id="([^"]+)" icon=\{([^}]+)\} label="([^"]+)" \/>/g, (match, id, icon, label) => {
  return `{renderNavItem("${id}", ${icon}, "${label}")}`;
});


fs.writeFileSync('app/page.tsx', content);
console.log('Fixed NavItems');
