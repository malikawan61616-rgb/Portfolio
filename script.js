document.addEventListener('DOMContentLoaded', function() {
    // Flag to prevent double animations
    let animationsInitialized = false;
    
    // Mobile Menu Toggle
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const navbarLinks = document.querySelector('.navbar-links');
    
    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', function() {
            navbarLinks.classList.toggle('active');
            document.body.classList.toggle('menu-open');
        });
        
        // Close menu when clicking on a link
        document.querySelectorAll('.navbar-links a').forEach(link => {
            link.addEventListener('click', function() {
                navbarLinks.classList.remove('active');
                document.body.classList.remove('menu-open');
            });
        });
    }

    // Initialize animations only once
    if (!animationsInitialized) {
        // --- Animations on load - optimized ---
        const navbarLogo = document.querySelector('.navbar-logo');
        const homepageLeft = document.querySelector('.homepage-left');
        const homepageRight = document.querySelector('.homepage-right');
        
        // Use requestAnimationFrame for smoother animations
        requestAnimationFrame(() => {
            if (navbarLogo) navbarLogo.classList.add('animated');
            if (navbarLinks) navbarLinks.classList.add('animated');
            
            // Stagger animations for better performance
            if (homepageLeft) {
                setTimeout(() => {
                    requestAnimationFrame(() => homepageLeft.classList.add('animated'));
                }, 150);
            }
            
            if (homepageRight) {
                setTimeout(() => {
                    requestAnimationFrame(() => homepageRight.classList.add('animated'));
                }, 350);
            }
        });
        
        animationsInitialized = true;
    }

    // Ensure floating boxes are visible on mobile with better performance
    const floatingBoxes = document.querySelectorAll('.floating-box');
    if (floatingBoxes.length > 0) {
        requestAnimationFrame(() => {
            floatingBoxes.forEach(box => {
                box.style.opacity = '1';
                box.style.willChange = 'transform'; // Performance hint for browsers
            });
        });
    }
    
    // Back to Top Button - with performance optimization
    const backToTopButton = document.querySelector('.back-to-top');
    if (backToTopButton) {
        // Throttle scroll event for better performance
        let lastScrollY = 0;
        let ticking = false;
        
        window.addEventListener('scroll', () => {
            lastScrollY = window.scrollY;
            
            if (!ticking) {
                requestAnimationFrame(() => {
                    if (lastScrollY > 300) {
                        backToTopButton.classList.add('visible');
                    } else {
                        backToTopButton.classList.remove('visible');
                    }
                    ticking = false;
                });
                ticking = true;
            }
        });
        
        // Scroll to top when clicked
        backToTopButton.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // Section fade-up animation - optimized for performance
    const sections = document.querySelectorAll('.section-fadeup');
    
    // Create a map to track sections that have already been animated
    const animatedSections = new Map();
    sections.forEach(section => {
        animatedSections.set(section, false);
    });
    
    // Use optimized intersection observer with better options
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            // Only animate if not already animated and is now intersecting
            if (!animatedSections.get(entry.target) && entry.isIntersecting) {
                // Use requestAnimationFrame for smoother animation
                requestAnimationFrame(() => {
                    entry.target.classList.add('animated');
                    // Mark this section as animated
                    animatedSections.set(entry.target, true);
                    // Unobserve this section to prevent further callbacks
                    observer.unobserve(entry.target);
                });
            }
        });
    }, { 
        threshold: 0.15,
        rootMargin: '0px 0px -10% 0px' // Trigger a bit before the element enters viewport
    });
    
    // Observe all sections
    sections.forEach(section => {
        observer.observe(section);
    });

    // Prevent horizontal scroll but allow vertical scroll on mobile - optimized
    function adjustScrolling() {
        if (window.innerWidth <= 992) {
            document.body.style.overflowX = 'hidden';
            document.body.style.overflowY = 'visible';
            document.documentElement.style.overflowX = 'hidden';
            document.documentElement.style.overflowY = 'visible';
            // Add transform: translate3d(0,0,0) to force GPU acceleration
            document.body.style.transform = 'translate3d(0,0,0)';
        } else {
            // Reset transform on desktop
            document.body.style.transform = '';
        }
    }
    
    adjustScrolling();
    // Throttle resize event for better performance
    let resizeTimeout;
    window.addEventListener('resize', function() {
        if (resizeTimeout) clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(adjustScrolling, 100);
    });

    // Optimized smooth scrolling for all navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                const navbarHeight = document.querySelector('.navbar').offsetHeight;
                const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - navbarHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Add active class to nav links on scroll - optimized
    let scrollTimeout;
    const navLinks = document.querySelectorAll('.navbar-links a');
    window.addEventListener('scroll', () => {
        if (scrollTimeout) clearTimeout(scrollTimeout);
        
        scrollTimeout = setTimeout(() => {
            let current = '';
            sections.forEach(section => {
                if (section.id) {
                    const sectionTop = section.offsetTop;
                    const sectionHeight = section.clientHeight;
                    if (window.scrollY >= sectionTop - 100) {
                        current = section.getAttribute('id');
                    }
                }
            });
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href').slice(1) === current) {
                    link.classList.add('active');
                }
            });
        }, 50); // Reduced from typical 100ms for better responsiveness
    });

    // Contact Form Handling
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        const formStatus = document.getElementById('formStatus');
        const submitBtn = contactForm.querySelector('.submit-btn');

        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Show loading state
            submitBtn.classList.add('loading');
            formStatus.style.display = 'none';
            
            // Get form data
            const formData = new FormData(contactForm);
            const formObject = {};
            formData.forEach((value, key) => {
                formObject[key] = value;
            });
            
            // Use FormSubmit.co service - a free email forwarding service
            const serviceURL = 'https://formsubmit.co/buildixagency@gmail.com';
            
            // Create a hidden form to submit to FormSubmit.co
            const hiddenForm = document.createElement('form');
            hiddenForm.method = 'POST';
            hiddenForm.action = serviceURL;
            hiddenForm.style.display = 'none';
            
            // Add form fields
            for (const [key, value] of Object.entries(formObject)) {
                const input = document.createElement('input');
                input.type = 'hidden';
                input.name = key;
                input.value = value;
                hiddenForm.appendChild(input);
            }
            
            // Add required FormSubmit fields
            const ajaxInput = document.createElement('input');
            ajaxInput.type = 'hidden';
            ajaxInput.name = '_ajax';
            ajaxInput.value = 'true';
            hiddenForm.appendChild(ajaxInput);
            
            // Add success redirect URL
            const redirectInput = document.createElement('input');
            redirectInput.type = 'hidden';
            redirectInput.name = '_next';
            redirectInput.value = window.location.href;
            hiddenForm.appendChild(redirectInput);
            
            // Append form to body
            document.body.appendChild(hiddenForm);
            
            // Submit the form
            fetch(serviceURL, {
                method: 'POST',
                body: new FormData(hiddenForm),
                headers: {
                    'Accept': 'application/json'
                }
            })
            .then(response => {
                if (response.ok) {
                    // Show success message
                    formStatus.textContent = 'Thank you for your message! We will get back to you soon.';
                    formStatus.className = 'form-status success';
                    contactForm.reset();
                } else {
                    // Show error using WhatsApp fallback option
                    formStatus.innerHTML = 'Sorry, there was a problem sending your message. Please try again or contact us directly on <a href="https://wa.me/+923310095134" class="whatsapp-fallback-btn" target="_blank"><i class="fab fa-whatsapp"></i> WhatsApp</a>';
                    formStatus.className = 'form-status error';
                }
            })
            .catch(error => {
                // Show error with WhatsApp fallback
                formStatus.innerHTML = 'Sorry, there was a problem sending your message. Please try again or contact us directly on <a href="https://wa.me/+923310095134" class="whatsapp-fallback-btn" target="_blank"><i class="fab fa-whatsapp"></i> WhatsApp</a>';
                formStatus.className = 'form-status error';
            })
            .finally(() => {
                // Remove hidden form
                document.body.removeChild(hiddenForm);
                // Hide loading state
                submitBtn.classList.remove('loading');
                formStatus.style.display = 'block';
            });
        });
    }

    // Enhanced smooth scrolling for all internal links and buttons
    function smoothScrollTo(targetId) {
        if (targetId.length > 1 && document.querySelector(targetId)) {
            const targetElement = document.querySelector(targetId);
            const yOffset = -80; // Offset for fixed navbar
            const y = targetElement.getBoundingClientRect().top + window.pageYOffset + yOffset;
            window.scrollTo({
                top: y,
                behavior: 'smooth'
            });
        }
    }

    // For all anchor links
    [...document.querySelectorAll('a[href^="#"]')].forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId.length > 1 && document.querySelector(targetId)) {
                e.preventDefault();
                smoothScrollTo(targetId);
            }
        });
    });

    // For all .theme-btn and .contact-btn (if they are <a> or <button>)
    [...document.querySelectorAll('.theme-btn, .contact-btn')].forEach(btn => {
        btn.addEventListener('click', function(e) {
            let targetId = this.getAttribute('href');
            if (!targetId && this.dataset && this.dataset.target) {
                targetId = this.dataset.target;
            }
            if (targetId && targetId.startsWith('#') && document.querySelector(targetId)) {
                e.preventDefault();
                smoothScrollTo(targetId);
            }
        });
    });
});
