import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import axios from "axios"
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react"
import { baseUrl } from "../../services/constants"
import { safeImageUrl } from "../../utils/safeImageUrl"
import "./styles/MainSlider.css"

const MainSlider = () => {
  const [slides, setSlides] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)

  useEffect(() => {
    let active = true
    axios
      .get(`${baseUrl}/promotions`)
      .then((res) => {
        if (!active) return
        if (Array.isArray(res.data)) {
          setSlides(res.data)
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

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

  if (loading) {
    return (
      <div className="promo-slider promo-slider--skeleton" aria-hidden="true">
        <div className="promo-slider__shimmer" />
      </div>
    )
  }

  if (slides.length === 0) return null

  const activeSlide = slides[currentIndex] || slides[0]
  const bgImg = safeImageUrl(activeSlide.imageUrl || "")
  const theme = activeSlide.theme || "slate"
  const ctaLink = activeSlide.ctaLink || "/"
  const isExternal = /^https?:\/\//i.test(ctaLink)

  const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % slides.length)
  const prevSlide = () => setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length)

  return (
    <section
      className={`promo-slider promo-slider--${theme}`}
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
      aria-label="Promociones"
    >
      {bgImg && (
        <div
          className="promo-slider__bg"
          style={{ backgroundImage: `url(${bgImg})` }}
        />
      )}
      <div className="promo-slider__overlay" />

      <div className="promo-slider__content">
        <div className="promo-slider__copy">
          {activeSlide.tag && (
            <span className="promo-slider__tag">{activeSlide.tag}</span>
          )}
          <h2 className="promo-slider__title">{activeSlide.title}</h2>
          {activeSlide.subtitle && (
            <p className="promo-slider__subtitle">{activeSlide.subtitle}</p>
          )}
        </div>

        {activeSlide.ctaText && (
          <div className="promo-slider__cta-wrap">
            {isExternal ? (
              <a
                href={ctaLink}
                target="_blank"
                rel="noopener noreferrer"
                className="promo-slider__cta"
              >
                <span>{activeSlide.ctaText}</span>
                <ArrowRight size={15} />
              </a>
            ) : (
              <Link to={ctaLink} className="promo-slider__cta">
                <span>{activeSlide.ctaText}</span>
                <ArrowRight size={15} />
              </Link>
            )}
          </div>
        )}
      </div>

      {slides.length > 1 && (
        <div className="promo-slider__footer">
          <div className="promo-slider__dots">
            {slides.map((s, idx) => (
              <button
                key={s.id || idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`promo-slider__dot ${idx === currentIndex ? "active" : ""}`}
                aria-label={`Ver promoción ${idx + 1}`}
              />
            ))}
          </div>

          <div className="promo-slider__arrows">
            <button
              type="button"
              onClick={prevSlide}
              className="promo-slider__arrow"
              aria-label="Promoción anterior"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              className="promo-slider__arrow"
              aria-label="Siguiente promoción"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

export default MainSlider
