// Gallery lightbox functionality
let currentImageIndex = 0;
const galleryImages = [];

document.addEventListener('DOMContentLoaded', function() {
    // Collect all gallery items with images
    const items = document.querySelectorAll('.gallery-item-large');

    items.forEach((item, index) => {
        const imageUrl = item.getAttribute('data-image');
        if (imageUrl) {
            galleryImages.push({
                url: imageUrl,
                index: index
            });

            // Add click event to open lightbox
            item.addEventListener('click', function() {
                const imgIndex = galleryImages.findIndex(img => img.index === index);
                if (imgIndex !== -1) {
                    openLightbox(imgIndex);
                }
            });
        }
    });
});

function openLightbox(index) {
    currentImageIndex = index;
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightbox-image');

    if (galleryImages.length > 0 && galleryImages[currentImageIndex]) {
        lightboxImage.src = galleryImages[currentImageIndex].url;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent scrolling
    }
}

function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    lightbox.classList.remove('active');
    document.body.style.overflow = ''; // Restore scrolling
}

function changeGalleryImage(direction) {
    currentImageIndex += direction;

    // Wrap around
    if (currentImageIndex < 0) {
        currentImageIndex = galleryImages.length - 1;
    } else if (currentImageIndex >= galleryImages.length) {
        currentImageIndex = 0;
    }

    const lightboxImage = document.getElementById('lightbox-image');
    lightboxImage.src = galleryImages[currentImageIndex].url;
}

// Close lightbox with Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeLightbox();
    }
});

// Navigate with arrow keys
document.addEventListener('keydown', function(e) {
    const lightbox = document.getElementById('lightbox');
    if (lightbox.classList.contains('active')) {
        if (e.key === 'ArrowLeft') {
            changeGalleryImage(-1);
        } else if (e.key === 'ArrowRight') {
            changeGalleryImage(1);
        }
    }
});
