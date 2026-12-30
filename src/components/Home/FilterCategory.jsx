import React from 'react'
import './styles/FilterCategory.css'

const FilterCategory = ({ categories = [], activeCat = 'all', onSelectCategory }) => {
    const handlePick = (id) => {
        if (onSelectCategory) onSelectCategory(id)
    }

    return (
        <article className='filterCategory__container'>
            <h4 className='filterCategory__title'>Categorías</h4>
            <ul className='filterCategory__ul'>
                <li>
                    <button
                        type='button'
                        className={`filterCategory__btn ${activeCat === 'all' ? 'active' : ''}`}
                        onClick={() => handlePick('all')}
                    >
                        Todas las categorías
                    </button>
                </li>
                {categories.map((category) => (
                    <li key={category.id}>
                        <button
                            type='button'
                            className={`filterCategory__btn ${
                                String(activeCat) === String(category.id) ? 'active' : ''
                            }`}
                            onClick={() => handlePick(category.id)}
                        >
                            {category.name}
                        </button>
                    </li>
                ))}
            </ul>
        </article>
    )
}

export default FilterCategory