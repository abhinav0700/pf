import { useState, useEffect } from 'react'
import Header from './components/Header/index.jsx'
import Body from './components/Body/index.jsx'
import Login from './components/Login/index.jsx'

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('isLoggedIn') === 'true'
  })

  const handleLogin = () => {
    setIsLoggedIn(true)
    localStorage.setItem('isLoggedIn', 'true')
  }

  const handleLogout = () => {
    setIsLoggedIn(false)
    localStorage.removeItem('isLoggedIn')
  }

  return (
    <>
      {isLoggedIn ? (
        <>
          <Header onLogout={handleLogout} />
          <Body />
        </>
      ) : (
        <Login onLogin={handleLogin} />
      )}
    </>
  )
}

export default App
