// Portfolio Web App JavaScript
class PortfolioApp {
    constructor() {
        this.currentLightboxIndex = 0;
        this.galleryItems = [];
        this.lightboxOpen = false;
        
        this.init();
    }

    init() {
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupApp();
            });
        } else {
            this.setupApp();
        }
    }

    setupApp() {
        this.setupEventListeners();
        this.setupLightbox();
        this.setupScrollAnimations();
        this.setupSmoothScroll();
        this.setupMobileNavigation();
        this.preloadHeroImage();
        this.ensureImagesLoad();
    }

    setupEventListeners() {
        // Gallery items click
        const galleryItems = document.querySelectorAll('.gallery-item');
        galleryItems.forEach((item, index) => {
            item.addEventListener('click', () => this.openLightbox(index));
        });

        // Store gallery items for lightbox navigation
        this.galleryItems = Array.from(galleryItems);

        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // Window resize
        window.addEventListener('resize', () => this.handleResize());

        // Scroll events
        window.addEventListener('scroll', () => this.handleScroll());
    }

    ensureImagesLoad() {
        // Force image loading and add error handling
        const galleryImages = document.querySelectorAll('.gallery-item img');
        
        galleryImages.forEach((img, index) => {
            // Add loading class initially
            img.parentElement.classList.add('loading');
            
            // Handle successful load
            img.addEventListener('load', () => {
                img.parentElement.classList.remove('loading');
                img.style.opacity = '1';
            });
            
            // Handle load errors
            img.addEventListener('error', () => {
                img.parentElement.classList.remove('loading');
                console.warn(`Failed to load image: ${img.src}`);
            });
            
            // Force reload if src is already set but not loaded
            if (img.src && !img.complete) {
                const currentSrc = img.src;
                img.src = '';
                img.src = currentSrc;
            }
        });
    }

    setupLightbox() {
        const lightbox = document.getElementById('lightbox');
        const lightboxClose = document.getElementById('lightbox-close');
        const lightboxPrev = document.getElementById('lightbox-prev');
        const lightboxNext = document.getElementById('lightbox-next');
        const lightboxOverlay = document.getElementById('lightbox-overlay');

        if (!lightbox) return;

        // Close lightbox events
        if (lightboxClose) lightboxClose.addEventListener('click', () => this.closeLightbox());
        if (lightboxOverlay) lightboxOverlay.addEventListener('click', () => this.closeLightbox());

        // Navigation
        if (lightboxPrev) lightboxPrev.addEventListener('click', () => this.previousImage());
        if (lightboxNext) lightboxNext.addEventListener('click', () => this.nextImage());

        // Touch gestures for mobile
        this.setupTouchGestures(lightbox);
    }

    setupTouchGestures(element) {
        let startX = 0;
        let startY = 0;
        let endX = 0;
        let endY = 0;

        element.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        }, { passive: true });

        element.addEventListener('touchend', (e) => {
            endX = e.changedTouches[0].clientX;
            endY = e.changedTouches[0].clientY;
            this.handleSwipe(startX, startY, endX, endY);
        }, { passive: true });
    }

    handleSwipe(startX, startY, endX, endY) {
        const diffX = startX - endX;
        const diffY = startY - endY;
        const minSwipeDistance = 50;

        // Horizontal swipe
        if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > minSwipeDistance) {
            if (diffX > 0) {
                // Swipe left - next image
                this.nextImage();
            } else {
                // Swipe right - previous image
                this.previousImage();
            }
        }
    }

    openLightbox(index) {
        this.currentLightboxIndex = index;
        this.lightboxOpen = true;
        
        const lightbox = document.getElementById('lightbox');
        const lightboxImage = document.getElementById('lightbox-image');
        
        if (!lightbox || !lightboxImage) return;
        
        // Get image from gallery item
        const galleryImg = this.galleryItems[index]?.querySelector('img');
        
        if (!galleryImg) return;
        
        lightboxImage.src = galleryImg.src;
        lightboxImage.alt = galleryImg.alt;
        
        lightbox.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        
        // Focus management for accessibility
        lightbox.focus();
    }

    closeLightbox() {
        const lightbox = document.getElementById('lightbox');
        if (!lightbox) return;
        
        lightbox.classList.add('hidden');
        document.body.style.overflow = '';
        this.lightboxOpen = false;
    }

    previousImage() {
        if (!this.lightboxOpen || this.galleryItems.length === 0) return;
        
        this.currentLightboxIndex = this.currentLightboxIndex === 0 
            ? this.galleryItems.length - 1 
            : this.currentLightboxIndex - 1;
        
        this.updateLightboxImage();
    }

    nextImage() {
        if (!this.lightboxOpen || this.galleryItems.length === 0) return;
        
        this.currentLightboxIndex = this.currentLightboxIndex === this.galleryItems.length - 1 
            ? 0 
            : this.currentLightboxIndex + 1;
        
        this.updateLightboxImage();
    }

    updateLightboxImage() {
        const lightboxImage = document.getElementById('lightbox-image');
        const galleryImg = this.galleryItems[this.currentLightboxIndex]?.querySelector('img');
        
        if (!lightboxImage || !galleryImg) return;
        
        // Fade out
        lightboxImage.style.opacity = '0';
        
        setTimeout(() => {
            lightboxImage.src = galleryImg.src;
            lightboxImage.alt = galleryImg.alt;
            
            // Fade in
            lightboxImage.style.opacity = '1';
        }, 150);
    }

    handleKeyboard(e) {
        if (!this.lightboxOpen) return;

        switch(e.key) {
            case 'Escape':
                this.closeLightbox();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                this.previousImage();
                break;
            case 'ArrowRight':
                e.preventDefault();
                this.nextImage();
                break;
        }
    }

    setupScrollAnimations() {
        // Check if IntersectionObserver is supported
        if (!window.IntersectionObserver) return;

        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, observerOptions);

        // Observe gallery items for fade-in animation
        const galleryItems = document.querySelectorAll('.gallery-item');
        galleryItems.forEach((item, index) => {
            item.classList.add('fade-in');
            item.style.transitionDelay = `${Math.min(index * 0.05, 1)}s`;
            observer.observe(item);
        });

        // Observe portfolio header
        const portfolioHeader = document.querySelector('.portfolio-header');
        if (portfolioHeader) {
            portfolioHeader.classList.add('fade-in');
            observer.observe(portfolioHeader);
        }
    }

    setupSmoothScroll() {
        // Smooth scroll for navigation links
        const navLinks = document.querySelectorAll('a[href^="#"]');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href');
                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    const offsetTop = targetElement.offsetTop - 70; // Account for fixed nav
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    setupMobileNavigation() {
        const navToggle = document.getElementById('nav-toggle');
        const navLinks = document.querySelector('.nav-links');

        if (navToggle && navLinks) {
            navToggle.addEventListener('click', () => {
                navLinks.classList.toggle('active');
                navToggle.classList.toggle('active');
            });

            // Close mobile menu when clicking on a link
            const mobileLinks = navLinks.querySelectorAll('a');
            mobileLinks.forEach(link => {
                link.addEventListener('click', () => {
                    navLinks.classList.remove('active');
                    navToggle.classList.remove('active');
                });
            });

            // Close mobile menu when clicking outside
            document.addEventListener('click', (e) => {
                if (!navToggle.contains(e.target) && !navLinks.contains(e.target)) {
                    navLinks.classList.remove('active');
                    navToggle.classList.remove('active');
                }
            });
        }
    }

    handleScroll() {
        const nav = document.getElementById('nav');
        
        if (!nav) return;
        
        if (window.scrollY > 50) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    }

    handleResize() {
        // Handle resize-specific logic
        if (window.innerWidth > 768) {
            const navLinks = document.querySelector('.nav-links');
            const navToggle = document.getElementById('nav-toggle');
            
            if (navLinks && navToggle) {
                navLinks.classList.remove('active');
                navToggle.classList.remove('active');
            }
        }
    }

    preloadHeroImage() {
        // Preload the hero background image for better performance
        const heroImg = document.querySelector('.hero-bg-image');
        if (heroImg && heroImg.src) {
            const img = new Image();
            img.onload = () => {
                console.log('Hero image preloaded successfully');
            };
            img.onerror = () => {
                console.warn('Failed to preload hero image');
            };
            img.src = heroImg.src;
        }
    }

    // Utility method to debounce functions
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('Initializing Portfolio App...');
    new PortfolioApp();
});

// Fallback initialization
if (document.readyState === 'complete' || document.readyState === 'interactive') {
    console.log('Document already loaded, initializing Portfolio App...');
    new PortfolioApp();
}