// ============================================
// LUFF - Main JavaScript
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Mobile Menu Toggle
    const menuToggle = document.getElementById('menuToggle');
    const mobileMenu = document.getElementById('mobileMenu');

    if (menuToggle && mobileMenu) {
        menuToggle.addEventListener('click', function() {
            menuToggle.classList.toggle('active');
            mobileMenu.classList.toggle('active');
        });

        // Close menu when clicking on a link
        const menuLinks = mobileMenu.querySelectorAll('a');
        menuLinks.forEach(link => {
            link.addEventListener('click', function() {
                menuToggle.classList.remove('active');
                mobileMenu.classList.remove('active');
            });
        });
    }

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);

            if (targetElement) {
                const offset = 80; // Account for fixed navbar
                const elementPosition = targetElement.offsetTop - offset;

                window.scrollTo({
                    top: elementPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    let lastScrollTop = 0;

    window.addEventListener('scroll', function() {
        let scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        if (scrollTop > 100) {
            navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.05)';
        }

        lastScrollTop = scrollTop;
    });

    // Intersection Observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                // Optional: stop observing after animation
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe elements for animations
    const animateElements = document.querySelectorAll('.feature, .gallery-item, .info-card');
    animateElements.forEach(el => {
        observer.observe(el);
    });

    // Gallery Slider Functionality
    const sliderContainer = document.querySelector('.slider-container');
    const sliderTrack = document.querySelector('.slider-track');
    const galleryItems = document.querySelectorAll('.gallery-item');
    const dotsContainer = document.getElementById('galleryDots');

    if (sliderContainer && sliderTrack && galleryItems.length > 0 && dotsContainer) {
        // Create dots
        galleryItems.forEach((_, index) => {
            const dot = document.createElement('button');
            dot.classList.add('slider-dot');
            if (index === 0) dot.classList.add('active');
            dot.setAttribute('aria-label', `Go to slide ${index + 1}`);
            dot.addEventListener('click', () => goToSlide(index));
            dotsContainer.appendChild(dot);
        });

        const dots = dotsContainer.querySelectorAll('.slider-dot');

        // Function to go to specific slide
        function goToSlide(index) {
            const slideWidth = galleryItems[0].offsetWidth + parseInt(getComputedStyle(sliderTrack).gap);
            sliderContainer.scrollTo({
                left: slideWidth * index,
                behavior: 'smooth'
            });
            updateDots(index);
        }

        // Update active dot
        function updateDots(activeIndex) {
            dots.forEach((dot, index) => {
                if (index === activeIndex) {
                    dot.classList.add('active');
                } else {
                    dot.classList.remove('active');
                }
            });
        }

        // Update dots on scroll
        sliderContainer.addEventListener('scroll', () => {
            const slideWidth = galleryItems[0].offsetWidth + parseInt(getComputedStyle(sliderTrack).gap);
            const currentIndex = Math.round(sliderContainer.scrollLeft / slideWidth);
            updateDots(currentIndex);
        });

        // Touch/swipe support
        let touchStartX = 0;
        let touchEndX = 0;

        sliderContainer.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        });

        sliderContainer.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        });

        function handleSwipe() {
            const slideWidth = galleryItems[0].offsetWidth + parseInt(getComputedStyle(sliderTrack).gap);
            const currentIndex = Math.round(sliderContainer.scrollLeft / slideWidth);

            if (touchEndX < touchStartX - 50) {
                // Swipe left - next slide
                if (currentIndex < galleryItems.length - 1) {
                    goToSlide(currentIndex + 1);
                }
            }
            if (touchEndX > touchStartX + 50) {
                // Swipe right - previous slide
                if (currentIndex > 0) {
                    goToSlide(currentIndex - 1);
                }
            }
        }
    }

    // Add animation class styles
    const style = document.createElement('style');
    style.textContent = `
        .feature, .gallery-item, .info-card {
            opacity: 0;
            transform: translateY(20px);
            transition: opacity 0.6s ease, transform 0.6s ease;
        }

        .feature.animate-in, .gallery-item.animate-in, .info-card.animate-in {
            opacity: 1;
            transform: translateY(0);
        }

        .feature:nth-child(1) { transition-delay: 0s; }
        .feature:nth-child(2) { transition-delay: 0.1s; }
        .feature:nth-child(3) { transition-delay: 0.2s; }
        .feature:nth-child(4) { transition-delay: 0.3s; }
    `;
    document.head.appendChild(style);
});

// Navigate to product page
function goToProduct(productId) {
    window.location.href = `product.html?id=${productId}`;
}

// Navigate to checkout
function proceedToCheckout() {
    window.location.href = 'checkout.html';
}

// Gallery Lightbox Functions
function openLightbox(imageSrc) {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    lightboxImg.src = imageSrc;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden'; // Prevent scrolling when lightbox is open
}

function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    lightbox.classList.remove('active');
    document.body.style.overflow = ''; // Restore scrolling
}

// Close lightbox when clicking outside the image or pressing Escape
document.addEventListener('DOMContentLoaded', function() {
    const lightbox = document.getElementById('lightbox');
    if (lightbox) {
        lightbox.addEventListener('click', function(e) {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });
    }

    // Close lightbox with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeLightbox();
        }
    });
});