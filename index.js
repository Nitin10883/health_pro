    // ── Sidebar ──
    function openSidebar() {
        document.getElementById('sidebar').classList.add('open');
        document.getElementById('overlay').classList.add('show');
        document.body.style.overflow = 'hidden';
    }
    function closeSidebar() {
        document.getElementById('sidebar').classList.remove('open');
        document.getElementById('overlay').classList.remove('show');
        document.body.style.overflow = '';
    }
    function scrollToSection(id) {
        if (id === 'top') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
    }

    // BUG FIX: If user is already logged in, swap Login/Signup buttons to "Dashboard"
    (function checkSession() {
        const stored = (() => { try { return JSON.parse(localStorage.getItem('hp_v4')); } catch(e) { return null; } })();
        const hasSession = sessionStorage.getItem('hp_auth') === '1';
        const isLoggedIn = hasSession && stored && stored.settings && stored.settings.onboarded;
        if (isLoggedIn) {
            const btns = document.getElementById('authBtns');
            if (btns) btns.innerHTML = `
                <button class="btn-primary" onclick="window.location.href='dashboard.html'">Go to Dashboard →</button>`;
        }
    })();

    // ── Active nav on scroll ──
    const sections = ['top','features','how-it-works','benefits','faq'];
    window.addEventListener('scroll', () => {
        const links = document.querySelectorAll('.header-nav a');
        const scrollY = window.scrollY + 100;
        links.forEach(l => l.classList.remove('active'));
        if (scrollY < 300) { links[0]?.classList.add('active'); return; }
        document.querySelectorAll('section[id], header[id]').forEach(sec => {
            if (sec.offsetTop <= scrollY) {
                links.forEach(l => { if (l.getAttribute('href') === '#' + sec.id) l.classList.add('active'); });
            }
        });
    });

    // ── Activity bars animation ──
    const barData = [
        { h: 55, cls: 'green',  lbl: 'Mon' },
        { h: 72, cls: 'blue',   lbl: 'Tue' },
        { h: 45, cls: 'orange', lbl: 'Wed' },
        { h: 88, cls: 'green',  lbl: 'Thu' },
        { h: 63, cls: 'blue',   lbl: 'Fri' },
        { h: 90, cls: 'green',  lbl: 'Sat' },
        { h: 38, cls: 'orange', lbl: 'Sun' },
    ];
    const barsEl = document.getElementById('activityBars');
    barData.forEach(({ h, cls, lbl }) => {
        const g = document.createElement('div');
        g.className = 'bar-group';
        g.innerHTML = `<div class="bar ${cls}" style="height:0"></div><div class="bar-lbl">${lbl}</div>`;
        barsEl.appendChild(g);
        setTimeout(() => { g.querySelector('.bar').style.height = h + '%'; }, 300);
    });

    // ── Counter animation ──
    const counters = document.querySelectorAll('.num[data-target]');
    const countObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (!e.isIntersecting) return;
            countObs.unobserve(e.target);
            const target = parseFloat(e.target.dataset.target);
            const isFloat = target % 1 !== 0;
            const duration = 1500;
            const start = performance.now();
            function tick(now) {
                const p = Math.min((now - start) / duration, 1);
                const ease = 1 - Math.pow(1 - p, 3);
                const val = target * ease;
                e.target.textContent = isFloat ? val.toFixed(1) : Math.floor(val).toLocaleString();
                if (p < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
        });
    }, { threshold: 0.5 });
    counters.forEach(c => countObs.observe(c));

    // ── FAQ ──
    const faqs = [
        { q: "Is HealthPro free to use?", a: "HealthPro offers a free tier with core tracking features. Premium plans unlock AI insights, advanced reports, and device integrations." },
        { q: "How accurate is the calorie tracking?", a: "Our food database contains over 2 million items verified by nutritionists. Calorie estimates are within ±5% for most foods." },
        { q: "Can I sync my fitness tracker or smartwatch?", a: "Yes! HealthPro integrates with Apple Watch, Fitbit, Garmin, Samsung Galaxy Watch, and more via our device sync feature." },
        { q: "Is my health data private and secure?", a: "Absolutely. All data is encrypted with AES-256 at rest and TLS in transit. We are HIPAA-compliant and never sell your data." },
        { q: "Can I cancel my subscription at any time?", a: "Yes, you can cancel anytime from your account settings. There are no cancellation fees and your data remains accessible." },
    ];
    const faqList = document.getElementById('faqList');
    faqs.forEach(({ q, a }) => {
        const item = document.createElement('div');
        item.className = 'faq-item';
        item.innerHTML = `
            <div class="faq-question">
                <span>${q}</span>
                <div class="faq-chevron">▾</div>
            </div>
            <div class="faq-answer">${a}</div>`;
        item.querySelector('.faq-question').addEventListener('click', () => {
            const isOpen = item.classList.contains('open');
            document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
            if (!isOpen) item.classList.add('open');
        });
        faqList.appendChild(item);
    });

    // ── Scroll-reveal ──
    const revealObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.style.opacity = '1';
                e.target.style.transform = 'translateY(0)';
                revealObs.unobserve(e.target);
            }
        });
    }, { threshold: 0.12 });
    document.querySelectorAll('.step-card, .feature-card, .benefit-card, .strip-stat').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(24px)';
        el.style.transition = 'opacity 0.5s ease, transform 0.5s ease, box-shadow 0.3s';
        revealObs.observe(el);
    });
