// Featured Swiper Slider Initialization
document.addEventListener('DOMContentLoaded', function() {
    // Mobile detection
    const isMobile = window.innerWidth < 768;
    
    // Initialize Featured Swiper
    const featuredSwiper = new Swiper('.featured-swiper', {
        // Slider settings
        direction: 'horizontal',
        loop: true,
        effect: 'slide',
        speed: isMobile ? 600 : 800,
        
        // Autoplay settings
        autoplay: {
            delay: 8000, // 8 seconds
            disableOnInteraction: false,
            pauseOnMouseEnter: !isMobile // Only on desktop
        },
        
        // Navigation arrows
        navigation: {
            nextEl: '.featured-carousel-wrapper .featured-button-next',
            prevEl: '.featured-carousel-wrapper .featured-button-prev',
        },
        
        // Pagination
        pagination: {
            el: '.featured-pagination',
            clickable: true,
            bulletClass: 'swiper-pagination-bullet',
            bulletActiveClass: 'swiper-pagination-bullet-active',
        },
        
        // Enhanced mobile touch handling
        touchRatio: isMobile ? 1.5 : 1,
        touchAngle: 45,
        simulateTouch: true,
        allowTouchMove: true,
        touchReleaseOnEdges: true,
        resistance: true,
        resistanceRatio: 0.85,
        
        // Responsive breakpoints
        breakpoints: {
            // Mobile
            320: {
                spaceBetween: 10,
                speed: 500,
                touchRatio: 2,
            },
            // Large Mobile
            480: {
                spaceBetween: 15,
                speed: 600,
                touchRatio: 1.8,
            },
            // Tablet
            768: {
                spaceBetween: 20,
                speed: 700,
                touchRatio: 1.5,
            },
            // Desktop
            1024: {
                spaceBetween: 30,
                speed: 800,
                touchRatio: 1,
            }
        },
        
        // Accessibility
        a11y: {
            enabled: true,
            prevSlideMessage: 'Previous featured content',
            nextSlideMessage: 'Next featured content',
        },
        
        // Additional settings
        grabCursor: true,
        watchSlidesProgress: true,
        
        // Callbacks
        on: {
            init: function() {
                console.log('Featured Swiper initialized');
                // Trigger AOS refresh after swiper init but only for elements that haven't been animated
                if (typeof AOS !== 'undefined') {
                    setTimeout(() => {
                        // Initialize AOS with once option for Members and Footer sections
                        document.querySelectorAll('.testimonial-and-clients [data-aos], footer [data-aos]').forEach(el => {
                            el.setAttribute('data-aos-once', 'true');
                        });
                        AOS.refresh();
                    }, 100);
                }
            },
            slideChange: function() {
                // Only refresh AOS for featured section elements, not Members or Footer
                if (typeof AOS !== 'undefined') {
                    setTimeout(() => {
                        document.querySelectorAll('.featured [data-aos]').forEach(el => {
                            if (this.isElementInView(el)) {
                                AOS.refreshHard();
                            }
                        });
                    }, 200);
                }
            },
            transitionStart: function() {
                // Reset AOS animations only for featured section elements
                if (typeof AOS !== 'undefined') {
                    document.querySelectorAll('.featured [data-aos]').forEach(el => {
                        el.classList.remove('aos-animate');
                    });
                }
            },
            transitionEnd: function() {
                // Re-trigger AOS animations only for featured section elements
                if (typeof AOS !== 'undefined') {
                    setTimeout(() => {
                        document.querySelectorAll('.featured [data-aos]').forEach(el => {
                            if (this.isElementInView(el)) {
                                el.classList.add('aos-animate');
                            }
                        });
                        // Don't refresh Members or Footer animations
                    }, 100);
                }
            }
        }
    });
    
    // Enhanced mobile hover handling
    const featuredContainer = document.querySelector('.featured-swiper');
    if (featuredContainer) {
        if (!isMobile) {
            // Desktop hover events
            featuredContainer.addEventListener('mouseenter', () => {
                featuredSwiper.autoplay.stop();
            });
            
            featuredContainer.addEventListener('mouseleave', () => {
                featuredSwiper.autoplay.start();
            });
        } else {
            // Mobile touch events for better interaction
            let touchStartTime = 0;
            
            featuredContainer.addEventListener('touchstart', () => {
                touchStartTime = Date.now();
                featuredSwiper.autoplay.stop();
            }, { passive: true });
            
            featuredContainer.addEventListener('touchend', () => {
                const touchDuration = Date.now() - touchStartTime;
                // Resume autoplay after touch if it was a short touch
                if (touchDuration < 300) {
                    setTimeout(() => featuredSwiper.autoplay.start(), 1000);
                } else {
                    setTimeout(() => featuredSwiper.autoplay.start(), 3000);
                }
            }, { passive: true });
        }
    }
    
    // Helper function to check if element is in view
    featuredSwiper.isElementInView = function(element) {
        const rect = element.getBoundingClientRect();
        const windowHeight = window.innerHeight || document.documentElement.clientHeight;
        return (rect.top <= windowHeight * 0.8 && rect.bottom >= windowHeight * 0.2);
    };

    // Configure AOS to animate only once for Members and Footer sections
    const membersSection = document.querySelector('.testimonial-and-clients');
    const footerSection = document.querySelector('footer');
    
    if (membersSection) {
        membersSection.querySelectorAll('[data-aos]').forEach(el => {
            el.setAttribute('data-aos-once', 'true');
        });
    }
    
    if (footerSection) {
        footerSection.querySelectorAll('[data-aos]').forEach(el => {
            el.setAttribute('data-aos-once', 'true');
        });
    }
});