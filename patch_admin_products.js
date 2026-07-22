const fs = require('fs');
let content = fs.readFileSync('app/page.tsx', 'utf8');

const oldCode = `                             {activeTab === 'products' && (
                               <>
                                 <button onClick={() => handleAction('updateProductStatus', item.id, 'Approved')} className="text-emerald-600 hover:underline">Approve</button>
                                 <button onClick={() => handleAction('updateProductStatus', item.id, 'Rejected')} className="text-red-600 hover:underline">Reject</button>
                               </>
                             )}`;
                             
const newCode = `                             {activeTab === 'products' && (
                               <div className="flex flex-wrap gap-2">
                                 <button onClick={() => handleAction('updateProductStatus', item.id, 'Approved')} className="text-emerald-600 hover:underline">Approve</button>
                                 <button onClick={() => handleAction('updateProductStatus', item.id, 'Rejected')} className="text-red-600 hover:underline">Reject</button>
                                 <button onClick={() => handleAction('updateProductStatus', item.id, 'Featured')} className="text-amber-600 hover:underline">Feature</button>
                                 <button onClick={() => handleAction('updateProductStatus', item.id, 'Hidden')} className="text-slate-600 hover:underline">Hide</button>
                               </div>
                             )}`;
                             
if (content.includes(oldCode)) {
  content = content.replace(oldCode, newCode);
  fs.writeFileSync('app/page.tsx', content);
  console.log('Successfully patched AdminDashboard products tab');
} else {
  console.log('Failed to find AdminDashboard products tab');
}
