// ============================================================================
// 1-BOSQICH: O'zgaruvchilarni e'lon qilish
// ============================================================================
const mahsulotlarKonteyner = document.getElementById('products');
const yuklanishElementi = document.getElementById('loading');
const savatchaElementlari = document.getElementById('cart-items');
const savatchaJamiNarxi = document.getElementById('cart-total-price');

let savatchaArray = [];
let barchaMahsulotlar = [];

// ============================================================================
// 2-BOSQICH: API dan mahsulotlarni olish funksiyasi
// ============================================================================
async function mahsulotlarniOlosh() {
    try {
        yuklanishElementi.textContent = 'Mahsulotlar yuklanmoqda...';
        const javob = await fetch('https://fakestoreapi.com/products');
        
        if (!javob.ok) {
            throw new Error('Mahsulotlarni olishda xatolik yuz berdi');
        }
        
        barchaMahsulotlar = await javob.json();
        yuklanishElementi.style.display = 'none';
        mahsulotlarniKoRsat(barchaMahsulotlar);
    } catch (xatolik) {
        yuklanishElementi.style.display = 'none';
        mahsulotlarKonteyner.innerHTML = `<div class="error">Mahsulotlarni yuklashda xatolik: ${xatolik.message}</div>`;
    }
}

// ============================================================================
// 3-BOSQICH: Mahsulotlarni ekranda ko'rsatish funksiyasi
// ============================================================================
function mahsulotlarniKoRsat(mahsulotlar) {
    mahsulotlarKonteyner.innerHTML = mahsulotlar.map(mahsulot => `
        <div class="product-card">
            <img src="${mahsulot.image}" alt="${mahsulot.title}" class="product-image" />
            <h3 class="product-title">${mahsulot.title}</h3>
            <div class="product-price">$${mahsulot.price.toFixed(2)}</div>
            <button class="add-to-cart-btn" data-product-id="${mahsulot.id}">
                Savatchaga qo'shish
            </button>
        </div>
    `).join('');
    
    // Barcha "Savatchaga qo'shish" tugmalariga event listener qo'shish
    document.querySelectorAll('.add-to-cart-btn').forEach(tugma => {
        tugma.addEventListener('click', (e) => {
            const mahsulotId = parseInt(e.target.getAttribute('data-product-id'));
            const mahsulot = barchaMahsulotlar.find(m => m.id === mahsulotId);
            if (mahsulot) {
                savatchagaQosh(mahsulot.id, mahsulot.title, mahsulot.price, mahsulot.image);
            }
        });
    });
}

// ============================================================================
// 4-BOSQICH: Savatchaga qo'shish funksiyasi
// ============================================================================
function savatchagaQosh(id, nom, narx, rasm) {
    const mavjudElement = savatchaArray.find(element => element.id === id);
    
    if (mavjudElement) {
        mavjudElement.quantity += 1;
    } else {
        savatchaArray.push({
            id: id,
            title: nom,
            price: narx,
            image: rasm,
            quantity: 1
        });
    }
    
    savatchaniYangila();
    savatchaniStoragegaSaqlash();
}

// ============================================================================
// 5-BOSQICH: Savatchani ko'rsatish funksiyasi
// ============================================================================
function savatchaniYangila() {
    if (savatchaArray.length === 0) {
        savatchaElementlari.innerHTML = '<div class="cart-empty">Savatchangiz bo\'sh</div>';
    } else {
        savatchaElementlari.innerHTML = savatchaArray.map(element => `
            <div class="cart-item">
                <img src="${element.image}" alt="${element.title}" class="cart-item-image" />
                <div class="cart-item-info">
                    <div class="cart-item-title">${element.title}</div>
                    <div class="cart-item-price">$${element.price.toFixed(2)}</div>
                    <div class="cart-item-controls">
                        <button class="quantity-btn" onclick="miqdorniYangila(${element.id}, -1)">-</button>
                        <span class="cart-item-quantity">${element.quantity}</span>
                        <button class="quantity-btn" onclick="miqdorniYangila(${element.id}, 1)">+</button>
                        <button class="remove-btn" onclick="savatchadanOchir(${element.id})">O'chirish</button>
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    // Jami narxni hisoblash va ko'rsatish
    const jami = savatchaArray.reduce((yigindi, element) => yigindi + (element.price * element.quantity), 0);
    savatchaJamiNarxi.textContent = `$${jami.toFixed(2)}`;
}

// ============================================================================
// 6-BOSQICH: Miqdorni o'zgartirish funksiyasi
// ============================================================================
function miqdorniYangila(mahsulotId, ozgarish) {
    const element = savatchaArray.find(element => element.id === mahsulotId);
    if (element) {
        element.quantity += ozgarish;
        if (element.quantity <= 0) {
            savatchadanOchir(mahsulotId);
        } else {
            savatchaniYangila();
            savatchaniStoragegaSaqlash();
        }
    }
}

// ============================================================================
// 7-BOSQICH: Savatchadan o'chirish funksiyasi
// ============================================================================
function savatchadanOchir(mahsulotId) {
    savatchaArray = savatchaArray.filter(element => element.id !== mahsulotId);
    savatchaniYangila();
    savatchaniStoragegaSaqlash();
}

// ============================================================================
// 8-BOSQICH: localStorage ga saqlash funksiyasi
// ============================================================================
function savatchaniStoragegaSaqlash() {
    localStorage.setItem('cart', JSON.stringify(savatchaArray));
}

// ============================================================================
// 9-BOSQICH: localStorage dan yuklash funksiyasi
// ============================================================================
function StoragedanMalumotOl() {
    const saqlanganSavatcha = localStorage.getItem('cart');
    if (saqlanganSavatcha) {
        savatchaArray = JSON.parse(saqlanganSavatcha);
        savatchaniYangila();
    }
}

// ============================================================================
// 10-BOSQICH: Funksiyalarni global qilish va ishga tushirish
// ============================================================================
window.savatchagaQosh = savatchagaQosh;
window.miqdorniYangila = miqdorniYangila;
window.savatchadanOchir = savatchadanOchir;

// Sahifa yuklanganda ishga tushirish
StoragedanMalumotOl();
mahsulotlarniOlosh();