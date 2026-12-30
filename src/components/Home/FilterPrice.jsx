import React from 'react'
import { useForm } from 'react-hook-form'
import './styles/FilterPrice.css'

const FilterPrice = ({ setPrice, PriceMinMax, handleMenuFilter }) => {
    const { register, reset, handleSubmit } = useForm()

    const submit = (data) => {
        const min = data.from.trim() === '' ? 0 : Math.max(0, Number(data.from) || 0)
        const max = data.to.trim() === '' ? Infinity : Math.max(0, Number(data.to) || Infinity)

        setPrice({ min, max })
        if (handleMenuFilter) handleMenuFilter()
    }

    const handleClearFilterPrice = () => {
        setPrice({ min: 0, max: Infinity })
        reset()
    }

    const hasActiveFilter = PriceMinMax.min !== 0 || PriceMinMax.max !== Infinity

    return (
        <section className='filter-price'>
            <h4 className='filter-price__title'>Precio (S/)</h4>
            <form onSubmit={handleSubmit(submit)} className='filter-price__form'>
                <div className='filter-price__input'>
                    <label htmlFor='from'>Mínimo</label>
                    <input
                        {...register('from')}
                        type='number'
                        min='0'
                        step='1'
                        id='from'
                        placeholder='0'
                    />
                </div>
                <div className='filter-price__input'>
                    <label htmlFor='to'>Máximo</label>
                    <input
                        {...register('to')}
                        type='number'
                        min='0'
                        step='1'
                        id='to'
                        placeholder='Sin límite'
                    />
                </div>
                <button type='submit' className='filter-price__button'>
                    Aplicar precio
                </button>
            </form>

            {hasActiveFilter && (
                <div className='filter-price__summary'>
                    <span>
                        S/ {PriceMinMax.min} —{' '}
                        {PriceMinMax.max === Infinity ? '∞' : `S/ ${PriceMinMax.max}`}
                    </span>
                    <button
                        type='button'
                        onClick={handleClearFilterPrice}
                        className='filter-price__clear'
                        aria-label='Quitar filtro de precio'
                    >
                        <i className='bx bx-x'></i>
                    </button>
                </div>
            )}
        </section>
    )
}

export default FilterPrice
