const fs = require('fs');
let content = fs.readFileSync('app/page.tsx', 'utf8');

const importAdmin = `import {
  fetchAllUsers, updateUserRole, fetchAllStores, updateStoreStatus, fetchAllProducts, updateProductStatus,
  fetchAllOrders, updateOrderStatus, fetchWithdrawRequests, updateWithdrawRequest, fetchTransactions,
  fetchReports, updateReportStatus, sendNotification, fetchCategories, addCategory, deleteCategory,
  fetchCoupons, addCoupon, deleteCoupon, fetchBanners, addBanner, deleteBanner, fetchSettings, saveSettings
} from '../lib/adminApi';`;

content = content.replace(
  `import { syncUserProfile } from '../lib/api';`,
  `import { syncUserProfile } from '../lib/api';\n${importAdmin}`
);

// We also need to add more icons to lucide-react import
content = content.replace(
  `} from 'lucide-react';`,
  `, List, Tag, Ticket, Percent, Image as ImageIcon, Mail, UserCheck, Eye, Store, ClipboardList, CreditCard, BellRing, Link2, Plus, Trash2 } from 'lucide-react';`
);

fs.writeFileSync('app/page.tsx', content);
