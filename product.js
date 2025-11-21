// ============================================
// LUFF - Product Page JavaScript
// ============================================

// Product images array
const productImages = [
    'product-images/Bag image 1-Surfboard.png',
    'product-images/Bag image 2-Bag on Coat Stand.png',
    'product-images/Bag image 3-Bag in back of landrover.png'
];

let currentImageIndex = 0;

document.addEventListener('DOMContentLoaded', function() {
    // Initialize gallery
    updateGallery();
});

// Change main image when thumbnail is clicked
function changeImage(index) {
    currentImageIndex = index;
    updateGallery();
}

// Update gallery display
function updateGallery() {
    const mainImage = document.getElementById('mainImage');
    if (mainImage) {
        mainImage.src = productImages[currentImageIndex];
    }

    // Update thumbnails
    const thumbnails = document.querySelectorAll('.thumb');
    thumbnails.forEach((thumb, index) => {
        if (index === currentImageIndex) {
            thumb.classList.add('active');
        } else {
            thumb.classList.remove('active');
        }
    });
}

// Navigate to checkout
function proceedToCheckout() {
    window.location.href = 'checkout.html';
}

// Keyboard navigation for gallery
document.addEventListener('keydown', function(e) {
    if (e.key === 'ArrowLeft' && currentImageIndex > 0) {
        changeImage(currentImageIndex - 1);
    } else if (e.key === 'ArrowRight' && currentImageIndex < productImages.length - 1) {
        changeImage(currentImageIndex + 1);
    }
});

// Touch/swipe support for mobile
let touchStartX = 0;
let touchEndX = 0;

const galleryMain = document.querySelector('.gallery-main');
if (galleryMain) {
    galleryMain.addEventListener('touchstart', function(e) {
        touchStartX = e.changedTouches[0].screenX;
    });

    galleryMain.addEventListener('touchend', function(e) {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    });
}

function handleSwipe() {
    if (touchEndX < touchStartX - 50 && currentImageIndex < productImages.length - 1) {
        // Swipe left - next image
        changeImage(currentImageIndex + 1);
    }
    if (touchEndX > touchStartX + 50 && currentImageIndex > 0) {
        // Swipe right - previous image
        changeImage(currentImageIndex - 1);
    }
}

// Image zoom on hover (desktop)
if (window.innerWidth > 768) {
    const mainImage = document.getElementById('mainImage');
    if (mainImage) {
        mainImage.addEventListener('mousemove', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const xPercent = (x / rect.width) * 100;
            const yPercent = (y / rect.height) * 100;

            this.style.transformOrigin = `${xPercent}% ${yPercent}%`;
        });

        mainImage.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.5)';
            this.style.cursor = 'zoom-in';
        });

        mainImage.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
            this.style.cursor = 'default';
        });
    }
}