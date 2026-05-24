// Slider con controles ARIA
class SliderAccessible {
  constructor() {
    this.sliderWrapper = document.querySelector('.slider-wrapper');
    this.slides = document.querySelectorAll('.slide');
    this.btnAnterior = document.querySelector('.slider-anterior');
    this.btnSiguiente = document.querySelector('.slider-siguiente');
    this.indicadores = document.querySelectorAll('.indicador');
    
    this.slideActual = 0;
    this.totalSlides = this.slides.length;
    this.autoplayInterval = null;
    this.autoplayDelay = 6000; // 6 segundos
    
    this.init();
  }
  
  init() {
    this.btnAnterior.addEventListener('click', () => this.anterior());
    this.btnSiguiente.addEventListener('click', () => this.siguiente());
    
    this.indicadores.forEach((indicador, index) => {
      indicador.addEventListener('click', () => this.irASlide(index));
      indicador.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') this.anterior();
        if (e.key === 'ArrowRight') this.siguiente();
        if (e.key === 'Home') this.irASlide(0);
        if (e.key === 'End') this.irASlide(this.totalSlides - 1);
      });
    });
    
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') this.anterior();
      if (e.key === 'ArrowRight') this.siguiente();
    });
    
    const sliderContenedor = document.querySelector('.slider-contenedor');
    if (sliderContenedor) {
      sliderContenedor.addEventListener('mouseenter', () => this.pausarAutoplay());
      sliderContenedor.addEventListener('mouseleave', () => this.iniciarAutoplay());
    }
    
    // Iniciar autoplay
    this.iniciarAutoplay();
  }
  
  anterior() {
    this.slideActual = (this.slideActual - 1 + this.totalSlides) % this.totalSlides;
    this.actualizarSlider();
    this.resetearAutoplay();
  }
  
  siguiente() {
    this.slideActual = (this.slideActual + 1) % this.totalSlides;
    this.actualizarSlider();
    this.resetearAutoplay();
  }
  
  irASlide(index) {
    if (index >= 0 && index < this.totalSlides) {
      this.slideActual = index;
      this.actualizarSlider();
      this.resetearAutoplay();
    }
  }
  
  actualizarSlider() {
    // Actualizar slides
    this.slides.forEach((slide, index) => {
      if (index === this.slideActual) {
        slide.classList.add('slide-activo');
        slide.setAttribute('aria-hidden', 'false');
      } else {
        slide.classList.remove('slide-activo');
        slide.setAttribute('aria-hidden', 'true');
      }
    });
    
    // Actualizar indicadores
    this.indicadores.forEach((indicador, index) => {
      if (index === this.slideActual) {
        indicador.classList.add('activo');
        indicador.setAttribute('aria-selected', 'true');
      } else {
        indicador.classList.remove('activo');
        indicador.setAttribute('aria-selected', 'false');
      }
    });
    
    // Anunciar cambio para lectores de pantalla
    this.anunciarSlide();
  }
  
  anunciarSlide() {
    const slide = this.slides[this.slideActual];
    const label = slide.getAttribute('aria-label');
    
    let liveRegion = document.getElementById('slider-live-region');
    if (!liveRegion) {
      liveRegion = document.createElement('div');
      liveRegion.id = 'slider-live-region';
      liveRegion.setAttribute('aria-live', 'polite');
      liveRegion.setAttribute('aria-atomic', 'true');
      liveRegion.style.position = 'absolute';
      liveRegion.style.left = '-10000px';
      document.body.appendChild(liveRegion);
    }
    liveRegion.textContent = label || `Slide ${this.slideActual + 1} de ${this.totalSlides}`;
  }
  
  iniciarAutoplay() {
    if (!this.autoplayInterval) {
      this.autoplayInterval = setInterval(() => {
        this.siguiente();
      }, this.autoplayDelay);
    }
  }
  
  pausarAutoplay() {
    if (this.autoplayInterval) {
      clearInterval(this.autoplayInterval);
      this.autoplayInterval = null;
    }
  }
  
  resetearAutoplay() {
    this.pausarAutoplay();
    this.iniciarAutoplay();
  }
}

// Galería y filtros
document.addEventListener('DOMContentLoaded', function() {
  const sliderContenedor = document.querySelector('.slider-contenedor');
  if (sliderContenedor) {
    new SliderAccessible();
  }

  const filterButtons = document.querySelectorAll('.filtro-boton');
  const galleryItems = document.querySelectorAll('.galeria-item');
  
  if (filterButtons.length > 0) {
    filterButtons.forEach(button => {
      button.addEventListener('click', function() {
        const filter = this.getAttribute('data-filter');
        filterButtons.forEach(btn => btn.classList.remove('filtro-activo'));
        this.classList.add('filtro-activo');
        galleryItems.forEach(item => {
          if (filter === 'todos' || item.getAttribute('data-category') === filter) {
            item.style.display = 'block';
            setTimeout(() => item.classList.add('visible'), 10);
          } else {
            item.classList.remove('visible');
            setTimeout(() => item.style.display = 'none', 300);
          }
        });
      });
    });
  }

  const lightboxLinks = document.querySelectorAll('[data-lightbox]');
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const closeLightbox = document.querySelector('.lightbox-close');
  const prevLightbox = document.querySelector('.lightbox-prev');
  const nextLightbox = document.querySelector('.lightbox-next');
  
  let currentLightboxIndex = 0;
  
  if (lightboxLinks.length > 0) {
    lightboxLinks.forEach((link, index) => {
      link.addEventListener('click', function(e) {
        e.preventDefault();
        currentLightboxIndex = index;
        openLightbox();
      });
    });
    
    function openLightbox() {
      const link = lightboxLinks[currentLightboxIndex];
      lightboxImage.src = link.href;
      lightboxCaption.textContent = link.getAttribute('data-caption') || 'Imagen';
      lightboxModal.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    }
    
    function closeLightboxModal() {
      lightboxModal.style.display = 'none';
      document.body.style.overflow = 'auto';
    }
    
    if (closeLightbox) {
      closeLightbox.addEventListener('click', closeLightboxModal);
    }
    
    if (prevLightbox) {
      prevLightbox.addEventListener('click', function() {
        currentLightboxIndex = (currentLightboxIndex - 1 + lightboxLinks.length) % lightboxLinks.length;
        openLightbox();
      });
    }
    
    if (nextLightbox) {
      nextLightbox.addEventListener('click', function() {
        currentLightboxIndex = (currentLightboxIndex + 1) % lightboxLinks.length;
        openLightbox();
      });
    }
    
    lightboxModal.addEventListener('click', function(e) {
      if (e.target === lightboxModal) {
        closeLightboxModal();
      }
    });
    
    document.addEventListener('keydown', function(e) {
      if (lightboxModal.style.display === 'flex') {
        if (e.key === 'Escape') closeLightboxModal();
        if (e.key === 'ArrowLeft') {
          currentLightboxIndex = (currentLightboxIndex - 1 + lightboxLinks.length) % lightboxLinks.length;
          openLightbox();
        }
        if (e.key === 'ArrowRight') {
          currentLightboxIndex = (currentLightboxIndex + 1) % lightboxLinks.length;
          openLightbox();
        }
      }
    });
  }
  
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      if (!this.checkValidity()) {
        e.preventDefault();
        e.stopPropagation();
      }
      this.classList.add('was-validated');
    });
  }
});
