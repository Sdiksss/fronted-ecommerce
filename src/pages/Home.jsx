import React, { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import axios from 'axios'
import CardProduct from '../components/Home/CardProduct'
import './styles/Home.css'
import FilterPrice from '../components/Home/FilterPrice'
import FilterCategory from '../components/Home/FilterCategory'
import MainSlider from '../components/Home/MainSlider'
import { baseUrl } from '../services/constants'
import { getAllProductsThunk } from '../store/slices/products.slice'

const Home = ({ inputValue }) => {
    const dispatch = useDispatch()
    const [searchParams, setSearchParams] = useSearchParams()
    const productsGlobal = useSelector((states) => states.productsGlobal)

    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [categories, setCategories] = useState([])
    const [activeCat, setActiveCat] = useState(() => searchParams.get('categoryId') || 'all')
    const [sortBy, setSortBy] = useState('default')
    const [PriceMinMax, setPriceMinMax] = useState({ min: 0, max: Infinity })

    useEffect(() => {
        document.body.style.overflow = isMenuOpen ? 'hidden' : ''
        return () => {
            document.body.style.overflow = ''
        }
    }, [isMenuOpen])

    useEffect(() => {
        axios
            .get(`${baseUrl}/categories`)
            .then((res) => {
                if (Array.isArray(res.data)) setCategories(res.data)
            })
            .catch(() => {})
    }, [])

    useEffect(() => {
        const paramCat = searchParams.get('categoryId')
        if (paramCat) {
            setActiveCat(paramCat)
            dispatch(getAllProductsThunk(`${baseUrl}/products?categoryId=${paramCat}`))
        } else {
            setActiveCat('all')
            dispatch(getAllProductsThunk())
        }
    }, [searchParams, dispatch])

    const handleSelectCategory = (catId) => {
        const nextCat = catId ? String(catId) : 'all'
        setActiveCat(nextCat)
        if (nextCat === 'all') {
            setSearchParams({})
        } else {
            setSearchParams({ categoryId: nextCat })
        }
    }

    const handleMenuFilter = () => {
        setIsMenuOpen((prev) => !prev)
    }

    const searchQuery = (inputValue || '').trim().toLowerCase()

    const filteredProducts = useMemo(() => {
        const list = (productsGlobal?.results || [])
            .filter(
                (prod) =>
                    !searchQuery ||
                    prod.title?.toLowerCase().includes(searchQuery) ||
                    (prod.description || '').toLowerCase().includes(searchQuery) ||
                    (prod.barcode || '').toLowerCase().includes(searchQuery)
            )
            .filter((prod) => PriceMinMax.min <= prod.price && prod.price <= PriceMinMax.max)

        if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price)
        if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price)
        if (sortBy === 'rating') return [...list].sort((a, b) => (b.ratingAvg || 0) - (a.ratingAvg || 0))
        return list
    }, [productsGlobal, searchQuery, PriceMinMax, sortBy])

    return (
        <div className='homePage'>
            {!searchQuery && <MainSlider />}

            {/* Barra de categorías rápidas + ordenamiento + botón filtros móvil */}
            <div className='home-toolbar'>
                <div className='home-cats'>
                    <button
                        type='button'
                        className={`home-cat-pill ${activeCat === 'all' ? 'home-cat-pill--active' : ''}`}
                        onClick={() => handleSelectCategory('all')}
                    >
                        Todos
                    </button>
                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            type='button'
                            className={`home-cat-pill ${String(activeCat) === String(cat.id) ? 'home-cat-pill--active' : ''}`}
                            onClick={() => handleSelectCategory(cat.id)}
                        >
                            {cat.name}
                        </button>
                    ))}
                </div>

                <div className='home-toolbar__actions'>
                    <button
                        type='button'
                        className='main-filters'
                        onClick={handleMenuFilter}
                    >
                        <i className='bx bx-slider-alt'></i> Filtros
                    </button>
                    <select
                        className='home-sort'
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        aria-label='Ordenar productos'
                    >
                        <option value='default'>Destacados</option>
                        <option value='price-asc'>Menor precio</option>
                        <option value='price-desc'>Mayor precio</option>
                        <option value='rating'>Mejor valorados</option>
                    </select>
                </div>
            </div>

            {searchQuery && (
                <p className='home-search-meta'>
                    Mostrando {filteredProducts.length}{' '}
                    {filteredProducts.length === 1 ? 'resultado' : 'resultados'} para{' '}
                    <strong>“{inputValue.trim()}”</strong>
                </p>
            )}

            {isMenuOpen && (
                <div className='filters-backdrop' onClick={handleMenuFilter} />
            )}

            <div className='Home-products'>
                <aside className={`filters ${isMenuOpen ? 'show' : ''}`}>
                    <div className='filters-head'>
                        <h3>Filtros</h3>
                        <button
                            type='button'
                            className='close-filters'
                            onClick={handleMenuFilter}
                            aria-label='Cerrar filtros'
                        >
                            <i className='bx bx-x'></i>
                        </button>
                    </div>
                    <FilterPrice
                        handleMenuFilter={() => setIsMenuOpen(false)}
                        setPrice={setPriceMinMax}
                        PriceMinMax={PriceMinMax}
                    />
                    <FilterCategory
                        categories={categories}
                        activeCat={activeCat}
                        onSelectCategory={(id) => {
                            handleSelectCategory(id)
                            setIsMenuOpen(false)
                        }}
                    />
                </aside>

                <div className='products__container'>
                    {filteredProducts.length === 0 ? (
                        <div className='home-empty'>
                            <p>No encontramos productos con esos filtros.</p>
                            <button
                                type='button'
                                onClick={() => {
                                    setPriceMinMax({ min: 0, max: Infinity })
                                    handleSelectCategory('all')
                                }}
                            >
                                Ver todos los productos
                            </button>
                        </div>
                    ) : (
                        filteredProducts.map((product) => (
                            <CardProduct key={product.id} product={product} />
                        ))
                    )}
                </div>
            </div>
        </div>
    )
}

export default Home