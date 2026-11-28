// SIP Calculator Logic
const monthlyInvestInput = document.getElementById('monthly-invest');
const monthlyInvestRange = document.getElementById('monthly-invest-range');
const returnRateInput = document.getElementById('return-rate');
const returnRateRange = document.getElementById('return-rate-range');
const timePeriodInput = document.getElementById('time-period');
const timePeriodRange = document.getElementById('time-period-range');

const investedAmountEl = document.getElementById('invested-amount');
const estReturnsEl = document.getElementById('est-returns');
const totalValueEl = document.getElementById('total-value');
const barInvested = document.querySelector('.chart-bar-invested');
const barReturns = document.querySelector('.chart-bar-returns');

function formatCurrency(amount) {
    return '₹' + Math.round(amount).toLocaleString('en-IN');
}

function calculateSIP() {
    // Check if calculator elements exist on this page
    if (!monthlyInvestInput || !returnRateInput || !timePeriodInput) return;
    if (!investedAmountEl || !estReturnsEl || !totalValueEl) return;

    const P = parseFloat(monthlyInvestInput.value); // Monthly Investment
    const r = parseFloat(returnRateInput.value);    // Annual Return Rate
    const n = parseFloat(timePeriodInput.value);    // Time in Years

    const i = r / 12 / 100; // Monthly Interest Rate
    const months = n * 12;  // Total Months

    // Formula: M = P × ({[1 + i]^n - 1} / i) × (1 + i)
    const M = P * ((Math.pow(1 + i, months) - 1) / i) * (1 + i);
    const investedAmount = P * months;
    const estReturns = M - investedAmount;

    // Update UI
    investedAmountEl.innerText = formatCurrency(investedAmount);
    estReturnsEl.innerText = formatCurrency(estReturns);
    totalValueEl.innerText = formatCurrency(M);

    // Update Chart
    if (barInvested && barReturns) {
        const total = M;
        const investedPct = (investedAmount / total) * 100;
        const returnsPct = 100 - investedPct; // remaining

        barInvested.style.width = `${investedPct}%`;
        barReturns.style.width = `${returnsPct}%`;
    }

    // Populate Table
    const tableBody = document.getElementById('sip-table-body');
    if (tableBody) {
        tableBody.innerHTML = ''; // Clear previous rows
        let currentInvested = 0;
        let currentValue = 0;

        for (let year = 1; year <= n; year++) {
            const monthsPassed = year * 12;
            const yearInvested = P * 12 * year;

            // Calculate value at end of year 'year'
            // FV = P * [ (1+i)^monthsPassed - 1 ] / i * (1+i)
            const yearValue = P * ((Math.pow(1 + i, monthsPassed) - 1) / i) * (1 + i);
            const yearReturns = yearValue - yearInvested;

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${year}</td>
                <td>${formatCurrency(yearInvested)}</td>
                <td>${formatCurrency(yearReturns)}</td>
                <td>${formatCurrency(yearValue)}</td>
            `;
            tableBody.appendChild(row);
        }
    }
}

// Sync Input and Range
function syncInputs(input, range, callback) {
    if (!input || !range) return; // Check if elements exist

    input.addEventListener('input', () => {
        range.value = input.value;
        if (callback) callback();
    });
    range.addEventListener('input', () => {
        input.value = range.value;
        if (callback) callback();
    });
}

// Only sync inputs if calculator elements exist on the page
if (monthlyInvestInput && monthlyInvestRange) {
    syncInputs(monthlyInvestInput, monthlyInvestRange, calculateSIP);
}
if (returnRateInput && returnRateRange) {
    syncInputs(returnRateInput, returnRateRange, calculateSIP);
}
if (timePeriodInput && timePeriodRange) {
    syncInputs(timePeriodInput, timePeriodRange, calculateSIP);
}

// Initial Calculation
calculateSIP();

// SWP Calculator Logic
const swpInitialInvestInput = document.getElementById('swp-initial-invest');
const swpInitialInvestRange = document.getElementById('swp-initial-invest-range');
const swpMonthlyWithdrawalInput = document.getElementById('swp-monthly-withdrawal');
const swpMonthlyWithdrawalRange = document.getElementById('swp-monthly-withdrawal-range');
const swpReturnRateInput = document.getElementById('swp-return-rate');
const swpReturnRateRange = document.getElementById('swp-return-rate-range');
const swpTimePeriodInput = document.getElementById('swp-time-period');
const swpTimePeriodRange = document.getElementById('swp-time-period-range');

const swpTotalWithdrawnEl = document.getElementById('swp-total-withdrawn');
const swpEstReturnsEl = document.getElementById('swp-est-returns');
const swpRemainingCorpusEl = document.getElementById('swp-remaining-corpus');
const swpFinalValueEl = document.getElementById('swp-final-value');

function calculateSWP() {
    const P = parseFloat(swpInitialInvestInput.value); // Initial Investment
    const W = parseFloat(swpMonthlyWithdrawalInput.value); // Monthly Withdrawal
    const r = parseFloat(swpReturnRateInput.value); // Annual Return Rate
    const n = parseFloat(swpTimePeriodInput.value); // Time in Years

    const i = r / 12 / 100; // Monthly Interest Rate
    const months = n * 12; // Total Months

    // Total Withdrawn
    const totalWithdrawn = W * months;

    // Calculate remaining corpus using compound interest formula
    // FV = P(1+i)^n - W[((1+i)^n - 1)/i]
    const futureValue = P * Math.pow(1 + i, months) - W * ((Math.pow(1 + i, months) - 1) / i);
    const remainingCorpus = Math.max(0, futureValue);
    const totalReturns = remainingCorpus + totalWithdrawn - P;

    // Update UI
    swpTotalWithdrawnEl.innerText = formatCurrency(totalWithdrawn);
    swpEstReturnsEl.innerText = formatCurrency(Math.max(0, totalReturns));
    swpRemainingCorpusEl.innerText = formatCurrency(remainingCorpus);
    swpFinalValueEl.innerText = formatCurrency(remainingCorpus);

    // Update Chart
    const total = totalWithdrawn + remainingCorpus;
    if (total > 0) {
        const withdrawnPct = (totalWithdrawn / total) * 100;
        const remainingPct = 100 - withdrawnPct;
        const swpBarInvested = document.querySelector('#swp .chart-bar-invested');
        const swpBarReturns = document.querySelector('#swp .chart-bar-returns');
        if (swpBarInvested && swpBarReturns) {
            swpBarInvested.style.width = `${withdrawnPct}%`;
            swpBarReturns.style.width = `${remainingPct}%`;
        }
    }

    // Populate Table
    const tableBody = document.getElementById('swp-table-body');
    if (tableBody) {
        tableBody.innerHTML = '';
        let currentBalance = P;
        let cumulativeWithdrawn = 0;

        for (let year = 1; year <= n; year++) {
            let yearlyWithdrawal = 0;
            let yearlyInterest = 0;

            // Monthly calculation for accurate annual snapshot
            for (let m = 0; m < 12; m++) {
                // Interest for this month
                let monthlyInterest = currentBalance * i;
                yearlyInterest += monthlyInterest;

                // Withdrawal
                currentBalance += monthlyInterest;
                currentBalance -= W;
                yearlyWithdrawal += W;

                if (currentBalance < 0) currentBalance = 0;
            }

            cumulativeWithdrawn += yearlyWithdrawal;

            // Total Returns = (Current Balance + Total Withdrawn) - Initial Investment
            let totalReturnsSoFar = (currentBalance + cumulativeWithdrawn) - P;

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${year}</td>
                <td>${formatCurrency(cumulativeWithdrawn)}</td>
                <td>${formatCurrency(Math.max(0, totalReturnsSoFar))}</td>
                <td>${formatCurrency(currentBalance)}</td>
            `;
            tableBody.appendChild(row);

            if (currentBalance <= 0) break;
        }
    }
}

// Sync SWP Inputs
if (swpInitialInvestInput) {
    syncInputs(swpInitialInvestInput, swpInitialInvestRange, calculateSWP);
    syncInputs(swpMonthlyWithdrawalInput, swpMonthlyWithdrawalRange, calculateSWP);
    syncInputs(swpReturnRateInput, swpReturnRateRange, calculateSWP);
    syncInputs(swpTimePeriodInput, swpTimePeriodRange, calculateSWP);
    // Initial SWP Calculation
    calculateSWP();
}

// Lumpsum Calculator Logic
const lumpsumInvestInput = document.getElementById('lumpsum-invest');
const lumpsumInvestRange = document.getElementById('lumpsum-invest-range');
const lumpsumReturnRateInput = document.getElementById('lumpsum-return-rate');
const lumpsumReturnRateRange = document.getElementById('lumpsum-return-rate-range');
const lumpsumTimePeriodInput = document.getElementById('lumpsum-time-period');
const lumpsumTimePeriodRange = document.getElementById('lumpsum-time-period-range');

const lumpsumInvestedAmountEl = document.getElementById('lumpsum-invested-amount');
const lumpsumEstReturnsEl = document.getElementById('lumpsum-est-returns');
const lumpsumMaturityValueEl = document.getElementById('lumpsum-maturity-value');

function calculateLumpsum() {
    const P = parseFloat(lumpsumInvestInput.value); // Investment Amount
    const r = parseFloat(lumpsumReturnRateInput.value); // Annual Return Rate
    const n = parseFloat(lumpsumTimePeriodInput.value); // Time in Years

    // Formula: A = P(1 + r/100)^n
    const A = P * Math.pow(1 + r / 100, n);
    const investedAmount = P;
    const estReturns = A - P;

    // Update UI
    lumpsumInvestedAmountEl.innerText = formatCurrency(investedAmount);
    lumpsumEstReturnsEl.innerText = formatCurrency(estReturns);
    lumpsumMaturityValueEl.innerText = formatCurrency(A);

    // Update Chart
    const total = A;
    const investedPct = (investedAmount / total) * 100;
    const returnsPct = 100 - investedPct;
    const lumpsumBarInvested = document.querySelector('#lumpsum .chart-bar-invested');
    const lumpsumBarReturns = document.querySelector('#lumpsum .chart-bar-returns');
    if (lumpsumBarInvested && lumpsumBarReturns) {
        lumpsumBarInvested.style.width = `${investedPct}%`;
        lumpsumBarReturns.style.width = `${returnsPct}%`;
    }

    // Populate Table
    const tableBody = document.getElementById('lumpsum-table-body');
    if (tableBody) {
        tableBody.innerHTML = '';

        for (let year = 1; year <= n; year++) {
            // A = P(1 + r/100)^t
            const yearMaturity = P * Math.pow(1 + r / 100, year);
            const yearInterest = yearMaturity - P;

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${year}</td>
                <td>${formatCurrency(P)}</td>
                <td>${formatCurrency(yearInterest)}</td>
                <td>${formatCurrency(yearMaturity)}</td>
            `;
            tableBody.appendChild(row);
        }
    }
}

// Sync Lumpsum Inputs
if (lumpsumInvestInput) {
    syncInputs(lumpsumInvestInput, lumpsumInvestRange, calculateLumpsum);
    syncInputs(lumpsumReturnRateInput, lumpsumReturnRateRange, calculateLumpsum);
    syncInputs(lumpsumTimePeriodInput, lumpsumTimePeriodRange, calculateLumpsum);
    // Initial Lumpsum Calculation
    calculateLumpsum();
}

// Mobile Menu Toggle
const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
const navLinks = document.getElementById('nav-links');

if (mobileMenuToggle && navLinks) {
    mobileMenuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        // Change icon between menu and close
        const icon = mobileMenuToggle.querySelector('.material-icons-round');
        if (navLinks.classList.contains('active')) {
            icon.textContent = 'close';
        } else {
            icon.textContent = 'menu';
        }
    });

    // Close menu when clicking on a nav item (but not dropdown toggles)
    const navItems = navLinks.querySelectorAll('.nav-item:not(.dropdown-toggle)');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            // Don't close if it's a dropdown toggle
            if (!item.closest('.nav-dropdown')) {
                navLinks.classList.remove('active');
                const icon = mobileMenuToggle.querySelector('.material-icons-round');
                icon.textContent = 'menu';
            }
        });
    });

    // Close menu when clicking on dropdown items
    const dropdownItems = navLinks.querySelectorAll('.dropdown-item');
    dropdownItems.forEach(item => {
        item.addEventListener('click', () => {
            navLinks.classList.remove('active');
            const icon = mobileMenuToggle.querySelector('.material-icons-round');
            icon.textContent = 'menu';
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!navLinks.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
            navLinks.classList.remove('active');
            const icon = mobileMenuToggle.querySelector('.material-icons-round');
            icon.textContent = 'menu';
        }
    });
}

// FAQ Accordion Functionality
const faqItems = document.querySelectorAll('.faq-item');

faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');

    question.addEventListener('click', () => {
        const isActive = item.classList.contains('active');

        // Close all FAQ items
        faqItems.forEach(faqItem => {
            faqItem.classList.remove('active');
        });

        // Open clicked item if it wasn't active
        if (!isActive) {
            item.classList.add('active');
        }
    });
});

// Navigation Dropdown Functionality
const navDropdowns = document.querySelectorAll('.nav-dropdown');

navDropdowns.forEach(dropdown => {
    const toggle = dropdown.querySelector('.dropdown-toggle');

    if (toggle) {
        toggle.addEventListener('click', (e) => {
            // On mobile, toggle the dropdown
            if (window.innerWidth <= 768) {
                e.preventDefault();
                const isActive = dropdown.classList.contains('active');

                // Close all other dropdowns
                navDropdowns.forEach(dd => {
                    if (dd !== dropdown) {
                        dd.classList.remove('active');
                    }
                });

                // Toggle current dropdown
                dropdown.classList.toggle('active');
            }
        });
    }
});

// Close dropdowns when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-dropdown')) {
        navDropdowns.forEach(dropdown => {
            dropdown.classList.remove('active');
        });
    }
});

// GSAP Animations
document.addEventListener("DOMContentLoaded", () => {
    // Check if GSAP is loaded
    if (typeof gsap !== "undefined") {
        initAnimations();
    } else {
        console.warn("GSAP not loaded");
    }
});

function initAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Original Hero Animations
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    // Hero Text Animations
    tl.from(".top-tagline", {
        y: 30,
        opacity: 0,
        duration: 1,
        delay: 0.2
    })
        .from(".hero-main-title", {
            y: 30,
            opacity: 0,
            duration: 1
        }, "-=0.8")
        .from(".hero-description", {
            y: 20,
            opacity: 0,
            duration: 0.8
        }, "-=0.6")
        .from(".hero-cta-group", {
            y: 20,
            opacity: 0,
            duration: 0.8
        }, "-=0.6");

    // Hero Image Entrance Animation
    gsap.from(".hero-visual-content", {
        x: 50,
        opacity: 0,
        duration: 1.5,
        ease: "power3.out",
        delay: 0.5
    });

    // Scroll Effect: Pin the hero section
    // This makes the hero section stay in place while the next section (z-index: 10) slides over it
    ScrollTrigger.create({
        trigger: ".hero-brokerage",
        start: "top top",
        end: "bottom top",
        pin: true,
        pinSpacing: false,
        scrub: true
    });
}

// Custom Scroll Animations (Intersection Observer)
const observerOptions = {
    threshold: 0.2
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate-visible');
            observer.unobserve(entry.target); // Only animate once
        }
    });
}, observerOptions);

document.addEventListener("DOMContentLoaded", () => {
    const animationClasses = [
        '.animate-from-left',
        '.animate-from-right',
        '.animate-fade-up',
        '.animate-fade-down',
        '.animate-zoom-in',
        '.animate-fade-in',
        '.animate-slide-rotate-left',
        '.animate-slide-rotate-right',
        '.animate-slide-up'
    ];

    document.querySelectorAll(animationClasses.join(', ')).forEach(el => {
        observer.observe(el);
    });
});

// Scroll Progress Bar Logic
window.addEventListener('scroll', () => {
    const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (scrollTop / scrollHeight) * 100;
    document.getElementById('scroll-progress-bar').style.width = scrolled + '%';
});


// Testimonial Slider Logic
const testimonialTrack = document.getElementById('testimonial-track');
const testimonialCards = document.querySelectorAll('.testimonial-card');
const prevBtn = document.getElementById('prev-testimonial');
const nextBtn = document.getElementById('next-testimonial');
const dotsContainer = document.getElementById('slider-dots');

if (testimonialTrack && testimonialCards.length > 0) {
    let currentIndex = 0;
    const totalSlides = testimonialCards.length;
    let autoPlayInterval;

    // Create Dots
    testimonialCards.forEach((_, index) => {
        const dot = document.createElement('div');
        dot.classList.add('dot');
        if (index === 0) dot.classList.add('active');
        dot.addEventListener('click', () => {
            goToSlide(index);
            resetAutoPlay();
        });
        dotsContainer.appendChild(dot);
    });

    const dots = document.querySelectorAll('.dot');

    function updateDots() {
        dots.forEach((dot, index) => {
            if (index === currentIndex) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    function goToSlide(index) {
        if (index < 0) {
            currentIndex = totalSlides - 1;
        } else if (index >= totalSlides) {
            currentIndex = 0;
        } else {
            currentIndex = index;
        }

        const translateX = -(currentIndex * 100);
        testimonialTrack.style.transform = `translateX(${translateX}%)`;
        updateDots();
    }

    function nextSlide() {
        goToSlide(currentIndex + 1);
    }

    function prevSlide() {
        goToSlide(currentIndex - 1);
    }

    // Event Listeners
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            nextSlide();
            resetAutoPlay();
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            prevSlide();
            resetAutoPlay();
        });
    }

    // Auto Play
    function startAutoPlay() {
        autoPlayInterval = setInterval(nextSlide, 5000); // Change slide every 5 seconds
    }

    function stopAutoPlay() {
        clearInterval(autoPlayInterval);
    }

    function resetAutoPlay() {
        stopAutoPlay();
        startAutoPlay();
    }

    // Start
    startAutoPlay();

    // Pause on hover
    const sliderContainer = document.querySelector('.testimonial-slider-container');
    if (sliderContainer) {
        sliderContainer.addEventListener('mouseenter', stopAutoPlay);
        sliderContainer.addEventListener('mouseleave', startAutoPlay);
    }
}

// Chatbot Logic
const chatToggleBtn = document.getElementById('chat-toggle');
const chatWindow = document.getElementById('chat-window');
const closeChatBtn = document.getElementById('close-chat');
const chatBody = document.getElementById('chat-body');
const chatOptions = document.getElementById('chat-options');

if (chatToggleBtn && chatWindow) {
    // Toggle Chat
    // Toggle Chat
    function toggleChat() {
        chatWindow.classList.toggle('active');
        const isClosed = !chatWindow.classList.contains('active');

        // Reset notification dot when opened
        if (!isClosed) {
            const dot = chatToggleBtn.querySelector('.chat-notification-dot');
            if (dot) dot.style.display = 'none';

            // Focus input if opening
            setTimeout(() => {
                const input = document.getElementById('chat-user-input');
                if (input) input.focus();
            }, 300);
        }
    }

    chatToggleBtn.addEventListener('click', toggleChat);
    closeChatBtn.addEventListener('click', toggleChat);

    // Option Buttons Logic
    if (chatOptions) {
        chatOptions.addEventListener('click', (e) => {
            if (e.target.classList.contains('option-btn')) {
                const action = e.target.getAttribute('data-action');

                // Process Action
                handleChatAction(action);
            }
        });
    }

    // -----------------------------------------------------
    // DYNAMIC INPUT INJECTION
    // -----------------------------------------------------
    const chatWindowDiv = document.getElementById('chat-window');
    const inputAreaHTML = `
        <div class="chat-input-area">
            <input type="text" id="chat-user-input" placeholder="Type your message..." autocomplete="off">
            <button id="chat-send-btn">
                <i class="material-icons-round">send</i>
            </button>
        </div>
    `;
    // Append input area at the bottom
    chatWindowDiv.insertAdjacentHTML('beforeend', inputAreaHTML);

    const chatInput = document.getElementById('chat-user-input');
    const sendBtn = document.getElementById('chat-send-btn');

    function handleSendMessage() {
        const text = chatInput.value.trim();
        if (text) {
            addMessage(text, 'user-message');
            chatInput.value = '';

            // Auto-reply logic
            setTimeout(() => {
                handleUserQuery(text);
            }, 800);
        }
    }

    if (sendBtn && chatInput) {
        sendBtn.addEventListener('click', handleSendMessage);
        chatInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') handleSendMessage();
        });
    }

    function addMessage(text, className) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${className}`;
        msgDiv.innerHTML = text;
        chatBody.appendChild(msgDiv);
        chatBody.scrollTop = chatBody.scrollHeight;
    }

    function handleChatAction(action) {
        let response = '';

        if (action === 'sip') {
            response = "SIP (Systematic Investment Plan) is a great way to build wealth. You can start with as little as ₹500/month. <br><br>Check our <a href='sip-calculator.html' style='color:#10b981;text-decoration:underline;'>SIP Calculator</a> to plan your goals.";
        } else if (action === 'market') {
            response = "The market is currently volatile. For live updates and specific stock advice, it's best to check our Live Market Status widget or talk to an expert.";
        } else if (action === 'services') {
            response = "We offer:<br>1. Equity Trading<br>2. Mutual Funds (SIP/Lumpsum)<br>3. Insurance (Health/Term)<br>4. PMS Services";
        } else if (action === 'expert') {
            window.open("https://wa.me/919898280947?text=Hi,%20I%20would%20like%20to%20talk%20to%20an%20investment%20expert.", "_blank");
            return;
        }

        addMessage(response, 'bot-message');
    }

    function handleUserQuery(query) {
        const lowerQ = query.toLowerCase();
        let response = "I've received your query. Our team of experts is best equipped to answer specific financial questions.<br><br>";

        if (lowerQ.includes('sip') || lowerQ.includes('invest')) {
            response = "For investment plans like SIPs, please visit our <a href='sip-calculator.html' style='color:#10b981'>SIP Calculator</a> page or browse our Mutual Fund section.";
        } else if (lowerQ.includes('contact') || lowerQ.includes('call') || lowerQ.includes('number')) {
            response = "You can reach us at <b>+91 9979121669</b> or visit our <a href='contact-us.html' style='color:#10b981'>Contact Page</a>.";
        } else if (lowerQ.includes('hello') || lowerQ.includes('hi')) {
            response = "Hello there! How can I assist you with your investment journey today?";
        }

        response += "<a href='https://wa.me/919898280947' target='_blank' style='display:inline-block; margin-top:5px; color:#10b981; font-weight:600;'>Click here to Chat on WhatsApp &rarr;</a>";

        addMessage(response, 'bot-message');
    }
}

/* ==========================================
   MARKET STATUS & HOLIDAYS LOGIC
   ========================================== */
document.addEventListener('DOMContentLoaded', function () {
    const statusCard = document.querySelector('.market-status-card');
    if (!statusCard) return; // Only run on contact page

    const statusDisplay = document.getElementById('market-status-display');
    const statusText = document.getElementById('market-status-text');
    const statusSubtext = document.getElementById('market-status-subtext');
    const holidayListEl = document.getElementById('holiday-list');
    const widgetContainer = document.querySelector('.market-status-card');

    // 2025 NSE/BSE Holidays List (Partial/Example)
    const holidays2025 = [
        { date: '2025-01-26', name: 'Republic Day' },
        { date: '2025-03-14', name: 'Holi' },
        { date: '2025-04-10', name: 'Id-Ul-Fitr' },
        { date: '2025-04-14', name: 'Dr. Ambedkar Jayanti' },
        { date: '2025-05-01', name: 'Maharashtra Day' },
        { date: '2025-08-15', name: 'Independence Day' },
        { date: '2025-10-02', name: 'Gandhi Jayanti' },
        { date: '2025-10-21', name: 'Diwali (Laxmi Pujan)' },
        { date: '2025-12-25', name: 'Christmas' }
    ];

    function updateMarketStatus() {
        const now = new Date();
        const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
        const istOffset = 5.5 * 60 * 60 * 1000;
        const indTime = new Date(utc + istOffset);

        const day = indTime.getDay(); // 0 is Sunday, 6 is Saturday
        const hour = indTime.getHours();
        const minute = indTime.getMinutes();
        const timeInMinutes = hour * 60 + minute;

        // Market Hours: 09:15 (555 mins) to 15:30 (930 mins)
        const marketOpen = 555;
        const marketClose = 930;

        const dateString = indTime.toISOString().split('T')[0];
        const isHoliday = holidays2025.find(h => h.date === dateString);

        let isOpen = false;
        let message = "";
        let subMsg = "";

        if (day === 0 || day === 6) {
            isOpen = false;
            message = "MARKET CLOSED";
            subMsg = "Weekend (Closed)";
        } else if (isHoliday) {
            isOpen = false;
            message = "MARKET CLOSED";
            subMsg = `Holiday: ${isHoliday.name}`;
        } else if (timeInMinutes >= marketOpen && timeInMinutes < marketClose) {
            isOpen = true;
            message = "MARKET OPEN";
            const minsLeft = marketClose - timeInMinutes;
            const hrs = Math.floor(minsLeft / 60);
            const mins = minsLeft % 60;
            subMsg = `Closes in ${hrs}h ${mins}m`;
        } else {
            isOpen = false;
            message = "MARKET CLOSED";
            if (timeInMinutes < marketOpen) {
                subMsg = "Opens at 09:15 AM";
            } else {
                subMsg = "Closed at 03:30 PM";
            }
        }

        // Update UI
        if (statusText) statusText.textContent = message;
        if (statusSubtext) statusSubtext.textContent = subMsg;

        if (isOpen) {
            widgetContainer.classList.add('market-open');
            widgetContainer.classList.remove('market-closed');
        } else {
            widgetContainer.classList.add('market-closed');
            widgetContainer.classList.remove('market-open');
        }
    }

    // Initialize
    updateMarketStatus();

    // Update every minute
    setInterval(updateMarketStatus, 60000);
});

// ==========================================
// CONTACT FORM EMAIL INTEGRATION (PHP Backend)
// ==========================================

const contactForm = document.getElementById('contact-form');

if (contactForm) {
    contactForm.addEventListener('submit', function (event) {
        event.preventDefault();

        const btn = contactForm.querySelector('.btn-submit');
        const originalBtnText = btn.textContent;
        btn.textContent = 'Sending...';
        btn.disabled = true;

        const formData = new FormData(this);

        fetch('send-email.php', {
            method: 'POST',
            body: formData
        })
            .then(response => response.json())
            .then(data => {
                if (data.status === 'success') {
                    btn.textContent = 'Message Sent Successfully!';
                    btn.style.backgroundColor = '#10b981'; // Green color

                    // Clear form
                    contactForm.reset();

                    // Reset category logic
                    if (document.getElementById('subcategory')) {
                        document.getElementById('subcategory').disabled = true;
                        document.getElementById('subcategory').innerHTML = '<option value="" disabled selected>Select Subcategory</option>';
                    }

                    setTimeout(() => {
                        btn.textContent = originalBtnText;
                        btn.disabled = false;
                        btn.style.backgroundColor = ''; // Reset color
                    }, 3000);
                } else {
                    throw new Error(data.message || 'Unknown error');
                }
            })
            .catch(error => {
                btn.textContent = 'Failed to Send';
                btn.style.backgroundColor = '#ef4444'; // Red color
                btn.disabled = false;
                alert('Failed to send message: ' + error.message);
                console.error('Email Error:', error);

                setTimeout(() => {
                    btn.textContent = originalBtnText;
                    btn.style.backgroundColor = ''; // Reset color
                }, 3000);
            });
    });
}

/* ==========================================
   LIVE IPO FETCH LOGIC
   ========================================== */
document.addEventListener('DOMContentLoaded', function () {
    const ipoContainer = document.getElementById('ipo-content-container');
    if (!ipoContainer) return; // Only run on IPO page

    const tabs = document.querySelectorAll('.ipo-tab');
    let currentTab = 'current';

    // ---------------------------------------------------------
    // API CONFIGURATION
    // ---------------------------------------------------------
    // NOTE: This uses a mock data structure for demonstration because real free APIs 
    // often have strict CORS or require keys. 
    // You can replace `fetchIPOData` with a real API call.
    // ---------------------------------------------------------

    async function fetchIPOData(type) {
        ipoContainer.innerHTML = `
            <div class="loading-state">
                <div class="spinner"></div>
                <p>Fetching ${type} IPOs...</p>
            </div>
        `;

        try {
            // SIMULATED API CALL (Replace with real fetch)
            // const response = await fetch(`https://api.yourpicker.com/ipo?status=${type}`);
            // const data = await response.json();

            // Simulating network delay
            await new Promise(resolve => setTimeout(resolve, 800));

            // Mock Data Generator based on type
            const mockData = getMockIPOData(type);

            renderIPOCards(mockData, type);

        } catch (error) {
            console.error('Error fetching IPO data:', error);
            ipoContainer.innerHTML = `
                <div class="error-message">
                    <h3>Failed to load data</h3>
                    <p>Please check your internet connection or try again later.</p>
                    <button onclick="location.reload()" style="margin-top:10px; padding: 5px 10px; cursor:pointer;">Retry</button>
                </div>
            `;
        }
    }


    function renderIPOCards(data, type) {
        if (data.length === 0) {
            ipoContainer.innerHTML = `
                <div style="text-align:center; padding: 40px; color:#64748b;">
                    <h3>No IPOs found in this category.</h3>
                </div>
            `;
            return;
        }

        let html = '<div class="ipo-grid">';

        data.forEach(ipo => {
            const statusClass = type === 'upcoming' ? 'upcoming' : (type === 'closed' ? 'closed' : '');
            const badgeText = type === 'upcoming' ? 'UPCOMING' : (type === 'closed' ? 'CLOSED' : 'OPEN NOW');

            html += `
                <div class="ipo-card ${statusClass}">
                    <div class="ipo-header">
                        <h3 class="ipo-title">${ipo.companyName}</h3>
                        <span class="ipo-badge">${badgeText}</span>
                    </div>
                    <div class="ipo-details">
                        <div class="ipo-detail-row">
                            <span class="detail-label">Price Band</span>
                            <span class="detail-value">₹${ipo.priceBand}</span>
                        </div>
                        <div class="ipo-detail-row">
                            <span class="detail-label">Lot Size</span>
                            <span class="detail-value">${ipo.lotSize} Shares</span>
                        </div>
                        <div class="ipo-detail-row">
                            <span class="detail-label">Issue Size</span>
                            <span class="detail-value">${ipo.issueSize} Cr</span>
                        </div>
                        <div class="ipo-detail-row">
                            <span class="detail-label">Open/Close</span>
                            <span class="detail-value">${ipo.dates}</span>
                        </div>
                         <div class="ipo-detail-row">
                            <span class="detail-label">Exp. GMP</span>
                            <span class="detail-value" style="color:${ipo.gmp > 0 ? '#10b981' : '#64748b'}">
                                ${ipo.gmp ? '₹' + ipo.gmp : 'N/A'}
                            </span>
                        </div>
                    </div>
                </div>
            `;
        });

        html += '</div>';
        ipoContainer.innerHTML = html;
    }

    // Mock Data Provider
    function getMockIPOData(type) {
        if (type === 'current') {
            return [
                { companyName: 'TechNova Solutions Ltd', priceBand: '450 - 480', lotSize: '30', issueSize: '1200', dates: '10 Jan - 12 Jan', gmp: 45 },
                { companyName: 'GreenEnergy Power', priceBand: '102 - 108', lotSize: '120', issueSize: '500', dates: '11 Jan - 13 Jan', gmp: 12 },
                { companyName: 'Urban Buildcon', priceBand: '210 - 225', lotSize: '65', issueSize: '850', dates: '09 Jan - 11 Jan', gmp: 0 }
            ];
        } else if (type === 'upcoming') {
            return [
                { companyName: 'FutureFin Heavy Ind', priceBand: 'TBA', lotSize: 'TBA', issueSize: '2500', dates: '25 Jan - 28 Jan', gmp: null },
                { companyName: 'Skyline Airways', priceBand: '300 - 320', lotSize: '45', issueSize: '1800', dates: '02 Feb - 05 Feb', gmp: 80 }
            ];
        } else {
            return [
                { companyName: 'Classic Retail Brands', priceBand: '500 - 520', lotSize: '28', issueSize: '900', dates: 'Closed: 05 Jan', gmp: 150 },
                { companyName: 'AutoCorp India', priceBand: '850 - 900', lotSize: '15', issueSize: '3000', dates: 'Closed: 01 Jan', gmp: 200 }
            ];
        }
    }

    // Tab Event Listeners
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentTab = tab.getAttribute('data-tab');
            fetchIPOData(currentTab);
        });
    });

    // Initial Load
    fetchIPOData('current');
});

// ==========================================
// CELEBRATION EFFECT (First Time User)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    // Check if on index page (simple check if we are on root or index.html)
    // Actually the user said "on index page only".
    // We can check window.location.pathname

    const path = window.location.pathname;
    const isIndex = path === '/' || path.endsWith('index.html');

    if (isIndex) {
        const hasVisited = localStorage.getItem('hasVisitedDeepPockets');

        if (!hasVisited) {
            triggerCelebration();
            localStorage.setItem('hasVisitedDeepPockets', 'true');
        }
    }
});

function triggerCelebration() {
    if (typeof confetti !== 'function') return;

    // 1. Center Burst (Original)
    var count = 200;
    var defaults = {
        origin: { y: 0.7 }
    };

    function fire(particleRatio, opts) {
        confetti(Object.assign({}, defaults, opts, {
            particleCount: Math.floor(count * particleRatio)
        }));
    }

    fire(0.25, { spread: 26, startVelocity: 55 });
    fire(0.2, { spread: 60 });
    fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
    fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
    fire(0.1, { spread: 120, startVelocity: 45 });

    // 2. Side Crackers (Cannons)
    const end = Date.now() + 1000; // Run for 1 second

    // Colors for the crackers
    const colors = ['#bb0000', '#ffffff'];

    (function frame() {
        const left = 0;
        const right = 1;

        confetti({
            particleCount: 2,
            angle: 60,
            spread: 55,
            origin: { x: 0, y: 0.6 },
            colors: colors
        });
        confetti({
            particleCount: 2,
            angle: 120,
            spread: 55,
            origin: { x: 1, y: 0.6 },
            colors: colors
        });

        if (Date.now() < end) {
            requestAnimationFrame(frame);
        }
    }());

    // Big bursts from sides
    setTimeout(() => {
        confetti({
            particleCount: 100,
            angle: 60,
            spread: 80,
            origin: { x: 0, y: 0.6 }
        });
        confetti({
            particleCount: 100,
            angle: 120,
            spread: 80,
            origin: { x: 1, y: 0.6 }
        });
    }, 200);
}
