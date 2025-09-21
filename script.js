// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all functions
    initMobileNav();
    initTypewriter();
    initStatsAnimation();
    initScrollEffects();
    initImageAnimations();
    initBioSlider();
    initReviewsSlider();
    initReviewModal();
    initLoadingAnimation();
    initScrollToTop();
    updateFooterYear();
    loadStoredReviews(); // Load previously saved reviews
}); // <-- This was missing

// Mobile Navigation Toggle
function initMobileNav() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            hamburger.classList.toggle('active');
        });

        // Close mobile menu when clicking on a link
        const navItems = document.querySelectorAll('.nav-menu a');
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                navMenu.classList.remove('active');
                hamburger.classList.remove('active');
            });
        });
    }
}

// Typewriter Effect for Hero Name
function initTypewriter() {
    const typewriterElement = document.querySelector('.typewriter');
    if (!typewriterElement) return;

    const text = typewriterElement.getAttribute('data-text') || 'Tianna Gibbs';
    const cursor = document.querySelector('.cursor');
    
    let index = 0;
    let isDeleting = false;
    let currentText = '';
    
    function typeWriter() {
        if (!isDeleting && index <= text.length) {
            currentText = text.substring(0, index);
            typewriterElement.textContent = currentText;
            index++;
            
            if (index > text.length) {
                setTimeout(() => {
                    isDeleting = true;
                }, 1000); // Pause before deleting
            }
        } else if (isDeleting && index >= 0) {
            currentText = text.substring(0, index);
            typewriterElement.textContent = currentText;
            index--;
            
            if (index < 0) {
                isDeleting = false;
                index = 0;
                // Restart the cycle after 4 seconds total
                setTimeout(typeWriter, 1000);
                return;
            }
        }
        
        const speed = isDeleting ? 80 : 120;
        setTimeout(typeWriter, speed);
    }
    
    // Start the typewriter effect
    setTimeout(typeWriter, 500);
}

// Animated Stats Counter
function initStatsAnimation() {
    const statNumbers = document.querySelectorAll('.stat-number');
    const statsSection = document.querySelector('.stats');
    let hasAnimated = false;
    
    const observerOptions = {
        threshold: 0.3,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !hasAnimated) {
                hasAnimated = true;
                // Animate all stat numbers when stats section comes into view
                statNumbers.forEach((stat, index) => {
                    setTimeout(() => {
                        animateCounter(stat);
                    }, index * 200); // Stagger the animations
                });
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe the stats section instead of individual numbers
    if (statsSection) {
        observer.observe(statsSection);
    }
}

function animateCounter(element) {
    const target = parseInt(element.getAttribute('data-target'));
    const duration = 2000;
    const increment = target / (duration / 16);
    let current = 0;

    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        
        // Format numbers based on the original text content
        const originalText = element.getAttribute('data-target');
        const formattedNumber = Math.floor(current);
        
        // Handle different number formats
        if (target >= 1000) {
            const thousands = Math.floor(formattedNumber / 1000);
            const remainder = formattedNumber % 1000;
            if (remainder === 0) {
                element.textContent = thousands + 'k+';
            } else {
                element.textContent = thousands + '.' + Math.floor(remainder / 100) + 'k+';
            }
        } else {
            element.textContent = formattedNumber;
        }
    }, 16);
}

// Scroll Effects
function initScrollEffects() {
    const navbar = document.querySelector('.navbar');
    let lastScrollTop = 0;
    
    // Navbar background on scroll
    function handleNavbarScroll() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        if (scrollTop > 100) {
            navbar?.classList.add('scrolled');
        } else {
            navbar?.classList.remove('scrolled');
        }
        
        // Hide/show navbar on scroll
        if (scrollTop > lastScrollTop && scrollTop > 200) {
            navbar?.classList.add('nav-hidden');
        } else {
            navbar?.classList.remove('nav-hidden');
        }
        
        lastScrollTop = scrollTop;
    }
    
    // Parallax effect for hero section
    function handleParallax() {
        const scrolled = window.pageYOffset;
        const heroImage = document.querySelector('.hero-img');
        const floatingElements = document.querySelectorAll('.floating-icon');
        
        if (heroImage) {
            const rate = scrolled * -0.5;
            heroImage.style.transform = `translateY(${rate}px)`;
        }
        
        // Animate floating elements on scroll
        floatingElements.forEach((element, index) => {
            const rate = scrolled * (0.2 + index * 0.1);
            element.style.transform = `translateY(${rate}px) rotate(${rate * 0.5}deg)`;
        });
    }
    
    // Throttled scroll handler
    let ticking = false;
    function handleScroll() {
        if (!ticking) {
            requestAnimationFrame(() => {
                handleNavbarScroll();
                handleParallax();
                ticking = false;
            });
            ticking = true;
        }
    }
    
    window.addEventListener('scroll', handleScroll);
    
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Image Animations and Lazy Loading
function initImageAnimations() {
    // Intersection Observer for fade-in animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                fadeObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe elements for fade-in animation
    const elementsToAnimate = document.querySelectorAll('.bio-image-card, .text-card, .stat-item');
    elementsToAnimate.forEach(el => {
        el.classList.add('fade-element');
        fadeObserver.observe(el);
    });

    // Lazy loading for images
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    img.classList.add('loaded');
                    imageObserver.unobserve(img);
                }
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// Loading Animation
function initLoadingAnimation() {
    // Create loading overlay
    const loadingOverlay = document.createElement('div');
    loadingOverlay.className = 'loading-overlay';
    loadingOverlay.innerHTML = `
        <div class="loading-spinner">
            <div class="spinner"></div>
            <p>Loading...</p>
        </div>
    `;
    document.body.appendChild(loadingOverlay);

    // Remove loading overlay when page is fully loaded
    window.addEventListener('load', () => {
        setTimeout(() => {
            loadingOverlay.classList.add('fade-out');
            setTimeout(() => {
                loadingOverlay.remove();
            }, 500);
        }, 1000);
    });
}

// Scroll to Top Button
function initScrollToTop() {
    const scrollBtn = document.createElement('button');
    scrollBtn.className = 'scroll-to-top';
    scrollBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    scrollBtn.setAttribute('aria-label', 'Scroll to top');
    document.body.appendChild(scrollBtn);

    // Show/hide scroll button
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            scrollBtn.classList.add('visible');
        } else {
            scrollBtn.classList.remove('visible');
        }
    });

    // Scroll to top functionality
    scrollBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// Bio Text Slider
function initBioSlider() {
    const slides = document.querySelectorAll('.slide');
    const navDots = document.querySelectorAll('.nav-dot');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    
    if (!slides.length) return;
    
    let currentSlide = 0;
    const totalSlides = slides.length;
    
    // Auto-advance timer
    let autoAdvanceTimer;
    const autoAdvanceDelay = 5000; // 5 seconds
    
    function showSlide(index) {
        // Remove active class from all slides and dots
        slides.forEach(slide => slide.classList.remove('active'));
        navDots.forEach(dot => dot.classList.remove('active'));
        
        // Add active class to current slide and dot
        slides[index].classList.add('active');
        navDots[index].classList.add('active');
        
        currentSlide = index;
    }
    
    function nextSlide() {
        const next = (currentSlide + 1) % totalSlides;
        showSlide(next);
    }
    
    function prevSlide() {
        const prev = (currentSlide - 1 + totalSlides) % totalSlides;
        showSlide(prev);
    }
    
    function startAutoAdvance() {
        autoAdvanceTimer = setInterval(nextSlide, autoAdvanceDelay);
    }
    
    function stopAutoAdvance() {
        clearInterval(autoAdvanceTimer);
    }
    
    function resetAutoAdvance() {
        stopAutoAdvance();
        startAutoAdvance();
    }
    
    // Navigation dot event listeners
    navDots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            showSlide(index);
            resetAutoAdvance();
        });
    });
    
    // Arrow button event listeners
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            nextSlide();
            resetAutoAdvance();
        });
    }
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            prevSlide();
            resetAutoAdvance();
        });
    }
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        const sliderContainer = document.querySelector('.bio-text-slider');
        if (!sliderContainer) return;
        
        const rect = sliderContainer.getBoundingClientRect();
        const isInView = rect.top < window.innerHeight && rect.bottom > 0;
        
        if (isInView) {
            if (e.key === 'ArrowLeft') {
                prevSlide();
                resetAutoAdvance();
                e.preventDefault();
            } else if (e.key === 'ArrowRight') {
                nextSlide();
                resetAutoAdvance();
                e.preventDefault();
            }
        }
    });
    
    // Pause auto-advance on hover
    const sliderContainer = document.querySelector('.bio-text-slider');
    if (sliderContainer) {
        sliderContainer.addEventListener('mouseenter', stopAutoAdvance);
        sliderContainer.addEventListener('mouseleave', startAutoAdvance);
    }
    
    // Touch/swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;
    
    if (sliderContainer) {
        sliderContainer.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            stopAutoAdvance();
        });
        
        sliderContainer.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
            startAutoAdvance();
        });
    }
    
    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;
        
        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                nextSlide(); // Swipe left - next slide
            } else {
                prevSlide(); // Swipe right - previous slide
            }
        }
    }
    
    // Initialize
    showSlide(0);
    startAutoAdvance();
    
    // Intersection Observer to pause when not visible
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                startAutoAdvance();
            } else {
                stopAutoAdvance();
            }
        });
    }, { threshold: 0.5 });
    
    if (sliderContainer) {
        observer.observe(sliderContainer);
    }
}

// Reviews Slider Functionality
function initReviewsSlider() {
    const slider = document.querySelector('.reviews-slider');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const dotsContainer = document.getElementById('sliderDots');
    
    if (!slider) return;
    
    let cards = slider.querySelectorAll('.review-card');
    let totalCards = cards.length;
    let currentIndex = 0;
    let cardsPerView = getCardsPerView();
    let maxIndex = Math.max(0, totalCards - cardsPerView);
    
    // Touch/swipe variables
    let startX = 0;
    let currentX = 0;
    let isDragging = false;
    let startTransform = 0;
    
    function getCardsPerView() {
        const width = window.innerWidth;
        if (width >= 1024) return 3; // Desktop
        if (width >= 768) return 2;  // Tablet
        return 1; // Mobile
    }
    
    function updateSlider() {
        if (cards.length === 0) return;
        const cardWidth = cards[0].offsetWidth;
        const gap = 32; // 2rem gap
        const translateX = -(currentIndex * (cardWidth + gap));
        slider.style.transform = `translateX(${translateX}px)`;
        
        // Update navigation buttons
        if (prevBtn && nextBtn) {
            prevBtn.disabled = currentIndex === 0;
            nextBtn.disabled = currentIndex >= maxIndex;
        }
        
        // Update dots for mobile
        updateDots();
    }
    
    function createDots() {
        if (!dotsContainer) return;
        
        dotsContainer.innerHTML = '';
        // Calculate dots based on screen size and total cards
        const totalDots = window.innerWidth <= 767 ? totalCards : Math.ceil(totalCards / cardsPerView);
        
        console.log(`Creating ${totalDots} dots for ${totalCards} cards (${cardsPerView} per view)`);
        
        for (let i = 0; i < totalDots; i++) {
            const dot = document.createElement('div');
            dot.className = 'dot';
            if (i === 0) dot.classList.add('active');
            
            dot.addEventListener('click', () => {
                // Calculate the correct index based on screen size
                if (window.innerWidth <= 767) {
                    // Mobile: each dot represents one card
                    currentIndex = i;
                } else {
                    // Desktop/Tablet: each dot represents a group of cards
                    currentIndex = i * cardsPerView;
                }
                currentIndex = Math.min(currentIndex, maxIndex);
                updateSlider();
            });
            
            dotsContainer.appendChild(dot);
        }
    }
    
    function updateDots() {
        if (!dotsContainer) return;
        
        const dots = dotsContainer.querySelectorAll('.dot');
        dots.forEach((dot, index) => {
            dot.classList.remove('active');
            const dotIndex = window.innerWidth <= 767 ? currentIndex : Math.floor(currentIndex / cardsPerView);
            if (index === dotIndex) {
                dot.classList.add('active');
            }
        });
    }
    
    function nextSlide() {
        if (currentIndex < maxIndex) {
            currentIndex += window.innerWidth <= 767 ? 1 : cardsPerView;
            currentIndex = Math.min(currentIndex, maxIndex);
            updateSlider();
        }
    }
    
    function prevSlide() {
        if (currentIndex > 0) {
            currentIndex -= window.innerWidth <= 767 ? 1 : cardsPerView;
            currentIndex = Math.max(currentIndex, 0);
            updateSlider();
        }
    }
    
    // Touch/Swipe functionality for mobile
    function handleTouchStart(e) {
        if (window.innerWidth > 767) return;
        
        startX = e.touches[0].clientX;
        isDragging = true;
        startTransform = currentIndex;
        slider.style.transition = 'none';
    }
    
    function handleTouchMove(e) {
        if (!isDragging || window.innerWidth > 767) return;
        
        e.preventDefault();
        currentX = e.touches[0].clientX;
        const diffX = startX - currentX;
        const cardWidth = cards[0].offsetWidth + 32; // Include gap
        
        // Calculate temporary position
        const tempIndex = startTransform + (diffX / cardWidth);
        const clampedIndex = Math.max(0, Math.min(tempIndex, maxIndex));
        
        const translateX = -(clampedIndex * cardWidth);
        slider.style.transform = `translateX(${translateX}px)`;
    }
    
    function handleTouchEnd(e) {
        if (!isDragging || window.innerWidth > 767) return;
        
        isDragging = false;
        slider.style.transition = 'transform 0.5s ease';
        
        const diffX = startX - currentX;
        const threshold = 50; // Minimum swipe distance
        
        if (Math.abs(diffX) > threshold) {
            if (diffX > 0 && currentIndex < maxIndex) {
                // Swipe left - next slide
                currentIndex++;
            } else if (diffX < 0 && currentIndex > 0) {
                // Swipe right - previous slide
                currentIndex--;
            }
        }
        
        updateSlider();
    }
    
    // Event listeners
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);
    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    
    // Touch events for mobile swipe
    slider.addEventListener('touchstart', handleTouchStart, { passive: false });
    slider.addEventListener('touchmove', handleTouchMove, { passive: false });
    slider.addEventListener('touchend', handleTouchEnd);
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') prevSlide();
        if (e.key === 'ArrowRight') nextSlide();
    });
    
    // Handle window resize
    function handleResize() {
        const newCardsPerView = getCardsPerView();
        if (newCardsPerView !== cardsPerView) {
            cardsPerView = newCardsPerView;
            maxIndex = Math.max(0, totalCards - cardsPerView);
            currentIndex = Math.min(currentIndex, maxIndex);
            createDots();
            updateSlider();
        }
    }
    
    window.addEventListener('resize', debounce(handleResize, 250));
    
    // Initialize
    createDots();
    updateSlider();
    
    // Listen for custom event to reinitialize after new reviews are added
    document.addEventListener('reviewsSliderUpdate', () => {
        // Get fresh references to all cards
        const updatedCards = slider.querySelectorAll('.review-card');
        const updatedTotalCards = updatedCards.length;
        
        if (updatedTotalCards !== totalCards) {
            // Update all variables with fresh values
            cards = updatedCards;
            totalCards = updatedTotalCards;
            cardsPerView = getCardsPerView(); // Recalculate cards per view
            maxIndex = Math.max(0, totalCards - cardsPerView);
            currentIndex = 0; // Reset to first slide
            
            // Recreate dots and update slider
            createDots();
            updateSlider();
            
            console.log(`Slider updated: ${totalCards} total cards, ${cardsPerView} per view, maxIndex: ${maxIndex}`);
        }
    });
    
    // Manual slider only - no auto-play functionality
}

// Review Modal Functionality
function initReviewModal() {
    const leaveReviewBtn = document.getElementById('leaveReviewBtn');
    const reviewModal = document.getElementById('reviewModal');
    const closeModal = document.getElementById('closeModal');
    const cancelReview = document.getElementById('cancelReview');
    const reviewForm = document.getElementById('reviewForm');
    const starRating = document.getElementById('starRating');
    const reviewRatingInput = document.getElementById('reviewRating');
    const profileImageInput = document.getElementById('profileImage');
    const imagePreview = document.getElementById('imagePreview');
    const previewLetter = document.getElementById('previewLetter');
    const reviewerNameInput = document.getElementById('reviewerName');

    // Check if elements exist (only on reviews page)
    if (!leaveReviewBtn || !reviewModal) return;

    // Image preview functionality
    function updateImagePreview() {
        const file = profileImageInput.files[0];
        const reviewerName = reviewerNameInput.value.trim();
        
        if (file) {
            // Show uploaded image
            const reader = new FileReader();
            reader.onload = function(e) {
                imagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
            };
            reader.readAsDataURL(file);
        } else {
            // Show first letter of brand name or default
            const firstLetter = reviewerName ? reviewerName.charAt(0).toUpperCase() : '?';
            imagePreview.innerHTML = `<span class="preview-letter">${firstLetter}</span>`;
        }
    }

    // Update preview when image is selected
    if (profileImageInput) {
        profileImageInput.addEventListener('change', updateImagePreview);
    }

    // Update preview when name changes
    if (reviewerNameInput) {
        reviewerNameInput.addEventListener('input', function() {
            // Only update if no image is selected
            if (!profileImageInput.files[0]) {
                updateImagePreview();
            }
        });
    }

    // Open modal when leave review button is clicked
    leaveReviewBtn.addEventListener('click', function() {
        reviewModal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
        // Initialize preview with default state
        updateImagePreview();
    });

    // Close modal functions
    function closeReviewModal() {
        reviewModal.classList.remove('active');
        document.body.style.overflow = ''; // Restore scrolling
        reviewForm.reset(); // Reset form
        resetStarRating(); // Reset star rating
        updateImagePreview(); // Reset image preview
    }

    // Close modal when close button is clicked
    if (closeModal) {
        closeModal.addEventListener('click', closeReviewModal);
    }

    // Close modal when cancel button is clicked
    if (cancelReview) {
        cancelReview.addEventListener('click', closeReviewModal);
    }

    // Close modal when clicking outside of it
    reviewModal.addEventListener('click', function(e) {
        if (e.target === reviewModal) {
            closeReviewModal();
        }
    });

    // Close modal with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && reviewModal.classList.contains('active')) {
            closeReviewModal();
        }
    });

    // Star rating functionality
    if (starRating && reviewRatingInput) {
        const stars = starRating.querySelectorAll('i');
        
        stars.forEach((star, index) => {
            star.addEventListener('click', function() {
                const rating = index + 1;
                reviewRatingInput.value = rating;
                updateStarDisplay(rating);
            });

            star.addEventListener('mouseenter', function() {
                const rating = index + 1;
                updateStarDisplay(rating);
            });
        });

        starRating.addEventListener('mouseleave', function() {
            const currentRating = reviewRatingInput.value;
            updateStarDisplay(currentRating);
        });

        function updateStarDisplay(rating) {
            stars.forEach((star, index) => {
                if (index < rating) {
                    star.classList.remove('far');
                    star.classList.add('fas', 'active');
                } else {
                    star.classList.remove('fas', 'active');
                    star.classList.add('far');
                }
            });
        }

        function resetStarRating() {
            reviewRatingInput.value = 1; // Start with 1 star instead of 5
            updateStarDisplay(1);
        }

        // Initialize with 1 star
        updateStarDisplay(1);
    }





    // Function to update slider navigation after adding new review
    function updateSliderNavigation() {
        const reviewsSlider = document.querySelector('.reviews-slider');
        const sliderDots = document.getElementById('sliderDots');
        
        if (!reviewsSlider || !sliderDots) return;
        
        const cards = reviewsSlider.querySelectorAll('.review-card');
        
        // Clear existing dots
        sliderDots.innerHTML = '';
        
        // Create new dots for mobile
        const totalDots = window.innerWidth <= 767 ? cards.length : Math.ceil(cards.length / getCardsPerView());
        
        for (let i = 0; i < totalDots; i++) {
            const dot = document.createElement('div');
            dot.className = 'dot';
            if (i === 0) dot.classList.add('active');
            
            dot.addEventListener('click', () => {
                const reviewsSliderInstance = getReviewsSliderInstance();
                if (reviewsSliderInstance) {
                    reviewsSliderInstance.goToSlide(i);
                }
            });
            
            sliderDots.appendChild(dot);
        }
    }

    // Function to get cards per view (matching the reviews slider logic)
    function getCardsPerView() {
        const width = window.innerWidth;
        if (width >= 1024) return 3; // Desktop
        if (width >= 768) return 2;  // Tablet
        return 1; // Mobile
    }

    // Function to get the reviews slider instance
    function getReviewsSliderInstance() {
        // This would need to be implemented to access the slider's methods
        // For now, we'll manually update the slider
        return null;
    }

    // Function to reset slider to first slide
    function resetSliderToFirst() {
        const reviewsSlider = document.querySelector('.reviews-slider');
        if (!reviewsSlider) return;
        
        // Reset transform to show first slide
        reviewsSlider.style.transform = 'translateX(0px)';
        
        // Update active dot
        const dots = document.querySelectorAll('.slider-dots .dot');
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === 0);
        });
        
        // Trigger a resize event to update the slider properly
        setTimeout(() => {
            window.dispatchEvent(new Event('resize'));
        }, 100);
    }

    // Handle form submission
    if (reviewForm) {
        reviewForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = new FormData(reviewForm);
            const profileImageFile = formData.get('profileImage');
            
            // Process profile image - convert to base64 for persistence
            let profileImageBase64 = null;
            
            if (profileImageFile && profileImageFile.size > 0) {
                // Convert image to base64
                profileImageBase64 = await new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        resolve(e.target.result);
                    };
                    reader.readAsDataURL(profileImageFile);
                });
            }
            
            const reviewData = {
                name: formData.get('reviewerName'),
                rating: formData.get('reviewRating'),
                text: formData.get('reviewText'),
                profileImage: profileImageBase64,
                date: new Date().toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                })
            };

            // Validate form
            if (!reviewData.name || !reviewData.text) {
                alert('Please fill in all required fields.');
                return;
            }

            // Save review to server for persistence
            try {
                await saveReviewToStorage(reviewData);
                
                // Add review to slider
                addReviewToSlider(reviewData);

                // Show success message
                showSuccessModal();
                
                // Close modal
                closeReviewModal();
                
                console.log('Review submitted successfully:', reviewData);
            } catch (error) {
                console.error('Error submitting review:', error);
                alert('There was an error submitting your review. Please try again.');
            }
        });
    }
}

// Function to add review to slider
function addReviewToSlider(reviewData) {
    const reviewsSlider = document.querySelector('.reviews-slider');
    if (!reviewsSlider) return;

    // Create new review card
    const newReviewCard = createReviewCard(reviewData);
    
    // Mark this as a user-added review for easy identification
    newReviewCard.setAttribute('data-user-review', 'true');
    
    // Add the new review as the first card
    reviewsSlider.insertBefore(newReviewCard, reviewsSlider.firstChild);
    
    // Reinitialize the reviews slider to handle the new card
    reinitializeReviewsSlider();
}

// Function to reinitialize the reviews slider after adding new content
function reinitializeReviewsSlider() {
    // Trigger the reviews slider reinitialization
    setTimeout(() => {
        // Dispatch a custom event to reinitialize the slider
        const event = new CustomEvent('reviewsSliderUpdate');
        document.dispatchEvent(event);
        
        // Also trigger a resize to update the layout
        window.dispatchEvent(new Event('resize'));
    }, 100);
}

// Function to create a new review card
function createReviewCard(reviewData) {
    const reviewCard = document.createElement('div');
    reviewCard.className = 'review-card';
    
    // Generate stars HTML based on rating - only fill the exact number of stars
    let starsHTML = '';
    const rating = parseInt(reviewData.rating) || 0;
    for (let i = 0; i < 5; i++) {
        if (i < rating) {
            starsHTML += '<i class="fas fa-star filled"></i>';
        } else {
            starsHTML += '<i class="far fa-star"></i>';
        }
    }
    
    // Create profile photo content - either image or first letter
    let profilePhotoContent = '';
    if (reviewData.profileImage) {
        profilePhotoContent = `<img src="${reviewData.profileImage}" alt="${reviewData.name} Profile">`;
    } else {
        // Use first letter of brand name with a nice background
        const firstLetter = reviewData.name.charAt(0).toUpperCase();
        profilePhotoContent = `<span class="profile-letter">${firstLetter}</span>`;
    }
    
    reviewCard.innerHTML = `
        <div class="review-profile-row">
            <div class="profile-photo">
                ${profilePhotoContent}
            </div>
            <h3 class="brand-name">${reviewData.name}</h3>
        </div>
        <div class="review-date">${reviewData.date}</div>
        <div class="review-stars">
            ${starsHTML}
        </div>
        <p class="review-text">"${reviewData.text}"</p>
    `;
    
    return reviewCard;
}

// Review Storage Functions
async function saveReviewToStorage(reviewData) {
    try {
        const response = await fetch('http://localhost:8001/api/reviews', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(reviewData)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('Review saved to server:', result);
        return result;
    } catch (error) {
        console.error('Error saving review to server:', error);
        // Fallback to localStorage if server fails
        try {
            const existingReviews = JSON.parse(localStorage.getItem('userReviews') || '[]');
            // Check if this review already exists to prevent duplicates
            const isDuplicate = existingReviews.some(review => 
                review.name === reviewData.name && 
                review.text === reviewData.text && 
                review.date === reviewData.date
            );
            
            if (!isDuplicate) {
                existingReviews.unshift(reviewData);
                localStorage.setItem('userReviews', JSON.stringify(existingReviews));
                console.log('Review saved to localStorage as fallback');
            } else {
                console.log('Duplicate review detected, not saving to localStorage');
            }
        } catch (fallbackError) {
            console.error('Fallback storage also failed:', fallbackError);
        }
    }
}

async function loadStoredReviews() {
    try {
        // Only load on reviews page to avoid duplicates on other pages
        const reviewsSlider = document.querySelector('.reviews-slider');
        if (!reviewsSlider) {
            return;
        }
        
        // Clear any previously added user reviews (keep only the original static reviews)
        // Remove all review cards that have a data-user-review attribute
        const userReviewCards = reviewsSlider.querySelectorAll('.review-card[data-user-review="true"]');
        userReviewCards.forEach(card => card.remove());
        
        // Try to get reviews from server first
        try {
            const response = await fetch('http://localhost:8001/api/reviews');
            if (response.ok) {
                const serverReviews = await response.json();
                
                // Add each server review to the slider in reverse order to maintain newest first
                // Since the server already returns them in newest-first order, we need to reverse
                // when adding to maintain that order (because addReviewToSlider inserts at beginning)
                for (let i = serverReviews.length - 1; i >= 0; i--) {
                    addReviewToSlider(serverReviews[i]);
                }
                
                console.log('Loaded', serverReviews.length, 'reviews from server');
                return;
            }
        } catch (serverError) {
            console.warn('Could not load reviews from server, trying localStorage:', serverError);
        }
        
        // Fallback to localStorage if server fails
        const storedReviews = JSON.parse(localStorage.getItem('userReviews') || '[]');
        
        // Add each stored review to the slider in reverse order to maintain newest first
        for (let i = storedReviews.length - 1; i >= 0; i--) {
            addReviewToSlider(storedReviews[i]);
        }
        
        console.log('Loaded', storedReviews.length, 'reviews from localStorage');
    } catch (error) {
        console.error('Error loading reviews:', error);
    }
}

function clearStoredReviews() {
    try {
        localStorage.removeItem('userReviews');
        console.log('All stored reviews cleared');
    } catch (error) {
        console.error('Error clearing stored reviews:', error);
    }
}

// Success Modal Functions
function showSuccessModal() {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.style.display = 'block';
        // Prevent body scroll when modal is open
        document.body.style.overflow = 'hidden';
    }
}

function closeSuccessModal() {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.style.display = 'none';
        // Restore body scroll
        document.body.style.overflow = 'auto';
    }
}

// Close modal when clicking outside of it
document.addEventListener('click', function(event) {
    const modal = document.getElementById('successModal');
    if (event.target === modal) {
        closeSuccessModal();
    }
});

// Close modal with Escape key
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeSuccessModal();
    }
});

// Update Footer Year
function updateFooterYear() {
    const yearElement = document.querySelector('.current-year');
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
}

// Form Validation (if forms are added later)
function validateForm(form) {
    const inputs = form.querySelectorAll('input[required], textarea[required]');
    let isValid = true;

    inputs.forEach(input => {
        if (!input.value.trim()) {
            input.classList.add('error');
            isValid = false;
        } else {
            input.classList.remove('error');
        }
    });

    return isValid;
}

// Utility function for debouncing
function debounce(func, wait) {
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

// Performance optimization
const debouncedResize = debounce(() => {
    // Handle resize events
    console.log('Window resized');
}, 250);

window.addEventListener('resize', debouncedResize);

// Accessibility improvements
document.addEventListener('keydown', (e) => {
    // Skip to main content with Tab key
    if (e.key === 'Tab' && !e.shiftKey) {
        const focusableElements = document.querySelectorAll(
            'a[href], button, textarea, input[type="text"], input[type="radio"], input[type="checkbox"], select'
        );
        
        // Add focus indicators
        focusableElements.forEach(el => {
            el.addEventListener('focus', () => el.classList.add('keyboard-focus'));
            el.addEventListener('blur', () => el.classList.remove('keyboard-focus'));
        });
    }
});

// Error handling
window.addEventListener('error', (e) => {
    console.error('JavaScript error:', e.error);
});

// Service Worker registration (for PWA features)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}