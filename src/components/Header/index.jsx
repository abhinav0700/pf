import { motion } from 'framer-motion' // eslint-disable-line no-unused-vars

const Header = ({ onLogout }) => {
  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="bg-white shadow-lg border-b border-gray-200"
    >
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <motion.h1
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-3xl font-bold text-gray-800"
        >
          💰 Finance Manager
        </motion.h1>
        <div className="flex items-center space-x-6">
          <nav className="hidden md:block">
            <ul className="flex space-x-6">
              <motion.li
                whileHover={{ scale: 1.1 }}
                className="text-gray-600 hover:text-blue-600 cursor-pointer font-medium transition-colors"
              >
                Dashboard
              </motion.li>
              <motion.li
                whileHover={{ scale: 1.1 }}
                className="text-gray-600 hover:text-blue-600 cursor-pointer font-medium transition-colors"
              >
                Reports
              </motion.li>
              <motion.li
                whileHover={{ scale: 1.1 }}
                className="text-gray-600 hover:text-blue-600 cursor-pointer font-medium transition-colors"
              >
                Settings
              </motion.li>
            </ul>
          </nav>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onLogout}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            Logout
          </motion.button>
        </div>
      </div>
    </motion.header>
  )
}

export default Header