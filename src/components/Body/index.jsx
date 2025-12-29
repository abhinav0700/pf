import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion' // eslint-disable-line no-unused-vars
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import jsPDF from 'jspdf'
import './index.css'

const FinanceManager = () => {
  const [balance, setBalance] = useState(0)
  const [amount, setAmount] = useState('')
  const [type, setType] = useState('income')
  const [category, setCategory] = useState('salary')
  const [description, setDescription] = useState('')
  const [transactions, setTransactions] = useState([])
  const [activeTab, setActiveTab] = useState('dashboard')
  const [showInitialBalanceModal, setShowInitialBalanceModal] = useState(() => {
    return !localStorage.getItem('initialBalance')
  })
  const [initialBalance, setInitialBalance] = useState('')

  useEffect(() => {
    const savedBalance = localStorage.getItem('initialBalance')
    const savedTransactions = localStorage.getItem('transactions')

    if (savedBalance) {
      setBalance(Number(savedBalance))
    }

    if (savedTransactions) {
      setTransactions(JSON.parse(savedTransactions))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions))
  }, [transactions])

  const categories = {
    income: ['salary', 'freelance', 'investment', 'business', 'other'],
    expense: ['food', 'transport', 'entertainment', 'bills', 'shopping', 'healthcare', 'education', 'other']
  }

  const handleInitialBalanceSubmit = () => {
    const value = Number(initialBalance)
    if (value >= 0) {
      setBalance(value)
      localStorage.setItem('initialBalance', value.toString())
      setShowInitialBalanceModal(false)
    }
  }

  const handleSubmit = () => {
    const value = Number(amount)
    if (!value || value <= 0) return

    const transaction = {
      id: Date.now(),
      amount: value,
      type,
      category,
      description: description || category,
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString()
    }

    setTransactions([transaction, ...transactions])

    if (type === 'income') {
      setBalance(balance + value)
    } else {
      setBalance(balance - value)
    }

    setAmount('')
    setDescription('')
  }

  const getChartData = () => {
    const incomeData = {}
    const expenseData = {}
    const monthlyData = {}

    transactions.forEach(t => {
      if (t.type === 'income') {
        incomeData[t.category] = (incomeData[t.category] || 0) + t.amount
      } else {
        expenseData[t.category] = (expenseData[t.category] || 0) + t.amount
      }

      const month = new Date(t.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      if (!monthlyData[month]) {
        monthlyData[month] = { month, income: 0, expense: 0 }
      }
      if (t.type === 'income') {
        monthlyData[month].income += t.amount
      } else {
        monthlyData[month].expense += t.amount
      }
    })

    return {
      incomeData: Object.entries(incomeData).map(([key, value]) => ({ name: key, value })),
      expenseData: Object.entries(expenseData).map(([key, value]) => ({ name: key, value })),
      monthlyData: Object.values(monthlyData)
    }
  }

  const exportPDF = () => {
    const doc = new jsPDF()
    doc.setFontSize(20)
    doc.text('Finance Report', 20, 30)
    doc.setFontSize(12)
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 45)
    doc.text(`Current Balance: ₹${balance.toLocaleString()}`, 20, 55)

    let y = 75
    doc.setFontSize(14)
    doc.text('Recent Transactions:', 20, y)
    y += 15

    transactions.slice(0, 15).forEach(t => {
      doc.setFontSize(10)
      doc.text(`${t.date} ${t.time}: ${t.type === 'income' ? '+' : '-'}₹${t.amount.toLocaleString()} (${t.description})`, 20, y)
      y += 8
      if (y > 270) {
        doc.addPage()
        y = 30
      }
    })

    doc.save(`finance-report-${new Date().toISOString().split('T')[0]}.pdf`)
  }

  const { incomeData, expenseData, monthlyData } = getChartData()

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82ca9d', '#ffc658']

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Initial Balance Modal */}
        <AnimatePresence>
          {showInitialBalanceModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-2xl p-8 max-w-md w-full mx-4"
              >
                <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Welcome! 🎉</h2>
                <p className="text-gray-600 mb-6 text-center">Please enter your current balance to get started</p>
                <input
                  type="number"
                  placeholder="Enter initial balance"
                  value={initialBalance}
                  onChange={(e) => setInitialBalance(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-6"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleInitialBalanceSubmit}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white py-3 px-4 rounded-lg font-medium hover:from-blue-600 hover:to-purple-600 transition-all duration-200"
                >
                  Get Started 🚀
                </motion.button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tabs */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex flex-wrap gap-2 mb-8 bg-white p-2 rounded-xl shadow-lg"
        >
          {['dashboard', 'transactions', 'reports', 'analytics'].map(tab => (
            <motion.button
              key={tab}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                activeTab === tab
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </motion.button>
          ))}
        </motion.div>

        {/* Dashboard */}
        {activeTab === 'dashboard' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          >
            <motion.div
              whileHover={{ scale: 1.05, rotateY: 5 }}
              className="bg-gradient-to-br from-green-400 to-green-600 p-6 rounded-xl shadow-lg text-white"
            >
              <h3 className="text-lg font-semibold mb-2">Current Balance</h3>
              <p className="text-3xl font-bold">
                ₹{balance.toLocaleString()}
              </p>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="mt-2"
              >
                💰
              </motion.div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05, rotateY: 5 }}
              className="bg-gradient-to-br from-blue-400 to-blue-600 p-6 rounded-xl shadow-lg text-white"
            >
              <h3 className="text-lg font-semibold mb-2">Total Income</h3>
              <p className="text-3xl font-bold">
                ₹{totalIncome.toLocaleString()}
              </p>
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="mt-2"
              >
                📈
              </motion.div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05, rotateY: 5 }}
              className="bg-gradient-to-br from-red-400 to-red-600 p-6 rounded-xl shadow-lg text-white"
            >
              <h3 className="text-lg font-semibold mb-2">Total Expenses</h3>
              <p className="text-3xl font-bold">
                ₹{totalExpense.toLocaleString()}
              </p>
              <motion.div
                animate={{ x: [0, 3, 0] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="mt-2"
              >
                📉
              </motion.div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05, rotateY: 5 }}
              className="bg-gradient-to-br from-purple-400 to-purple-600 p-6 rounded-xl shadow-lg text-white"
            >
              <h3 className="text-lg font-semibold mb-2">Transactions</h3>
              <p className="text-3xl font-bold">
                {transactions.length}
              </p>
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="mt-2"
              >
                📊
              </motion.div>
            </motion.div>
          </motion.div>
        )}

        {/* Add Transaction Form - Always visible on dashboard */}
        {activeTab === 'dashboard' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-6 rounded-xl shadow-lg mb-8"
          >
            <h3 className="text-xl font-semibold mb-6 text-gray-800">Add New Transaction 💳</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <motion.select
                whileFocus={{ scale: 1.02 }}
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              >
                <option value="income">💰 Income</option>
                <option value="expense">💸 Expense</option>
              </motion.select>

              <motion.select
                whileFocus={{ scale: 1.02 }}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              >
                {categories[type].map(cat => (
                  <option key={cat} value={cat}>🏷️ {cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                ))}
              </motion.select>

              <motion.input
                whileFocus={{ scale: 1.02 }}
                type="number"
                placeholder="Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              />

              <motion.input
                whileFocus={{ scale: 1.02 }}
                type="text"
                placeholder="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              />

              <motion.button
                whileHover={{ scale: 1.05, boxShadow: "0 10px 25px rgba(0,0,0,0.1)" }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSubmit}
                className="bg-gradient-to-r from-blue-500 to-purple-500 text-white p-3 rounded-lg font-medium hover:from-blue-600 hover:to-purple-600 transition-all duration-200 shadow-lg"
              >
                ➕ Add Transaction
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* Transactions */}
        {activeTab === 'transactions' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h3 className="text-xl font-semibold mb-6 text-gray-800">📋 Transaction History</h3>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {transactions.length === 0 ? (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-gray-500 text-center py-12 text-lg"
                >
                  No transactions yet. Start by adding some! 🚀
                </motion.p>
              ) : (
                transactions.map((transaction, index) => (
                  <motion.div
                    key={transaction.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ scale: 1.02, boxShadow: "0 5px 15px rgba(0,0,0,0.1)" }}
                    className="flex flex-col sm:flex-row sm:justify-between sm:items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors"
                  >
                    <div className="mb-2 sm:mb-0">
                      <p className="font-semibold text-gray-800">{transaction.description}</p>
                      <p className="text-sm text-gray-500">{transaction.date} at {transaction.time} • {transaction.category}</p>
                    </div>
                    <motion.p
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: index * 0.05 + 0.2 }}
                      className={`font-bold text-lg ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}
                    >
                      {transaction.type === 'income' ? '+' : '-'}₹{transaction.amount.toLocaleString()}
                    </motion.p>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}

        {/* Reports */}
        {activeTab === 'reports' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <motion.div
              className="bg-white rounded-xl shadow-lg p-6"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <h3 className="text-xl font-semibold text-gray-800">📊 Financial Reports</h3>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={exportPDF}
                  className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg font-medium hover:from-green-600 hover:to-green-700 transition-all duration-200 shadow-lg flex items-center gap-2"
                >
                  📄 Export PDF
                </motion.button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Income Chart */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="bg-gray-50 p-4 rounded-lg"
                >
                  <h4 className="text-lg font-medium mb-4 text-gray-700">💰 Income by Category</h4>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={incomeData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`₹${value}`, 'Amount']} />
                      <Bar dataKey="value" fill="#10B981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </motion.div>

                {/* Expense Chart */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="bg-gray-50 p-4 rounded-lg"
                >
                  <h4 className="text-lg font-medium mb-4 text-gray-700">💸 Expenses by Category</h4>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={expenseData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {expenseData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`₹${value}`, 'Amount']} />
                    </PieChart>
                  </ResponsiveContainer>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Analytics */}
        {activeTab === 'analytics' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <motion.div
              className="bg-white rounded-xl shadow-lg p-6"
            >
              <h3 className="text-xl font-semibold mb-6 text-gray-800">📈 Monthly Trends</h3>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`₹${value}`, '']} />
                  <Line type="monotone" dataKey="income" stroke="#10B981" strokeWidth={3} dot={{ r: 6 }} />
                  <Line type="monotone" dataKey="expense" stroke="#EF4444" strokeWidth={3} dot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-white rounded-xl shadow-lg p-6"
              >
                <h4 className="text-lg font-semibold mb-4 text-gray-700">⚡ Quick Stats</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Average Transaction:</span>
                    <span className="font-semibold">₹{(transactions.length > 0 ? transactions.reduce((sum, t) => sum + t.amount, 0) / transactions.length : 0).toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Largest Income:</span>
                    <span className="font-semibold text-green-600">₹{Math.max(...transactions.filter(t => t.type === 'income').map(t => t.amount), 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Largest Expense:</span>
                    <span className="font-semibold text-red-600">₹{Math.max(...transactions.filter(t => t.type === 'expense').map(t => t.amount), 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Savings Rate:</span>
                    <span className="font-semibold">{totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome * 100).toFixed(1) : 0}%</span>
                  </div>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-white rounded-xl shadow-lg p-6"
              >
                <h4 className="text-lg font-semibold mb-4 text-gray-700">📊 Category Breakdown</h4>
                <div className="space-y-2">
                  {Object.entries(expenseData.reduce((acc, item) => {
                    acc[item.name] = item.value
                    return acc
                  }, {})).map(([category, amount]) => (
                    <div key={category} className="flex justify-between items-center">
                      <span className="capitalize">{category}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-red-500 h-2 rounded-full"
                            style={{ width: `${(amount / totalExpense) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-semibold">₹{amount}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}

export default FinanceManager
