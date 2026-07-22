const fs = require('fs');
let content = fs.readFileSync('app/page.tsx', 'utf8');

content = content.replace(
  /type ViewState = 'home' \| 'product' \| 'seller-dashboard' \| 'admin-dashboard' \| 'login' \| 'messages' \| 'settings' \| 'help-center';/,
  `type ViewState = 'home' | 'product' | 'seller-dashboard' | 'admin-dashboard' | 'buyer-dashboard' | 'login' | 'messages' | 'settings' | 'help-center';`
);

fs.writeFileSync('app/page.tsx', content);
