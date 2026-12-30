import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import './styles/Header.css'
import FilterCategory from '../FilterCategory'
import useAuthentication from '../../../hooks/useAuthentication'

const Header = ({ inputValue, handleSearchName }) => {
    const location = useLocation()
    const isHome = location.pathname === '/'

    const { isLoggedIn, getUserFromStorage, logout } = useAuthentication()
    const logged = isLoggedIn()
    const user = logged ? getUserFromStorage() : null

    const cart = useSelector((states) => states.cart)
    const cartCount = cart?.reduce((acc, item) => acc + (Number(item.quantity) || 1), 0) || 0

    const [menuOpen, setMenuOpen] = useState(false)

    const closeMenu = () => setMenuOpen(false)

    return (
        <header className='header-container'>
            <div className='header-principal'>
                <h1 className='header__h1'>
                    <Link to='/' onClick={closeMenu}>store</Link>
                </h1>
                <form className='header-search' onSubmit={(e) => e.preventDefault()}>
                    <input
                        className='header-search__input'
                        type='text'
                        placeholder='Buscar productos...'
                        value={inputValue}
                        onChange={handleSearchName}
                    />
                    <button type='submit' className='header-search__btn' aria-label='Buscar'>
                        <i className='bx bx-search-alt-2'></i>
                    </button>
                </form>

                <nav className='header-nav'>
                    <ul className={`header-nav__ul ${menuOpen ? 'active' : ''}`}>
                        <li>
                            <Link to='/cart' className='header-cart-link' onClick={closeMenu}>
                                <i className='bx bx-cart'></i>
                                <span>Carrito</span>
                                {cartCount > 0 && (
                                    <span className='header-cart-badge'>{cartCount}</span>
                                )}
                            </Link>
                        </li>
                        <li>
                            <Link to='/Tracking' onClick={closeMenu}>Tracking</Link>
                        </li>
                        <li>
                            <Link to='/aboutUs' onClick={closeMenu}>Nosotros</Link>
                        </li>

                        {logged ? (
                            <>
                                <li>
                                    <Link to='/purchases' onClick={closeMenu}>Compras</Link>
                                </li>
                                <li
                                    className='logout'
                                    onClick={() => {
                                        closeMenu()
                                        logout()
                                    }}
                                    title={user?.email || 'Cerrar sesión'}
                                >
                                    {user?.firstName ? `Salir (${user.firstName})` : 'Salir'}
                                </li>
                            </>
                        ) : (
                            <>
                                <li>
                                    <Link to='/login' onClick={closeMenu}>Ingresar</Link>
                                </li>
                                <li>
                                    <Link to='/register' className='header-register-link' onClick={closeMenu}>
                                        Registrarse
                                    </Link>
                                </li>
                            </>
                        )}
                    </ul>

                    <Link
                        to='/cart'
                        className='header-mobile-cart'
                        onClick={closeMenu}
                        aria-label='Ir al carrito'
                    >
                        <i className='bx bx-cart'></i>
                        {cartCount > 0 && (
                            <span className='header-cart-badge'>{cartCount}</span>
                        )}
                    </Link>

                    <button
                        type='button'
                        className='hamburger'
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label='Abrir menú'
                    >
                        <i className={menuOpen ? 'bx bx-x' : 'bx bx-menu'}></i>
                    </button>
                </nav>
            </div>
            {isHome && (
                <div className='header-secondary'>
                    <FilterCategory />
                </div>
            )}
        </header>
    )
}

export default Header