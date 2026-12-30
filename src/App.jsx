import { useEffect, useState } from 'react'
import './App.css'
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import Home from './pages/Home'
import { getAllProductsThunk } from './store/slices/products.slice'
import { useDispatch } from 'react-redux'
import Header from './components/Home/shared/Header'
import ProductId from './pages/ProductId'
import Login from './pages/Login'
import Register from './pages/Register'
import GithubCallback from './pages/GithubCallback'
import CartPage from './pages/CartPage'
import { getCartThunk } from './store/slices/cart.slice'
import Purchase from './pages/Purchase'
import ProtectedRoutes from './pages/ProtectedRoutes'
import AboutUs from './pages/AboutUs'
import Tracking from './pages/Tracking'

function App() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  useEffect(() => {
    dispatch(getAllProductsThunk())
    dispatch(getCartThunk())
  }, [dispatch])

  // Capturar callback OAuth de GitHub (?code=...&state=github_oauth) compatible con HashRouter
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const code = params.get('code')
    const state = params.get('state')
    if (code && state === 'github_oauth') {
      window.history.replaceState({}, document.title, window.location.pathname)
      navigate(`/auth/github/callback?code=${encodeURIComponent(code)}`, { replace: true })
    }
  }, [navigate])

  const [inputValue, setInputValue] = useState('')

  const handleSearchName = (e) => {
    setInputValue(e.target.value)
  }

  const clearSearch = () => setInputValue('')

  const location = useLocation()
  const noHeaderRoutes = ['/login', '/register', '/auth/github/callback']
  const isHeaderVisible = !noHeaderRoutes.includes(location.pathname)

  return (
    <div className='container'>
      {isHeaderVisible && (
        <Header
          inputValue={inputValue}
          handleSearchName={handleSearchName}
          clearSearch={clearSearch}
        />
      )}

      <div className='body'>
        <Routes>
          <Route path='/' element={<Home inputValue={inputValue} />} />
          <Route path='/product/:id' element={<ProductId />} />
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />
          <Route path='/auth/github/callback' element={<GithubCallback />} />
          <Route path='/cart' element={<CartPage />} />
          <Route path='/aboutUs' element={<AboutUs />} />
          <Route path='/Tracking' element={<Tracking />} />

          <Route element={<ProtectedRoutes />}>
            <Route path='/purchases' element={<Purchase />} />
          </Route>
        </Routes>
      </div>
    </div>
  )
}

export default App
