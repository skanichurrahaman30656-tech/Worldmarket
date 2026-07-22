const fs = require('fs');
let content = fs.readFileSync('app/page.tsx', 'utf8');

const walletNav = `<NavItem id="wallet" icon={DollarSign} label="Wallet & Earnings" />`;
content = content.replace(
  /<NavItem id="verification" icon=\{BadgeCheck\} label="Verification" \/>/,
  `<NavItem id="verification" icon={BadgeCheck} label="Verification" />\n            <NavItem id="wallet" icon={DollarSign} label="Wallet & Earnings" />`
);

const renderNavItemWallet = `{renderNavItem("wallet", DollarSign, "Wallet & Earnings")}`;
content = content.replace(
  /\{renderNavItem\("verification", BadgeCheck, "Verification"\)\}/,
  `{renderNavItem("verification", BadgeCheck, "Verification")}\n            {renderNavItem("wallet", DollarSign, "Wallet & Earnings")}`
);


// We need to add the Wallet view inside SellerDashboard
const walletView = `
        {activeTab === 'wallet' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-slate-900">Wallet & Earnings</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl p-6 border-2 border-slate-100 shadow-sm">
                <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Available Balance</p>
                <h3 className="text-3xl font-black text-green-600">$1,240.50</h3>
                <button className="mt-4 w-full bg-green-600 text-white font-bold py-2 rounded-xl hover:bg-green-700 transition-colors">
                  Withdraw Funds
                </button>
              </div>
              <div className="bg-white rounded-2xl p-6 border-2 border-slate-100 shadow-sm">
                <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Pending Clearance</p>
                <h3 className="text-3xl font-black text-amber-500">$450.00</h3>
                <p className="text-xs text-slate-400 mt-2">Available after order completion</p>
              </div>
              <div className="bg-white rounded-2xl p-6 border-2 border-slate-100 shadow-sm">
                <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Total Earned</p>
                <h3 className="text-3xl font-black text-blue-600">$12,450.00</h3>
                <p className="text-xs text-slate-400 mt-2">Lifetime earnings (after commission)</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border-2 border-slate-100 overflow-hidden mt-8">
              <div className="p-6 border-b-2 border-slate-100 flex justify-between items-center">
                <h3 className="text-lg font-black text-slate-900">Recent Transactions</h3>
                <button className="text-blue-600 font-bold text-sm hover:underline">View All</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b-2 border-slate-100">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-wider">Description</th>
                      <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-wider">Amount</th>
                      <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[
                      { date: 'Oct 24, 2023', desc: 'Order #ORD-8493 - iPhone 13 Pro', amount: '+$899.00', status: 'Pending', type: 'credit' },
                      { date: 'Oct 22, 2023', desc: 'Withdrawal to Bank Account (...4932)', amount: '-$500.00', status: 'Completed', type: 'debit' },
                      { date: 'Oct 20, 2023', desc: 'Order #ORD-7231 - Airpods Pro', amount: '+$199.00', status: 'Completed', type: 'credit' },
                    ].map((tx, i) => (
                      <tr key={i} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{tx.date}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{tx.desc}</td>
                        <td className={\`px-6 py-4 whitespace-nowrap text-sm font-black \${tx.type === 'credit' ? 'text-green-600' : 'text-slate-900'}\`}>
                          {tx.amount}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className={\`px-3 py-1 rounded-full text-xs font-bold \${
                            tx.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                          }\`}>
                            {tx.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
`;

content = content.replace(
  /\{\/\* Content \*\/\}\n\s*<div className="flex-1">/,
  `{/* Content */}\n        <div className="flex-1">\n${walletView}`
);

fs.writeFileSync('app/page.tsx', content);
