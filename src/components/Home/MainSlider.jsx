import { useEffect, useMemo, useState } from "react"
import { useSelector } from "react-redux"
import { Link } from "react-router-dom"
import { ArrowRight, ChevronLeft, ChevronRight, Star } from "lucide-react"
import { safeImageUrl } from "../../utils/safeImageUrl"
import "./styles/MainSlider.css"

const MainSlider = () => {
  const productsGlobal = useSelector((state) => state.productsGlobal)

  const slides = useMemo(() => {
    const list = productsGlobal?.results || []
    if (list.length === 0) return []
    const withImage = list.filter((p) => p.images?.[0]?.url && Number(p.stock ?? 0) > 0)
    const source = withImage.length > 0 ? withImage : list
    // Priorizar mejor valorados y más recientes (máximo 4 destacados)
    return [...source]
      .sort((a, b) => (Number(b.ratingAvg) || 0) - (Number(a.ratingAvg) || 0) || b.id - a.id)
      .slice(0, 4)
  }, [productsGlobal])

  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)

  useEffect(() => {
    if (currentIndex >= slides.length && slides.length > 0) {
      setCurrentIndex(0)
    }
  }, [slides.length, currentIndex])

  useEffect(() => {
    if (!isAutoPlaying || slides.length <= 1) return
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length)
    }, 5500)
    return () => clearInterval(timer)
  }, [isAutoPlaying, slides.length])

  if (slides.length === 0) {
    return (
      <div className="hero-banner hero-banner--skeleton" aria-hidden="true">
        <div className="hero-banner__skeleton-box" />
      </div>
    )
  }

  const active = slides[currentIndex] || slides[0]
  const imgUrl = safeImageUrl(active?.images?.[0]?.url)
  const ratingAvg = Number(active?.ratingAvg || 0)
  const reviewCount = Number(active?.reviewCount || 0)

  const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % slides.length)
  const prevSlide = () => setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length)

  return (
    <section
      className="hero-banner"
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
      aria-label="Productos destacados"
    >
      <div className="hero-banner__inner">
        <div className="hero-banner__copy">
          <div className="hero-banner__meta">
            <span className="hero-banner__badge">
              {active.category?.name || "Destacado"}
            </span>
            {reviewCount > 0 && (
              <span className="hero-banner__rating">
                <Star size={13} fill="#f59e0b" color="#f59e0b" />
                {ratingAvg.toFixed(1)} ({reviewCount})
              </span>
            )}
          </div>

          <h2 className="hero-banner__title">{active.title}</h2>

          {active.description?.trim() && (
            <p className="hero-banner__desc">{active.description.trim()}</p>
          )}

          <div className="hero-banner__actions">
            <span className="hero-banner__price">
              S/ {Number(active.price || 0).toFixed(2)}
            </span>
            <Link to={`/product/${active.id}`} className="hero-banner__cta">
              Ver producto
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        <Link to={`/product/${active.id}`} className="hero-banner__media">
          {imgUrl ? (
            <img src={imgUrl} alt={active.title} />
          ) : (
            <div className="hero-banner__media-empty">Sin imagen</div>
          )}
        </Link>
      </div>

      {slides.length > 1 && (
        <div className="hero-banner__controls">
          <div className="hero-banner__dots">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`hero-banner__dot ${idx === currentIndex ? "active" : ""}`}
                aria-label={`Ver destacado ${idx + 1}`}
              />
            ))}
          </div>

          <div className="hero-banner__arrows">
            <button
              type="button"
              onClick={prevSlide}
              className="hero-banner__arrow"
              aria-label="Anterior"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              className="hero-banner__arrow"
              aria-label="Siguiente"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

export default MainSlider
