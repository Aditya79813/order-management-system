import { useState, useEffect } from 'react';
import {
  Users,
  Package,
  ShoppingCart,
  LayoutDashboard,
  Settings,
  Search,
  Plus,
  Printer,
  Filter,
  ChevronRight,
  UserPlus,
  PackagePlus,
  RefreshCw,
  Bell
} from 'lucide-react';
import { userApi, inventoryApi, orderApi } from './api/omsApi';

type Tab = 'dashboard' | 'users' | 'inventory' | 'orders' | 'settings';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('orders');
  const [users, setUsers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  // Forms
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [productName, setProductName] = useState('');
  const [productQty, setProductQty] = useState(0);
  const [orderUserId, setOrderUserId] = useState('');
  const [orderProductId, setOrderProductId] = useState('');
  const [orderQty, setOrderQty] = useState(1);

  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' | null }>({ text: '', type: null });
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState<'user' | 'product' | 'order' | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [u, p] = await Promise.all([userApi.getUsers(), inventoryApi.getProducts()]);
      setUsers(u || []);
      setProducts(p || []);
    } catch (e) {
      console.error(e);
      showNotification('Failed to fetch data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (text: string, type: 'success' | 'error') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: null }), 5000);
  };

  const handleCreateUser = async () => {
    try {
      await userApi.createUser({ name: userName, email: userEmail });
      setUserName(''); setUserEmail('');
      setShowModal(null);
      await fetchData();
      showNotification('User created!', 'success');
    } catch (e) { showNotification('Error creating user.', 'error'); }
  };

  const handleAddProduct = async () => {
    try {
      await inventoryApi.addProduct({ name: productName, quantity: productQty });
      setProductName(''); setProductQty(0);
      setShowModal(null);
      await fetchData();
      showNotification('Product added!', 'success');
    } catch (e) { showNotification('Error adding product.', 'error'); }
  };

  const handlePlaceOrder = async () => {
    if (!orderUserId || !orderProductId) return showNotification('Select user and product', 'error');
    try {
      const res = await orderApi.placeOrder({
        userId: parseInt(orderUserId),
        productId: parseInt(orderProductId),
        quantity: orderQty
      });
      setShowModal(null);
      showNotification(`Order ${res.status}`, res.status.includes('FAILED') ? 'error' : 'success');
      await fetchData();
    } catch (e) { showNotification('Order failed.', 'error'); }
  };

  const SidebarItem = ({ id, icon: Icon, label }: { id: Tab, icon: any, label: string }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`w-full flex flex-col items-center py-4 transition-colors ${activeTab === id ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'
        }`}
    >
      <Icon size={24} />
      <span className="text-[10px] mt-1 font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-slate-100 font-sans text-slate-900 overflow-hidden">
      {/* 1. Primary Sidebar */}
      <aside className="w-20 bg-slate-900 flex flex-col items-center py-4 flex-shrink-0">
        <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg flex items-center justify-center mb-10 shadow-lg shadow-primary-900/40">
          <ShoppingCart className="text-white" size={24} />
        </div>
        <SidebarItem id="dashboard" icon={LayoutDashboard} label="DASH" />
        <SidebarItem id="orders" icon={ShoppingCart} label="ORDERS" />
        <SidebarItem id="inventory" icon={Package} label="STOCK" />
        <SidebarItem id="users" icon={Users} label="USERS" />
        <div className="mt-auto">
          <SidebarItem id="settings" icon={Settings} label="CONFIG" />
        </div>
      </aside>

      {/* 2. Secondary Sidebar (Filters) */}
      <aside className="w-64 bg-slate-800 text-slate-300 flex flex-col flex-shrink-0 border-r border-slate-700">
        <div className="p-4 border-b border-slate-700 bg-slate-900/50">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">View Category</h2>
          <div className="space-y-1">
            <button className="w-full text-left px-3 py-2 rounded bg-primary-600/10 text-primary-400 border-l-2 border-primary-500 font-medium text-sm flex justify-between items-center">
              All Orders <span className="text-xs bg-primary-500/20 px-1.5 rounded">234</span>
            </button>
            {['In Processing', 'Waiting for Stock', 'Ready to Ship', 'Shipped'].map(item => (
              <button key={item} className="w-full text-left px-3 py-2 rounded hover:bg-slate-700 text-sm transition-colors">
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 space-y-6 overflow-y-auto">
          <div>
            <label className="text-[10px] font-bold uppercase text-slate-500 block mb-2">Order Date Range</label>
            <div className="bg-slate-900/40 rounded p-2 text-xs flex items-center justify-between border border-slate-700 cursor-pointer hover:border-slate-500 transition-colors">
              <span>All Dates</span>
              <ChevronRight size={14} className="text-slate-600" />
            </div>
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-slate-500 block mb-2">Order Weight</label>
            <select className="w-full bg-slate-900/40 border border-slate-700 rounded p-2 text-xs outline-none">
              <option>Any Weight</option>
              <option>Light (&lt;1kg)</option>
              <option>Heavy (&gt;1kg)</option>
            </select>
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-slate-500 block mb-2">Country</label>
            <select className="w-full bg-slate-900/40 border border-slate-700 rounded p-2 text-xs outline-none">
              <option>All Locations</option>
              <option>United Kingdom</option>
              <option>United States</option>
              <option>Germany</option>
            </select>
          </div>
        </div>
      </aside>

      {/* 3. Main Content Wrapper */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header className="h-14 bg-primary-600 text-white flex items-center px-6 justify-between flex-shrink-0 shadow-md relative z-20">
          <div className="flex items-center space-x-2 text-sm font-medium">
            <span className="opacity-70">Orders</span>
            <ChevronRight size={14} className="opacity-50" />
            <span>All Items</span>
          </div>
          <div className="flex items-center space-x-6">
            <div className="relative">
              <Bell size={18} className="opacity-80 cursor-pointer hover:opacity-100" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 border-2 border-primary-600 rounded-full"></span>
            </div>
            <div className="flex items-center space-x-2 cursor-pointer hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold text-xs border border-white/30">AD</div>
              <span className="text-sm">Admin</span>
            </div>
          </div>
        </header>

        {/* Action Bar */}
        <div className="h-16 bg-white border-b border-slate-200 flex items-center px-6 justify-between flex-shrink-0">
          <div className="flex-1 max-w-xl relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              className="w-full pl-10 pr-4 py-2 bg-slate-100 border-transparent rounded-lg text-sm focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
              placeholder="Search by product name or user email..."
            />
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowModal('order')}
              className="px-4 py-2 bg-primary-600 text-white rounded-md text-sm font-bold flex items-center shadow-lg shadow-primary-200 hover:bg-primary-700 transition-all active:scale-95"
            >
              <Plus size={18} className="mr-1.5" /> NEW ORDER
            </button>
            <div className="h-8 w-px bg-slate-200 mx-2"></div>
            <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"><Printer size={18} /></button>
            <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"><Filter size={18} /></button>
            <button onClick={fetchData} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"><RefreshCw size={18} className={loading ? 'animate-spin' : ''} /></button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-6 bg-slate-50">
          {message.text && (
            <div className={`mb-6 p-3 rounded-md text-sm font-medium flex items-center shadow-sm animate-in fade-in slide-in-from-top-2 duration-300 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}>
              <div className={`w-2 h-2 rounded-full mr-3 ${message.type === 'success' ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
              {message.text}
            </div>
          )}

          {/* Table Container */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                  <th className="px-6 py-4 w-12"><input type="checkbox" className="rounded" /></th>
                  <th className="px-6 py-4">Item Details</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">In Stock / Owner</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 italic transition-all duration-500">
                {activeTab === 'orders' ? (
                  products.map((p, idx) => (
                    <tr key={p.id} className="hover:bg-primary-50/30 group transition-colors not-italic">
                      <td className="px-6 py-5"><input type="checkbox" className="rounded text-primary-600" /></td>
                      <td className="px-6 py-5">
                        <div className="flex items-center">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center mr-4 text-white font-bold shadow-sm ${['bg-amber-500', 'bg-blue-500', 'bg-emerald-500', 'bg-purple-500', 'bg-rose-500'][idx % 5]
                            }`}>
                            {p.name.charAt(0)}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-slate-900 group-hover:text-primary-700 transition-colors">{p.name}</div>
                            <div className="text-xs text-slate-500 mt-1">#PR-100{p.id} • SKU: OPT-{p.id * 7}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border ${p.quantity > 5 ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                          }`}>
                          {p.quantity > 0 ? 'Ready to Ship' : 'Out of Stock'}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="text-sm font-medium text-slate-900">{p.quantity} units</div>
                        <div className="text-xs text-slate-400 mt-1">Updated 2m ago</div>
                      </td>
                    </tr>
                  ))
                ) : activeTab === 'users' ? (
                  users.map((u) => (
                    <tr key={u.id} className="hover:bg-primary-50/30 not-italic">
                      <td className="px-6 py-5"><input type="checkbox" className="rounded" /></td>
                      <td className="px-6 py-5 flex items-center">
                        <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center mr-4">
                          <Users className="text-slate-500" size={18} />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-900">{u.name}</div>
                          <div className="text-xs text-slate-500">{u.email}</div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-bold rounded border border-blue-100 uppercase uppercase">Customer</span>
                      </td>
                      <td className="px-6 py-5 text-right font-mono text-xs text-slate-400 uppercase tracking-tighter">GB</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-20 text-center not-italic">
                      <div className="text-slate-400 flex flex-col items-center">
                        <Search size={48} className="mb-4 opacity-20" />
                        <p className="text-lg font-medium">Select a tab or category to view data</p>
                        <p className="text-sm opacity-60">Use the sidebar to navigate through the microservices</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Floating Action Buttons or Modals */}
      <div className="fixed bottom-8 right-8 flex flex-col space-y-3 z-50">
        <button onClick={() => setShowModal('user')} className="w-12 h-12 bg-white text-slate-600 rounded-full shadow-xl flex items-center justify-center hover:bg-slate-50 transition-all hover:scale-110 border border-slate-200"><UserPlus size={20} /></button>
        <button onClick={() => setShowModal('product')} className="w-12 h-12 bg-white text-slate-600 rounded-full shadow-xl flex items-center justify-center hover:bg-slate-50 transition-all hover:scale-110 border border-slate-200"><PackagePlus size={20} /></button>
      </div>

      {/* Basic Overlays for Forms */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-bold">
                {showModal === 'user' ? 'Add New User' : showModal === 'product' ? 'Register Product' : 'Quick Order'}
              </h3>
              <button onClick={() => setShowModal(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <div className="p-6 space-y-4">
              {showModal === 'user' ? (
                <>
                  <input className="w-full px-4 py-3 bg-slate-50 rounded-lg outline-none focus:ring-2 focus:ring-primary-500" placeholder="Full Name" value={userName} onChange={e => setUserName(e.target.value)} />
                  <input className="w-full px-4 py-3 bg-slate-50 rounded-lg outline-none focus:ring-2 focus:ring-primary-500" placeholder="Email" value={userEmail} onChange={e => setUserEmail(e.target.value)} />
                  <button onClick={handleCreateUser} className="w-full py-3 bg-primary-600 text-white font-bold rounded-lg shadow-lg hover:bg-primary-700 transition-all">Create Account</button>
                </>
              ) : showModal === 'product' ? (
                <>
                  <input className="w-full px-4 py-3 bg-slate-50 rounded-lg outline-none focus:ring-2 focus:ring-primary-500" placeholder="Product Name" value={productName} onChange={e => setProductName(e.target.value)} />
                  <input type="number" className="w-full px-4 py-3 bg-slate-50 rounded-lg outline-none focus:ring-2 focus:ring-primary-500" placeholder="Initial Inventory Qty" value={productQty} onChange={e => setProductQty(parseInt(e.target.value) || 0)} />
                  <button onClick={handleAddProduct} className="w-full py-3 bg-slate-900 text-white font-bold rounded-lg shadow-lg hover:bg-slate-800 transition-all">Add to Stock</button>
                </>
              ) : (
                <>
                  <select className="w-full px-4 py-3 bg-slate-50 rounded-lg outline-none focus:ring-2 focus:ring-primary-500" value={orderUserId} onChange={e => setOrderUserId(e.target.value)}>
                    <option value="">Select Customer</option>
                    {users.map((u: any) => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                  <select className="w-full px-4 py-3 bg-slate-50 rounded-lg outline-none focus:ring-2 focus:ring-primary-500" value={orderProductId} onChange={e => setOrderProductId(e.target.value)}>
                    <option value="">Select Item</option>
                    {products.map((p: any) => <option key={p.id} value={p.id}>{p.name} ({p.quantity} left)</option>)}
                  </select>
                  <div className="flex items-center space-x-4 p-4 border rounded-xl bg-slate-50">
                    <span className="text-sm font-bold text-slate-500">QTY</span>
                    <input type="number" className="w-full bg-transparent outline-none text-xl font-bold" value={orderQty} onChange={e => setOrderQty(parseInt(e.target.value) || 1)} />
                  </div>
                  <button onClick={handlePlaceOrder} className="w-full py-4 bg-primary-600 text-white font-bold rounded-xl shadow-xl hover:bg-primary-700 transition-all text-lg">Place Order Now</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
