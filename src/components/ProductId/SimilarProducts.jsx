import React, { useEffect, useMemo } from 'react'
import { useSelector } from 'react-redux'
import useFetch from '../../hooks/useFetch'
import CardProduct from '../Home/CardProduct'
import { baseUrl } from '../../services/constants'
import './styles/SimilarProducts.css'

const SimilarProducts = ({ product }) => {
    const productsGlobal = useSelector((state) => state.productsGlobal)
    const url = product?.categoryId
        ? `${baseUrl}/products?categoryId=${product.categoryId}`
        : null

    const [filterProducts, getProductsByCategory] = useFetch(url)

    useEffect(() => {
        if (product?.categoryId) {
            getProductsByCategory()
        }
    }, [product?.categoryId])

    const related = useMemo(() => {
        const fromCategory = Array.isArray(filterProducts)
            ? filterProducts
            : filterProducts?.results || []

        const sameCat = fromCategory.filter((p) => p.id !== product?.id)
        if (sameCat.length > 0) return { title: 'Productos relacionados', items: sameCat.slice(0, 4) }

        const all = (productsGlobal?.results || []).filter((p) => p.id !== product?.id)
        return { title: 'También te puede interesar', items: all.slice(0, 4) }
    }, [filterProducts, productsGlobal, product?.id])

    if (!related.items.length) return null

    return (
        <section className='sim-products'>
            <div className='sim-products__head'>
                <h2 className='sim--products__title'>{related.title}</h2>
            </div>
            <div className='sim--products__body'>
                {related.items.map((prod) => (
                    <CardProduct key={prod.id} product={prod} />
                ))}
            </div>
        </section>
    )
}

export default SimilarProducts