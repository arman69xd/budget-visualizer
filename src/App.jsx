import React, { useState, useEffect } from 'react';
import { Wallet, ArrowUpRight, ArrowDownRight, PlusCircle, Trash2, PieChart as PieIcon } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function App() {
  // 1. Core Component States loaded via LocalStorage
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('budget_tracker_txs');
    return saved ? JSON.parse(saved) : [
      { id: 1, text: 'Freelance Web Dev', amount: 12000, type: 'income', category: 'Work' },
      { id: 2, text: 'Mechanical Keyboard', amount: 4500, type: 'expense', category: 'Gadgets' },
      { id: 3, text: 'Coffee & Snacks', amount: 450, type: 'expense', category: 'Food' }
    ];
  });

  const [text, setText] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('Food');

  useEffect(() => {
    localStorage.setItem('budget_tracker_txs', JSON.stringify(transactions));
  }, [transactions]);

  // 2. Financial Metrics Formulas
  const income = transactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const expenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const netBalance = income - expenses;

  // 3. Reformat Data Structures specifically for Recharts Layouts
  const barChartData = [
    { name: 'Income', Amount: income, color: '#10b981' },
    { name: 'Expenses', Amount: expenses, color: '#ef4444' }
  ];

  // Grouping expenses dynamically by Category for the Pie Chart
  const expenseByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      const existing = acc.find(item => item.name === t.category);
      if (existing) {
        existing.value += t.amount;
      } else {
        acc.push({ name: t.category, value: t.amount });
      }
      return acc;
    }, []);

  const COLORS = ['#3b82f6', '#a855f7', '#f59e0b', '#ec4899', '#06b6d4'];

  // 4. Input Form Submission Interceptor
  const handleAddTransaction = (e) => {
    e.preventDefault();
    if (!text.trim() || !amount) return;

    const newTx = {
      id: Date.now(),
      text,
      amount: Math.abs(parseFloat(amount)),
      type,
      category: type === 'income' ? 'Salary/Inflow' : category
    };

    setTransactions([newTx, ...transactions]);
    setText('');
    setAmount('');
  };

  const deleteTransaction = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Block */}
        <header className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
              FinSight Dashboard
            </h1>
            <p className="text-slate-400 text-sm mt-1">Interactive personal budget architecture & metrics visualizer.</p>
          </div>
          <div className="flex items-center gap-2 bg-slate-800/60 px-4 py-2 rounded-xl border border-slate-700/50">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs text-slate-300 font-mono font-medium">Local Database: Synced</span>
          </div>
        </header>

        {/* Financial KPI Summary Cards Layout Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-slate-800/40 border border-slate-700/60 rounded-2xl p-6 backdrop-blur-sm shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm font-medium text-slate-400">Total Net Balance</span>
              <Wallet className="w-5 h-5 text-blue-400" />
            </div>
            <div className={`text-3xl font-bold tracking-tight ${netBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              ₹{netBalance.toLocaleString('en-IN')}
            </div>
          </div>

          <div className="bg-slate-800/40 border border-slate-700/60 rounded-2xl p-6 backdrop-blur-sm shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm font-medium text-slate-400">Total Income Flow</span>
              <ArrowUpRight className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="text-3xl font-bold tracking-tight text-emerald-400">
              ₹{income.toLocaleString('en-IN')}
            </div>
          </div>

          <div className="bg-slate-800/40 border border-slate-700/60 rounded-2xl p-6 backdrop-blur-sm shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm font-medium text-slate-400">Outflow Expenditures</span>
              <ArrowDownRight className="w-5 h-5 text-rose-400" />
            </div>
            <div className="text-3xl font-bold tracking-tight text-rose-400">
              ₹{expenses.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Data Analytics Plots and Chart Render Components */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Visual Bar Breakdown Chart Block */}
          <div className="bg-slate-800/30 border border-slate-800 rounded-2xl p-6 shadow-md">
            <h3 className="text-lg font-semibold text-slate-200 mb-6">Cashflow Distribution</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }}
                    itemStyle={{ color: '#f8fafc' }}
                  />
                  <Bar dataKey="Amount" radius={[8, 8, 0, 0]}>
                    {barChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Categorized Proportional Pie Distribution Chart */}
          <div className="bg-slate-800/30 border border-slate-800 rounded-2xl p-6 shadow-md">
            <h3 className="text-lg font-semibold text-slate-200 mb-6 flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-purple-400" /> Outflow Metrics by Category
            </h3>
            <div className="h-64 w-full flex items-center justify-center">
              {expenseByCategory.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseByCategory}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {expenseByCategory.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }}/>
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-sm text-slate-500 font-medium">No recorded custom expense metrics available yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Data Interaction and CRUD Forms Split Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Interaction Registry Form Panel */}
          <div className="bg-slate-800/40 border border-slate-700/50 p-6 rounded-2xl h-fit shadow-lg">
            <h3 className="text-lg font-semibold text-slate-200 mb-4">Log Transaction</h3>
            <form onSubmit={handleAddTransaction} className="space-y-4">
              <div>
                <label className="block text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">Transaction Title</label>
                <input 
                  type="text" value={text} onChange={(e) => setText(e.target.value)}
                  placeholder="e.g., Coursera Subscription" 
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">Amount (INR)</label>
                  <input 
                    type="number" value={amount} onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00" 
                    className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">Type Selector</label>
                  <select 
                    value={type} onChange={(e) => setType(e.target.value)}
                    className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-blue-500 transition-colors"
                  >
                    <option value="expense">Expense (-)</option>
                    <option value="income">Income (+)</option>
                  </select>
                </div>
              </div>

              {type === 'expense' && (
                <div>
                  <label className="block text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">Category Assignment</label>
                  <select 
                    value={category} onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-blue-500 transition-colors"
                  >
                    <option value="Food">Food & Dining</option>
                    <option value="Gadgets">Gadgets & Tech</option>
                    <option value="Transport">Transit & Travel</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Utilities">Utilities & Rent</option>
                  </select>
                </div>
              )}

              <button 
                type="submit"
                className="w-full mt-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-sm py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/30 transition-all active:scale-[0.98]"
              >
                <PlusCircle className="w-4 h-4" /> Register Entry
              </button>
            </form>
          </div>

          {/* Detailed Ledger Audit List Table */}
          <div className="lg:col-span-2 bg-slate-800/20 border border-slate-800/80 rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-200 mb-4">Transaction History Ledger</h3>
            <div className="space-y-3 overflow-y-auto max-h-[380px] pr-2">
              {transactions.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">No structural transaction data records present.</p>
              ) : (
                transactions.map((tx) => (
                  <div 
                    key={tx.id} 
                    className="flex justify-between items-center p-4 rounded-xl bg-slate-800/40 border border-slate-700/30 hover:border-slate-700/80 transition-all group"
                  >
                    <div className="flex flex-col gap-1">
                      <span className="font-medium text-sm text-slate-100">{tx.text}</span>
                      <span className="text-xs text-slate-400 px-2 py-0.5 rounded-full bg-slate-900 w-fit font-mono">
                        {tx.category}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <span className={`text-sm font-bold font-mono ${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {tx.type === 'income' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                      </span>
                      <button 
                        onClick={() => deleteTransaction(tx.id)}
                        className="text-slate-500 hover:text-rose-400 p-1 rounded-lg hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-all"
                        title="Delete entry record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}