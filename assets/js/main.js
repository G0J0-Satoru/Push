;
(function ($) {
    "use strict";
    
    // Mobile detection and optimization
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 768;
    
    jQuery(document).ready(function () {

        // == AOS Init== //
        AOS.init({
            // Enable animations on mobile devices
            disable: false,
            // Mobile-specific settings for better performance
            duration: window.innerWidth < 768 ? 600 : 1000,
            delay: window.innerWidth < 768 ? 50 : 100,
            offset: window.innerWidth < 768 ? 50 : 120,
            // Ensure animations work properly on mobile
            once: false,
            mirror: false,
            anchorPlacement: 'top-bottom',
            // Disable on very small screens for performance
            disable: function() {
                return window.innerWidth < 320;
            }
        });

        // Mobile touch optimization for AOS
        if (isMobile) {
            // Add touch event listeners to trigger animations
            document.addEventListener('touchstart', function() {
                AOS.refresh();
            }, { passive: true });
            
            document.addEventListener('touchend', function() {
                setTimeout(() => AOS.refresh(), 100);
            }, { passive: true });
        }

        // == Search Bar== //
        if ($('.search-icon').length) {
            $('.search-icon').on('click', function () {
                $('.search-form').toggleClass('show');
            });
        }

        // == Hero Slider== //
        if ($('.hero-slider').length) {
            var swiper = new Swiper('.hero-slider', {
                autoplay: {
                    delay: 5000,
                    disableOnInteraction: true,
                },
                speed: 900,
                loop: true,
                pagination: {
                    el: '.swiper-pagination',
                    clickable: true
                },
                navigation: {
                    nextEl: '.arr-right',
                    prevEl: '.arr-left',
                },
                on: {
                    slideChangeTransitionStart: function () {
                        $('.slide-content h1, .slide-content p, .slide-content a').removeClass('aos-init').removeClass('aos-animate');
                    },
                    slideChangeTransitionEnd: function () {
                        AOS.init();
                    },
                },
            });

            $(".hero-slider").hover(function () {
                (this).swiper.autoplay.stop();
            }, function () {
                (this).swiper.autoplay.start();
            });
        }

        // == Testimonial Slider== //
        if ($('.test-slider').length) {
            var swiper = new Swiper('.test-slider', {
                autoplay: {
                    delay: 30000,
                    disableOnInteraction: false,
                },
                speed: window.innerWidth < 768 ? 600 : 800,
                loop: true,
                effect: 'slide',
                pagination: {
                    el: '.test-pagination',
                    clickable: true,
                    dynamicBullets: false,
                },
                navigation: {
                    nextEl: '.members-carousel-wrapper .test-button-next',
                    prevEl: '.members-carousel-wrapper .test-button-prev',
                },
                // Enhanced mobile touch handling
                touchRatio: 1,
                touchAngle: 45,
                simulateTouch: true,
                allowTouchMove: true,
                touchReleaseOnEdges: false,
                on: {
                    slideChangeTransitionStart: function () {
                        $('.testimonials .test-img, .testimonials h5, .testimonials span, .testimonials p').removeClass('aos-init').removeClass('aos-animate');
                    },
                    slideChangeTransitionEnd: function () {
                        setTimeout(function() {
                            AOS.refresh();
                        }, window.innerWidth < 768 ? 50 : 100);
                    },
                },
            });

            // Mobile-friendly hover events
            if (window.innerWidth >= 768) {
                $(".test-slider").hover(function () {
                    (this).swiper.autoplay.stop();
                }, function () {
                    (this).swiper.autoplay.start();
                });
            }
        }

        // == Clients Slider== //
        if ($('.clients-slider').length) {
            var swiper = new Swiper('.clients-slider', {
                autoplay: {
                    delay: 2500,
                    disableOnInteraction: true,
                },
                speed: 900,
                loop: true,
                slidesPerView: 5,
                breakpoints: {
                    1200: {
                        slidesPerView: 4
                    },
                    992: {
                        slidesPerView: 3
                    },
                    576: {
                        slidesPerView: 2
                    },
                    400: {
                        slidesPerView: 1
                    }
                }
            });

            $(".clients-slider").hover(function () {
                (this).swiper.autoplay.stop();
            }, function () {
                (this).swiper.autoplay.start();
            });
        }

        // == Light Gallery== //
        if ($('#lightgallery').length) {
            $("#lightgallery").lightGallery();
        }
    });

    jQuery(window).on('load', function () {
        // == Animate loader off screen == //
        $(".css-loader").fadeOut("slow");
        
        // Reinitialize AOS with mobile-friendly settings
        AOS.init({
            disable: false,
            duration: window.innerWidth < 768 ? 600 : 1000,
            delay: window.innerWidth < 768 ? 50 : 100,
            offset: window.innerWidth < 768 ? 50 : 120,
            once: false,
            mirror: false,
            anchorPlacement: 'top-bottom',
            disable: function() {
                return window.innerWidth < 320;
            }
        });

        // Add mobile-specific animation optimizations
        if (window.innerWidth < 768) {
            // Reduce animation complexity on mobile for better performance
            document.body.classList.add('mobile-optimized');
            
            // Add passive event listeners for better scroll performance
            document.addEventListener('scroll', function() {
                // Throttled scroll handler for mobile
                if (!window.scrollThrottled) {
                    window.scrollThrottled = true;
                    requestAnimationFrame(function() {
                        AOS.refresh();
                        window.scrollThrottled = false;
                    });
                }
            }, { passive: true });
            
            // Force refresh AOS on orientation change
            window.addEventListener('orientationchange', function() {
                setTimeout(() => {
                    AOS.refresh();
                }, 250);
            });
            
            // Add intersection observer for better mobile animation triggers
            if ('IntersectionObserver' in window) {
                const observerOptions = {
                    threshold: 0.1,
                    rootMargin: '50px 0px -50px 0px'
                };
                
                const observer = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            const element = entry.target;
                            if (element.getAttribute('data-aos')) {
                                // Trigger AOS animation manually for better mobile performance
                                element.classList.add('aos-animate');
                            }
                        }
                    });
                }, observerOptions);
                
                // Observe all AOS elements
                document.querySelectorAll('[data-aos]').forEach(el => {
                    observer.observe(el);
                });
            }
        }
        
        // Handle viewport changes that might affect animations
        let resizeTimer;
        window.addEventListener('resize', function() {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                AOS.refresh();
            }, 150);
        });
    });
})(jQuery)