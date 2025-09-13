/**
 * CareerPathAI Animation System
 * A comprehensive animation library inspired by Framer Motion
 * Provides smooth, attractive animations for better user experience
 */

class AnimationSystem {
    constructor() {
        this.observers = new Map();
        this.animations = new Map();
        this.easing = {
            easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
            easeOut: 'cubic-bezier(0.0, 0, 0.2, 1)',
            easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
            spring: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
            bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)'
        };
    }

    /**
     * Animate element with smooth transitions
     * @param {HTMLElement} element - Element to animate
     * @param {Object} properties - CSS properties to animate
     * @param {Object} options - Animation options
     */
    animate(element, properties, options = {}) {
        const {
            duration = 600,
            easing = 'easeInOut',
            delay = 0,
            onComplete = null
        } = options;

        // Store original properties
        const originalProperties = {};
        Object.keys(properties).forEach(key => {
            originalProperties[key] = element.style[key];
        });

        // Apply initial state
        element.style.transition = `all ${duration}ms ${this.easing[easing] || easing}`;
        if (delay > 0) {
            element.style.transitionDelay = `${delay}ms`;
        }

        // Apply target properties
        Object.entries(properties).forEach(([property, value]) => {
            element.style[property] = value;
        });

        // Handle completion
        if (onComplete) {
            setTimeout(onComplete, duration + delay);
        }

        return {
            reverse: () => {
                element.style.transition = `all ${duration}ms ${this.easing[easing] || easing}`;
                Object.entries(originalProperties).forEach(([property, value]) => {
                    element.style[property] = value;
                });
            }
        };
    }

    /**
     * Fade in animation with staggered children
     * @param {HTMLElement} container - Container element
     * @param {string} selector - Child selector
     * @param {Object} options - Animation options
     */
    fadeInStagger(container, selector = '*', options = {}) {
        const {
            duration = 400,
            stagger = 100,
            startOpacity = 0,
            endOpacity = 1,
            startY = 30,
            endY = 0
        } = options;

        const elements = container.querySelectorAll(selector);
        
        elements.forEach((element, index) => {
            element.style.opacity = startOpacity;
            element.style.transform = `translateY(${startY}px)`;
            
            setTimeout(() => {
                this.animate(element, {
                    opacity: endOpacity,
                    transform: `translateY(${endY}px)`
                }, { duration });
            }, index * stagger);
        });
    }

    /**
     * Slide in animation from different directions
     * @param {HTMLElement} element - Element to animate
     * @param {string} direction - 'left', 'right', 'top', 'bottom'
     * @param {Object} options - Animation options
     */
    slideIn(element, direction = 'left', options = {}) {
        const {
            duration = 600,
            distance = 50,
            delay = 0
        } = options;

        const directions = {
            left: { x: -distance, y: 0 },
            right: { x: distance, y: 0 },
            top: { x: 0, y: -distance },
            bottom: { x: 0, y: distance }
        };

        const { x, y } = directions[direction] || directions.left;
        
        element.style.opacity = '0';
        element.style.transform = `translate(${x}px, ${y}px)`;
        
        setTimeout(() => {
            this.animate(element, {
                opacity: '1',
                transform: 'translate(0, 0)'
            }, { duration });
        }, delay);
    }

    /**
     * Scale animation with bounce effect
     * @param {HTMLElement} element - Element to animate
     * @param {Object} options - Animation options
     */
    scaleIn(element, options = {}) {
        const {
            duration = 500,
            startScale = 0.8,
            endScale = 1,
            delay = 0
        } = options;

        element.style.opacity = '0';
        element.style.transform = `scale(${startScale})`;
        
        setTimeout(() => {
            this.animate(element, {
                opacity: '1',
                transform: `scale(${endScale})`
            }, { duration, easing: 'spring' });
        }, delay);
    }

    /**
     * Parallax scroll effect
     * @param {HTMLElement} element - Element to animate
     * @param {number} speed - Parallax speed (0-1)
     */
    parallax(element, speed = 0.5) {
        const handleScroll = () => {
            const scrolled = window.pageYOffset;
            const rate = scrolled * speed;
            element.style.transform = `translateY(${rate}px)`;
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }

    /**
     * Hover animations for interactive elements
     * @param {HTMLElement} element - Element to animate
     * @param {Object} options - Animation options
     */
    hoverAnimation(element, options = {}) {
        const {
            scale = 1.05,
            duration = 200,
            shadow = '0 8px 25px rgba(0,0,0,0.15)'
        } = options;

        element.addEventListener('mouseenter', () => {
            this.animate(element, {
                transform: `scale(${scale})`,
                boxShadow: shadow
            }, { duration, easing: 'easeOut' });
        });

        element.addEventListener('mouseleave', () => {
            this.animate(element, {
                transform: 'scale(1)',
                boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
            }, { duration, easing: 'easeOut' });
        });
    }

    /**
     * Typing animation effect
     * @param {HTMLElement} element - Element to animate
     * @param {string} text - Text to type
     * @param {Object} options - Animation options
     */
    typeWriter(element, text, options = {}) {
        const {
            speed = 50,
            delay = 0
        } = options;

        element.textContent = '';
        
        setTimeout(() => {
            let i = 0;
            const timer = setInterval(() => {
                element.textContent += text.charAt(i);
                i++;
                if (i >= text.length) {
                    clearInterval(timer);
                }
            }, speed);
        }, delay);
    }

    /**
     * Intersection Observer for scroll-triggered animations
     * @param {string} selector - Elements to observe
     * @param {Object} options - Observer options
     */
    observeElements(selector, options = {}) {
        const {
            threshold = 0.1,
            rootMargin = '0px 0px -50px 0px',
            animation = 'fadeIn',
            duration = 600
        } = options;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const element = entry.target;
                    
                    switch (animation) {
                        case 'fadeIn':
                            this.animate(element, { opacity: '1', transform: 'translateY(0)' }, { duration });
                            break;
                        case 'slideIn':
                            this.slideIn(element, 'bottom', { duration });
                            break;
                        case 'scaleIn':
                            this.scaleIn(element, { duration });
                            break;
                    }
                    
                    observer.unobserve(element);
                }
            });
        }, { threshold, rootMargin });

        document.querySelectorAll(selector).forEach(element => {
            element.style.opacity = '0';
            element.style.transform = 'translateY(30px)';
            observer.observe(element);
        });
    }

    /**
     * Page transition animations
     * @param {Function} callback - Function to execute after animation
     */
    pageTransition(callback) {
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(135deg, #4a6bff 0%, #3a56d4 100%);
            z-index: 9999;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;
        
        document.body.appendChild(overlay);
        
        // Fade in
        setTimeout(() => overlay.style.opacity = '1', 10);
        
        // Execute callback
        setTimeout(() => {
            if (callback) callback();
            
            // Fade out
            overlay.style.opacity = '0';
            setTimeout(() => overlay.remove(), 300);
        }, 300);
    }

    /**
     * Card flip animation
     * @param {HTMLElement} element - Element to flip
     * @param {Object} options - Animation options
     */
    flipCard(element, options = {}) {
        const {
            duration = 600,
            perspective = 1000
        } = options;

        element.style.perspective = `${perspective}px`;
        element.style.transformStyle = 'preserve-3d';
        
        let isFlipped = false;
        
        element.addEventListener('click', () => {
            isFlipped = !isFlipped;
            this.animate(element, {
                transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
            }, { duration, easing: 'easeInOut' });
        });
    }

    /**
     * Pulse animation for attention
     * @param {HTMLElement} element - Element to animate
     * @param {Object} options - Animation options
     */
    pulse(element, options = {}) {
        const {
            duration = 1000,
            scale = 1.1
        } = options;

        const pulseAnimation = () => {
            this.animate(element, { transform: `scale(${scale})` }, { duration: duration / 2, easing: 'easeOut' });
            setTimeout(() => {
                this.animate(element, { transform: 'scale(1)' }, { duration: duration / 2, easing: 'easeIn' });
            }, duration / 2);
        };

        // Initial pulse
        pulseAnimation();
        
        // Repeat every 3 seconds
        setInterval(pulseAnimation, 3000);
    }

    /**
     * Initialize all animations on page load
     */
    init() {
        // Observe elements for scroll animations
        this.observeElements('.feature-card', { animation: 'fadeIn' });
        this.observeElements('.testimonial-card', { animation: 'slideIn' });
        this.observeElements('.step', { animation: 'scaleIn' });
        this.observeElements('.comparison-card', { animation: 'fadeIn' });
        
        // Add hover animations to interactive elements
        document.querySelectorAll('.cta-button, .feature-card, .testimonial-card, .step').forEach(element => {
            this.hoverAnimation(element);
        });
        
        // Add pulse animation to important elements
        document.querySelectorAll('.hero-buttons .cta-button').forEach(element => {
            this.pulse(element, { scale: 1.05 });
        });
        
        // Initialize navigation animations
        this.initNavigationAnimations();
        
        // Initialize hero section animations
        this.initHeroAnimations();
    }

    /**
     * Initialize navigation-specific animations
     */
    initNavigationAnimations() {
        const navLinks = document.querySelectorAll('.nav-links a');
        const logo = document.querySelector('.logo');
        
        // Logo animation
        if (logo) {
            this.hoverAnimation(logo, { scale: 1.1 });
        }
        
        // Navigation links stagger animation
        navLinks.forEach((link, index) => {
            link.style.opacity = '0';
            link.style.transform = 'translateY(-20px)';
            
            setTimeout(() => {
                this.animate(link, {
                    opacity: '1',
                    transform: 'translateY(0)'
                }, { duration: 400, delay: index * 100 });
            }, 500 + index * 100);
        });
    }

    /**
     * Initialize hero section animations
     */
    initHeroAnimations() {
        const heroContent = document.querySelector('.hero-content');
        const heroImage = document.querySelector('.hero-image');
        
        if (heroContent) {
            heroContent.style.opacity = '0';
            heroContent.style.transform = 'translateX(-50px)';
            
            setTimeout(() => {
                this.animate(heroContent, {
                    opacity: '1',
                    transform: 'translateX(0)'
                }, { duration: 800, easing: 'easeOut' });
            }, 300);
        }
        
        if (heroImage) {
            heroImage.style.opacity = '0';
            heroImage.style.transform = 'translateX(50px) scale(0.9)';
            
            setTimeout(() => {
                this.animate(heroImage, {
                    opacity: '1',
                    transform: 'translateX(0) scale(1)'
                }, { duration: 800, easing: 'easeOut' });
            }, 600);
        }
    }
}

// Create global animation instance
const animations = new AnimationSystem();

// Initialize animations when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    animations.init();
});

// Export for use in other files
window.animations = animations;

