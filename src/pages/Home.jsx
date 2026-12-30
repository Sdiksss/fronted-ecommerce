import React, { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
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
    const productsGlobal = useSelector((states) => states.productsGlobal)

    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [categories, setCategories] = useState([])
    const [activeCat, setActiveCat] = useState('all')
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

    const handleSelectCategory = (catId) => {
        setActiveCat(catId)
        if (catId === 'all') {
            dispatch(getAllProductsThunk())
        } else {
            dispatch(getAllProductsThunk(`${baseUrl}/products?categoryId=${catId}`))
        }
    }

    const handleMenuFilter = () => {
        setIsMenuOpen((prev) => !prev)
    }

    const filteredProducts = useMemo(() => {
        const list = (productsGlobal?.results || [])
            .filter((prod) =>
                prod.title?.toLowerCase().includes((inputValue || '').toLowerCase()) ||
                (prod.barcode || '').toLowerCase().includes((inputValue || '').toLowerCase())
            )
            .filter((prod) => PriceMinMax.min <= prod.price && prod.price <= PriceMinMax.max)

        if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price)
        if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price)
        if (sortBy === 'rating') return [...list].sort((a, b) => (b.ratingAvg || 0) - (a.ratingAvg || 0))
        return list
    }, [productsGlobal, inputValue, PriceMinMax, sortBy])

    return (
        <div className='homePage'>
            <MainSlider />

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
                        handleMenuFilter={handleMenuFilter}
                        setPrice={setPriceMinMax}
                        PriceMinMax={PriceMinMax}
                    />
                    <FilterCategory />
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