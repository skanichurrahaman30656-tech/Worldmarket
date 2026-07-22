const fs = require('fs');
let content = fs.readFileSync('app/page.tsx', 'utf8');

const adminNav = `{renderNavItem("wallet", DollarSign, "Platform Wallet")}`;
content = content.replace(
  /\{renderNavItem\("settings", Settings, "App Settings"\)\}/,
  `{renderNavItem("settings", Settings, "App Settings")}\n              {renderNavItem("wallet", DollarSign, "Platform Wallet")}`
);

const adminWalletView = `
          {activeTab === 'wallet' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-black text-slate-900">Platform Wallet & Commission</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-2xl p-6 border-2 border-slate-100 shadow-sm">
                  <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Total Platform Earnings</p>
                  <h3 className="text-3xl font-black text-blue-600">$42,109.00</h3>
                  <p className="text-xs text-slate-400 mt-2">10% commission on all completed sales</p>
                </div>
                <div className="bg-white rounded-2xl p-6 border-2 border-slate-100 shadow-sm">
                  <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Available to Withdraw</p>
                  <h3 className="text-3xl font-black text-green-600">$18,450.00</h3>
                  <button className="mt-4 w-full bg-slate-900 text-white font-bold py-2 rounded-xl hover:bg-slate-800 transition-colors">
                    Withdraw to Bank
                  </button>
                </div>
                <div className="bg-white rounded-2xl p-6 border-2 border-slate-100 shadow-sm">
                  <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Pending Withdrawals</p>
                  <h3 className="text-3xl font-black text-amber-500">12 Requests</h3>
                  <button className="mt-4 w-full bg-amber-100 text-amber-700 font-bold py-2 rounded-xl hover:bg-amber-200 transition-colors">
                    Review Requests
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border-2 border-slate-100 overflow-hidden mt-8">
                <div className="p-6 border-b-2 border-slate-100 flex justify-between items-center">
                  <h3 className="text-lg font-black text-slate-900">Platform Commission History</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b-2 border-slate-100">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-wider">Source Order</th>
                        <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-wider">Order Value</th>
                        <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-wider">Commission (10%)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[
                        { date: 'Oct 24, 2023', order: 'ORD-8493', value: '$899.00', comm: '+$89.90' },
                        { date: 'Oct 24, 2023', order: 'ORD-8492', value: '$199.00', comm: '+$19.90' },
                        { date: 'Oct 23, 2023', order: 'ORD-8488', value: '$1,299.00', comm: '+$129.90' },
                      ].map((tx, i) => (
                        <tr key={i} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{tx.date}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{tx.order}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{tx.value}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-green-600">
                            {tx.comm}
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
  /\{\/\* Content \*\/\}\n\s*<div className="flex-1 overflow-x-hidden">/,
  `{/* Content */}\n          <div className="flex-1 overflow-x-hidden">\n${adminWalletView}`
);

fs.writeFileSync('app/page.tsx', content);
