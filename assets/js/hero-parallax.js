// Hero Section Parallax Enhancement
document.addEventListener('DOMContentLoaded', function() {
    const hero = document.querySelector('.hero');
    
    // Check if device is mobile
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    // If mobile device, implement JavaScript parallax fallback
    if (isMobile) {
        // Add smooth scroll behavior for better UX
        let ticking = false;
        
        function updateParallax() {
            const scrolled = window.pageYOffset;
            const parallaxSpeed = 0.5;
            
            if (hero) {
                // Create a subtle parallax effect
                const yPos = -(scrolled * parallaxSpeed);
                hero.style.backgroundPosition = `center ${yPos}px`;
            }
            
            ticking = false;
        }
        
        function requestParallaxUpdate() {
            if (!ticking) {
                requestAnimationFrame(updateParallax);
                ticking = true;
            }
        }
        
        // Add scroll listener with throttling
        window.addEventListener('scroll', requestParallaxUpdate);
    }
    
    // Optional: Add fade-in animation for hero content
    const heroContent = document.querySelector('.hero-content');
    if (heroContent) {
        // Add a slight delay for better UX
        setTimeout(() => {
            heroContent.style.opacity = '1';
            heroContent.style.transform = 'translateY(0)';
        }, 100);
    }
});

// Add initial styles for fade-in animation
document.addEventListener('DOMContentLoaded', function() {
    const style = document.createElement('style');
    style.textContent = `
        .hero-content {
            opacity: 0;
            transform: translateY(20px);
            transition: opacity 1s ease-out, transform 1s ease-out;
        }
    `;
    document.head.appendChild(style);
});