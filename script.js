document.addEventListener("DOMContentLoaded", () => {
    const body = document.body;
    const introLoader = document.getElementById("intro-loader");
    const introText = document.getElementById("intro-text");
    const heroCenter = document.querySelector('.hero-center');

    if (!introLoader || !introText) return;

    const languages = [
        "HOLA", "BONJOUR", "CIAO", "HALLO", "こんにちは", "안녕하세요", "مرحبا", "नमस्ते"
    ];

    // Lock page scrolling during intro
    body.classList.add("intro-active");

    // 1. Initial Delay 0.5s (Build Anticipation)
    setTimeout(() => {
        introText.textContent = "HELLO";
        introText.classList.add("show-hello");
        
        // 2. Hold HELLO for 0.8s
        setTimeout(() => {
            introText.classList.remove("show-hello");
            
            let delay = 0;
            const wordDuration = 180; // ~0.18s per word rapidly (faster)
            
            languages.forEach((word, index) => {
                const isLast = index === languages.length - 1;
                
                setTimeout(() => {
                    introText.textContent = word;
                    introText.style.animation = "none";
                    void introText.offsetWidth; // trigger layout reflow to restart animation
                    
                    if (isLast) {
                        // For the very final word, animate in and hold
                        introText.style.animation = "fadeBlurIn 0.15s ease-out forwards";
                        
                        // Apply final exit transition after a very brief hold (0.2s)
                        setTimeout(() => {
                            introText.classList.add("exit");
                            
                            // Trigger full page fade out soon after text begins fading out
                            setTimeout(() => {
                                introLoader.classList.add("fade-out");
                                body.classList.add("intro-done"); // Trigger hero components
                                
                                // Clean up the loader
                                setTimeout(() => {
                                    if (introLoader.parentNode) {
                                        introLoader.parentNode.removeChild(introLoader);
                                    }
                                    body.classList.remove("intro-active");
                                }, 1000); // Wait for the .fade-out 1s transition
                                
                            }, 300); // 0.3s for text to fully scale out and disappear
                            
                        }, 250); 
                        
                    } else {
                        // Normal sequence word
                        introText.style.animation = "fadeBlurWord 0.18s cubic-bezier(0.4, 0, 0.2, 1) forwards";
                    }
                }, delay);
                
                delay += wordDuration;
            });

        }, 800);

    }, 500);

    // --- GSAP Hero Card Sequence (Master Animation) ---
    gsap.registerPlugin(ScrollTrigger);

    const portraitCard = document.querySelector('.portrait-card');
    const servicesSection = document.querySelector('.services');
    const stackWrapper = document.querySelector('.cards-stack-wrapper');
    const aboutSection = document.querySelector('.about-me');

    if (portraitCard && heroCenter && servicesSection && stackWrapper && aboutSection) {
        // Initial setup
        gsap.set(heroCenter, { zIndex: 1000, position: 'relative' });
        
        // 1. PHASE 1 & 2: HERO TO SERVICES HEADER
        // We move the card as the user scrolls from the hero into services
        gsap.to(heroCenter, {
            scrollTrigger: {
                trigger: ".hero",
                start: "top top",
                endTrigger: ".services-header-full",
                end: "center center",
                scrub: 1.5,
                onEnter: () => portraitCard.classList.add('floating-depth'),
                onLeaveBack: () => portraitCard.classList.remove('floating-depth')
            },
            x: "32vw", // Move to the right side
            y: "85vh", // Move down to services header area
            rotate: 12, // Slight rotate as requested
            scale: 0.95, // Slight scale down
            ease: "power2.inOut"
        });

        // 2. PHASE 3 & 4: ENTER STACK & PIN (WITH FLIP)
        // We pin the card here so it "stops motion" while cards scroll on the left
        const stackTl = gsap.timeline({
            scrollTrigger: {
                trigger: ".cards-stack-wrapper",
                start: "top 20%",
                end: "bottom 80%",
                scrub: 0.5, // Faster scrub for more responsive feel
                pin: heroCenter,
                pinSpacing: false
            }
        });

        // Perform the flip quickly at the START of the stack section
        stackTl.to(".portrait-card .card-inner", {
            rotateY: 180,
            duration: 0.3, // Fast duration within the scrub timeline
            ease: "power2.inOut"
        })
        .to({}, { duration: 1 }); // Empty space to keep it flipped and static for the rest of the scroll

        // 3. PHASE 5: EXIT STACK TO CREATIVE CORE (ABOUT ME)
        // Flip back and move into the about section landing spot
        gsap.to(heroCenter, {
            scrollTrigger: {
                trigger: ".about-me",
                start: "top 95%",
                end: "top 30%",
                scrub: 1.2
            },
            x: "30vw",
            y: "115vh", // Adjusted landing position
            rotate: 0,
            scale: 1,
            ease: "power2.out"
        });

        // Flip back to front during the move to About section
        gsap.to(".portrait-card .card-inner", {
            scrollTrigger: {
                trigger: ".about-me",
                start: "top 90%",
                end: "top 50%",
                scrub: 1
            },
            rotateY: 0,
            ease: "power2.inOut"
        });
    }

    // --- Cards Stack Scroll Logic ---
    const stackRows = document.querySelectorAll('.stack-row');
    
    const observerOptions = {
        root: null,
        threshold: 0.5,
        rootMargin: "-10% 0px -10% 0px"
    };

    const rowObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const row = entry.target;
            const index = parseInt(row.style.getPropertyValue('--index'));
            
            // Trigger activation earlier, right when it's natively crossing 0-10% threshold.
            if (entry.isIntersecting && entry.intersectionRatio > 0) {
                row.classList.add('active');
                row.classList.remove('upcoming', 'past');
                
                stackRows.forEach((otherRow) => {
                    const oIdx = parseInt(otherRow.style.getPropertyValue('--index'));
                    if (oIdx < index) {
                        otherRow.classList.add('past');
                        otherRow.classList.remove('active', 'upcoming');
                    } else if (oIdx > index) {
                        otherRow.classList.add('upcoming');
                        otherRow.classList.remove('active', 'past');
                    }
                });
            }
        });
    }, {
        root: null,
        threshold: [0, 0.1, 0.2], // Catch the earliest entry frames
        rootMargin: "0px 0px 5% 0px" // Trigger slightly before or right exactly as it reaches bottom bounds
    });

    stackRows.forEach(row => rowObserver.observe(row));

    stackRows.forEach((row, i) => {
        if (i > 0) row.classList.add('upcoming');
        else row.classList.add('active');
    });

    // --- Typography Scroll Reveal Logic ---
    const revealParagraphs = document.querySelectorAll('.reveal-paragraph');
    const words = []; // Master list of words across all reveal paragraphs
    
    if (revealParagraphs.length > 0) {
        revealParagraphs.forEach(p => {
            const fullText = p.innerText;
            p.innerText = ''; // Clear original text
            
            // Split into words and append spans, ignoring empty strings
            fullText.split(' ').forEach(word => {
                if (word.trim() === '') return;
                const span = document.createElement('span');
                span.innerText = word + ' ';
                span.className = 'word';
                p.appendChild(span);
                words.push(span); // Add to master sequence
            });
        });

        const revealContainer = document.querySelector('.scroll-reveal-container');
        
        window.addEventListener('scroll', () => {
            if (!revealContainer) return;
            
            const rect = revealContainer.getBoundingClientRect();
            const viewHeight = window.innerHeight;
            
            // Animation start: section starts entering from bottom
            // Animation end: section starts leaving at top
            const startNode = rect.top - (viewHeight * 0.85);
            const scrollDistance = rect.height + (viewHeight * 0.4);
            
            let progress = -startNode / scrollDistance;
            progress = Math.min(Math.max(progress, 0), 1);
            
            // Determine how many words to show based on progress
            const revealCount = Math.floor(progress * words.length);
            
            words.forEach((span, i) => {
                if (i < revealCount) {
                    span.classList.add('active');
                } else {
                    span.classList.remove('active');
                }
            });
        });
    }

    // --- FAQ Accordion Logic ---
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const icon = item.querySelector('i');
        
        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            
            // Close all other items and reset their icons
            faqItems.forEach(otherItem => {
                otherItem.classList.remove('active');
                const otherIcon = otherItem.querySelector('i');
                if (otherIcon) {
                    otherIcon.classList.remove('bx-minus');
                    otherIcon.classList.add('bx-plus');
                }
            });
            
            // Toggle the clicked item
            if (!isActive) {
                item.classList.add('active');
                if (icon) {
                    icon.classList.remove('bx-plus');
                    icon.classList.add('bx-minus');
                }
            }
        });
    });

    // --- Work Experience Scroll Reveal ---
    gsap.from(".work-experience .experience-header", {
        scrollTrigger: {
            trigger: ".work-experience",
            start: "top 85%",
            toggleActions: "play none none none"
        },
        y: 50,
        opacity: 0,
        duration: 1,
        ease: "power3.out"
    });

    gsap.from(".work-experience .experience-item", {
        scrollTrigger: {
            trigger: ".work-experience",
            start: "top 75%",
            toggleActions: "play none none none"
        },
        y: 40,
        opacity: 0,
        duration: 1,
        stagger: 0.15,
        delay: 0.2,
        ease: "power3.out"
    });
});

// Fail-safe: Force hide loader after 5s if still present
setTimeout(() => {
    const loader = document.getElementById("intro-loader");
    if (loader) {
        loader.classList.add("fade-out");
        document.body.classList.add("intro-done");
        document.body.classList.remove("intro-active");
        setTimeout(() => {
            if (loader.parentNode) loader.parentNode.removeChild(loader);
        }, 1000);
    }
}, 5000);

// --- Page Transition Interaction & Eyes Animation ---
let eyesTrackEvent = null;

function trackEyes(e) {
    const pupils = document.querySelectorAll('.pupil');
    pupils.forEach(pupil => {
        const rect = pupil.getBoundingClientRect();
        // Eye center
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        
        // Radians -> Offset limits
        const maxOffset = 18; // Max px shift outwards
        const rad = Math.atan2(e.clientY - y, e.clientX - x);
        const shiftX = Math.cos(rad) * maxOffset;
        const shiftY = Math.sin(rad) * maxOffset;
        
        pupil.style.transform = `translate(calc(-50% + ${shiftX}px), calc(-50% + ${shiftY}px))`;
    });
}

function startPortfolioTransition(e) {
    e.preventDefault();
    document.body.classList.add('transitioning');
    
    const overlay = document.getElementById('page-departure-overlay');
    overlay.classList.add('active');
    
    // Attach intense tracking event to document during transition screen
    eyesTrackEvent = document.addEventListener('mousemove', trackEyes);
    
    // Wait for the animation to comfortably finish showing off the text and eyes 
    // Approximately 1.8 seconds, then swap document securely
    setTimeout(() => {
        window.location.href = "portfolio.html";
    }, 1800);
}
// --- Video Option Buttons: switch video source ---
document.querySelectorAll('.video-option').forEach(btn => {
  btn.addEventListener('click', () => {
    const placeholder = btn.closest('.video-placeholder');
    if (!placeholder) return;
    const video = placeholder.querySelector('video.bg-video');
    const source = video?.querySelector('source');
    const newSrc = btn.getAttribute('data-video');
    if (video && source && newSrc) {
      source.setAttribute('src', newSrc);
      video.load();
      video.play();
    }
  });
});
