const fs = require('fs');
let page = fs.readFileSync('app/page.tsx', 'utf8');

// Inject Buyer Dashboard routing
page = page.replace(
  "{currentView === 'help-center' && <HelpCenterView />}",
  "{currentView === 'help-center' && <HelpCenterView />}\n        {currentView === 'buyer-dashboard' && <BuyerDashboard onBack={() => navigateTo('home')} />}"
);

// Inject Service Worker registration
page = page.replace(
  "window.addEventListener('offline', handleOffline);",
  "window.addEventListener('offline', handleOffline);\n    if ('serviceWorker' in navigator) {\n      navigator.serviceWorker.register('/sw.js').catch(console.error);\n    }"
);

fs.writeFileSync('app/page.tsx', page);
