/* ===============================
   MBS APPLICATION LOGIC
   =============================== */

let cart = JSON.parse(localStorage.getItem('mbs_cart')) || [];
const WA_NUMBER = "923707107422";

function saveCart() {
    localStorage.setItem('mbs_cart', JSON.stringify(cart));
}

// --- THEME & NAV ---
function toggleTheme() {
    const body = document.body;
    const icons = document.querySelectorAll('.theme-icon');
    const isDark = body.classList.toggle('dark-theme');
    
    icons.forEach(icon => {
        icon.className = isDark ? 'fa fa-sun theme-icon' : 'fa fa-moon theme-icon';
    });
}

function toggleMobileMenu() { 
    document.getElementById('mobile-menu').classList.toggle('active'); 
}

function setActiveNav(targetId) {
    document.querySelectorAll('.nav-link, .dropdown-item, .mobile-link').forEach(link => {
        link.classList.remove('active-link');
    });
    
    document.querySelectorAll(`.nav-links [onclick*="'${targetId}'"], .mobile-menu [onclick*="'${targetId}'"]`).forEach(link => {
        link.classList.add('active-link');
        const parentDropdown = link.closest('.dropdown');
        if (parentDropdown) {
            const parentNavLink = parentDropdown.querySelector('.nav-link');
            if (parentNavLink) parentNavLink.classList.add('active-link');
        }
    });
}

function showPage(id) {
    // Hide all pages
    document.querySelectorAll('.page-node').forEach(p => p.classList.remove('page-active'));
    // Show requested page
    const pageNode = document.getElementById(id + '-page');
    if (pageNode) {
        pageNode.classList.add('page-active');
    } else {
        document.getElementById('home-page').classList.add('page-active');
        id = 'home';
    }
    
    setActiveNav(id);
    localStorage.setItem('mbs_current_page', id);
    localStorage.removeItem('mbs_current_sect');
    
    // Close mobile menu if open
    document.getElementById('mobile-menu').classList.remove('active');
    
    // Scroll to top and trigger animations
    window.scrollTo({top: 0, behavior: 'smooth'});
    setTimeout(handleReveal, 100);
}

// --- CART LOGIC ---
function toggleCart() { 
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');
    
    if (sidebar.classList.contains('open')) {
        sidebar.classList.remove('open');
        overlay.classList.remove('active');
    } else {
        sidebar.classList.add('open');
        overlay.classList.add('active');
    }
}

function updateCartUI() {
    const container = document.getElementById('cart-items');
    document.getElementById('cart-count').innerText = cart.length;
    let total = 0;
    
    if(cart.length === 0) {
        container.innerHTML = '<p style="text-align:center; opacity:0.5; margin-top: 2rem;">Your selection is empty.</p>';
    } else {
        container.innerHTML = cart.map((item, index) => {
            total += item.price;
            return `
            <div class="cart-item">
                <img src="${item.img}" alt="${item.name}">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>Rs. ${item.price.toLocaleString()}</p>
                </div>
                <div class="cart-item-remove" onclick="removeItem(${index})">&times;</div>
            </div>`;
        }).join('');
    }
    
    document.getElementById('cart-total').innerText = `Rs. ${total.toLocaleString()}`;
}

function addToCart(name, price, img, btn) {
    cart.push({ name, price: parseInt(price.replace(/,/g, '')), img });
    saveCart();
    updateCartUI();
    
    const originalText = btn.innerText;
    btn.innerText = "ADDED!";
    btn.style.backgroundColor = "var(--gold-primary)";
    btn.style.color = "white";
    
    setTimeout(() => {
        btn.innerText = originalText;
        btn.style.backgroundColor = "";
        btn.style.color = "";
    }, 1000);

    // Open sidebar on larger screens automatically
    if(window.innerWidth > 1024) {
        document.getElementById('cart-sidebar').classList.add('open');
        document.getElementById('cart-overlay').classList.add('active');
    }
}

function removeItem(index) { 
    cart.splice(index, 1); 
    saveCart();
    updateCartUI(); 
}

// --- CHECKOUT LOGIC ---
function togglePaymentMessage() {
    const pay = document.querySelector('input[name="payment"]:checked').value;
    const msgBox = document.getElementById('online-payment-msg');
    if(msgBox) {
        msgBox.style.display = pay === 'Online' ? 'block' : 'none';
    }
}

function openCheckout() { 
    if(cart.length > 0) {
        const modal = document.getElementById('checkout-modal');
        modal.classList.add('active');
        toggleCart(); // Close the sidebar
        togglePaymentMessage(); // ensure correct state initially
    } else {
        alert("Your cart is empty. Please add items to proceed.");
    }
}

function closeCheckout() { 
    document.getElementById('checkout-modal').classList.remove('active'); 
}

function handleFinalSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('cust-name').value;
    const city = document.getElementById('cust-city').value;
    const address = document.getElementById('cust-address').value;
    const pay = document.querySelector('input[name="payment"]:checked').value;
    
    let msg = `*MBS ORDER*\n------------------\n*Customer:* ${name}\n*City:* ${city}\n*Address:* ${address}\n*Payment:* ${pay}\n------------------\n*Items:*\n`;
    let total = 0;
    cart.forEach((item, i) => { 
        msg += `${i+1}. ${item.name} (Rs. ${item.price.toLocaleString()})\n`; 
        total += item.price; 
    });
    msg += `------------------\n*TOTAL: Rs. ${total.toLocaleString()}*`;
    
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
    closeCheckout();
    
    // Clear cart
    cart = [];
    saveCart();
    updateCartUI();
}

function goToShop(sect) {
    showPage('shop');
    setActiveNav(sect); // Override the 'shop' active nav with the specific section
    localStorage.setItem('mbs_current_sect', sect);
    
    setTimeout(() => {
        const el = document.getElementById(sect + '-sect');
        if(el) {
            // Offset for the fixed header
            const headerOffset = 100;
            const elementPosition = el.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
            
            window.scrollTo({
                top: offsetPosition,
                behavior: "smooth"
            });
        }
    }, 300); // Wait for page transition
}

// --- GENERATE PRODUCTS LOGIC ---
function generateProducts() {
    // Premium images from Unsplash for visual improvement
    const images = {
        attar: "https://images.unsplash.com/photo-1594913783584-6bac20a233b8?auto=format&fit=crop&q=80&w=800",
        imama: "https://images.unsplash.com/photo-1585068228399-5287f3e8f668?auto=format&fit=crop&q=80&w=800",
        rug: "https://images.unsplash.com/photo-1587391913745-f0452ec303d3?auto=format&fit=crop&q=80&w=800",
        counter: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=800",
        umrah: "https://images.unsplash.com/photo-1565552352220-d021c33f2604?auto=format&fit=crop&q=80&w=800",
        gift: "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&q=80&w=800",
        tasbeeh: "https://images.unsplash.com/photo-1577717462445-662f55acdc08?auto=format&fit=crop&q=80&w=800"
    };

    const sections = [
        { id: 'fragrances', title: 'Premium Attars', items: Array(8).fill({n: "Oud Al Malaki", p: "3,500", i: images.attar}) },
        { id: 'imamaas', title: 'Royal Imamaas', items: Array(4).fill({n: "Silk Blend Imama", p: "2,200", i: images.imama}) },
        { id: 'rugs', title: 'Salah Rugs', items: Array(4).fill({n: "Premium Velvet Rug", p: "5,500", i: images.rug}) },
        { id: 'counters', title: 'Digital Counters', items: Array(4).fill({n: "Smart Tally Counter", p: "800", i: images.counter}) },
        { id: 'umrah', title: 'Umrah Boxes', items: Array(4).fill({n: "Essence of Madinah Box", p: "8,500", i: images.umrah}) },
        { id: 'giftboxes', title: 'Islamic Gift Boxes', items: Array(4).fill({n: "Nikah Gift Set", p: "12,000", i: images.gift}) },
        { id: 'tasbeeh', title: 'Premium Tasbeeh', items: Array(4).fill({n: "Onyx Stone Tasbeeh", p: "3,000", i: images.tasbeeh}) }
    ];

    const container = document.getElementById('shop-content');
    if(!container) return;
    
    let html = "";
    sections.forEach(sec => {
        html += `<section id="${sec.id}-sect" class="shop-section reveal">
            <h3 class="section-title serif italic">${sec.title}</h3>
            <div class="grid">`;
        
        sec.items.forEach((item, index) => {
            const delayClass = `delay-${(index % 4) + 1}`;
            html += `
            <div class="p-card reveal-zoom ${delayClass}">
                <div class="p-img-wrapper">
                    <img src="${item.i}" alt="${item.n}">
                </div>
                <div class="p-info">
                    <h4 class="p-name">${item.n}</h4>
                    <p class="p-price">Rs. ${item.p}</p>
                    <button onclick="addToCart('${item.n}', '${item.p}', '${item.i}', this)" class="btn-add">Add to Cart</button>
                </div>
            </div>`;
        });
        html += `</div></section>`;
    });
    
    container.innerHTML = html;
}

// --- SCROLL REVEAL ANIMATION & HEADER EFFECT ---
let scrollObserver;

function initScrollObserver() {
    if (scrollObserver) scrollObserver.disconnect();
    
    scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-zoom, .reveal-fade').forEach(el => {
        scrollObserver.observe(el);
    });
}

function handleReveal() {
    // Re-initialize observer for dynamically added/shown items
    setTimeout(initScrollObserver, 100);
}

// --- PARTICLES GENERATOR ---
function createParticles() {
    const container = document.getElementById('particles');
    // Create subtle particles for atmospheric feel
    for (let i = 0; i < 30; i++) {
        let div = document.createElement('div');
        div.className = 'particle';
        div.style.left = Math.random() * 100 + 'vw';
        div.style.top = Math.random() * 100 + 'vh';
        div.style.width = Math.random() * 4 + 1 + 'px';
        div.style.height = div.style.width;
        
        // Custom animation duration logic
        let duration = Math.random() * 20 + 10;
        div.style.animation = `floatParticle ${duration}s infinite linear alternate`;
        container.appendChild(div);
    }
}

// Interactive Parallax to mouse for particles
document.addEventListener("mousemove", (e) => {
    const parts = document.querySelectorAll(".particle");
    const x = (window.innerWidth - e.pageX * 2) / 90;
    const y = (window.innerHeight - e.pageY * 2) / 90;
    parts.forEach(p => {
        p.style.transform = `translate(${x}px, ${y}px)`;
    });
});

function handleScroll() {
    // Scroll progress bar
    const scrollTop = document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (scrollTop / scrollHeight) * 100;
    document.getElementById("scroll-progress").style.width = scrolled + "%";

    // Premium Parallax Effect for Hero
    const hero = document.getElementById('hero-banner');
    if(hero && scrollTop < window.innerHeight) {
        hero.style.backgroundPositionY = `${scrollTop * 0.4}px`;
    }

    // Header shadow effect on scroll
    const header = document.querySelector('header');
    if (window.scrollY > 50) {
        header.style.boxShadow = "var(--shadow-glow)";
        header.style.borderBottom = "1px solid var(--gold-primary)";
    } else {
        header.style.boxShadow = "none";
        header.style.borderBottom = "1px solid var(--border-color)";
    }
}

// Setup Event Listeners and Initialize
function init() {
    window.addEventListener('scroll', handleScroll);
    document.getElementById('cart-overlay').addEventListener('click', toggleCart);
    
    generateProducts();
    updateCartUI();
    handleReveal(); // initial trigger
    createParticles(); // Initialize background dust
    
    const savedPage = localStorage.getItem('mbs_current_page') || 'home';
    const savedSect = localStorage.getItem('mbs_current_sect');
    
    if (savedPage === 'shop' && savedSect) {
        goToShop(savedSect);
    } else {
        showPage(savedPage);
    }
}

window.onload = init;
