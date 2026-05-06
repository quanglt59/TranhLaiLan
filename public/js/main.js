import { db } from './firebase-config.js';
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js";

let allProducts = [];
let currentFilteredProducts = [];
let currentPage = 1;
const itemsPerPage = 8; // Number of items per page

document.addEventListener('DOMContentLoaded', () => {
    fetchProducts();
});

// Attach to window so HTML onclick can access it
window.filterProducts = filterProducts;
window.changePage = changePage;

async function fetchProducts() {
    try {
        const querySnapshot = await getDocs(collection(db, "products"));
        allProducts = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        currentFilteredProducts = allProducts;
        renderProducts();
    } catch (err) {
        console.error("Error fetching products:", err);
        document.getElementById('productGrid').innerHTML = '<p>Lỗi tải dữ liệu. Vui lòng thử lại sau.</p>';
    }
}


function renderProducts() {
    const grid = document.getElementById('productGrid');
    const paginationContainer = document.getElementById('pagination');
    grid.innerHTML = '';
    
    if (paginationContainer) {
        paginationContainer.innerHTML = '';
    }

    if (currentFilteredProducts.length === 0) {
        grid.innerHTML = '<p style="text-align:center; width:100%;">Chưa có sản phẩm nào.</p>';
        return;
    }

    // Pagination calculations
    const totalPages = Math.ceil(currentFilteredProducts.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const productsToRender = currentFilteredProducts.slice(startIndex, endIndex);

    productsToRender.forEach(product => {
        const mainImage = product.images && product.images.length > 0 && product.images[0] !== "" 
            ? product.images[0] 
            : 'https://placehold.co/400x300/eee/999?text=No+Image';

        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${mainImage}" alt="${product.title}" class="product-image">
            <div class="product-info">
                <h3 class="product-title">${product.title}</h3>
                <div class="product-price">${product.price}</div>
                <a href="detail.html?id=${product.id}" class="btn-view">Xem Thêm</a>
            </div>
        `;
        grid.appendChild(card);
    });

    if (paginationContainer) {
        renderPagination(totalPages);
    }
}

function renderPagination(totalPages) {
    const paginationContainer = document.getElementById('pagination');
    if (totalPages <= 1) return; // Don't show pagination if there's only 1 page

    // Prev Button
    const prevBtn = document.createElement('button');
    prevBtn.className = 'page-btn';
    prevBtn.innerText = 'Trang trước';
    prevBtn.disabled = currentPage === 1;
    prevBtn.onclick = () => {
        if (currentPage > 1) {
            currentPage--;
            renderProducts();
        }
    };
    paginationContainer.appendChild(prevBtn);

    // Page Numbers
    for (let i = 1; i <= totalPages; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.className = `page-btn ${i === currentPage ? 'active' : ''}`;
        pageBtn.innerText = i;
        pageBtn.onclick = () => {
            currentPage = i;
            renderProducts();
        };
        paginationContainer.appendChild(pageBtn);
    }

    // Next Button
    const nextBtn = document.createElement('button');
    nextBtn.className = 'page-btn';
    nextBtn.innerText = 'Trang sau';
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.onclick = () => {
        if (currentPage < totalPages) {
            currentPage++;
            renderProducts();
        }
    };
    paginationContainer.appendChild(nextBtn);
}

function filterProducts(category) {
    // Update active button state
    document.querySelectorAll('.btn-category').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    currentPage = 1; // Reset to page 1 on filter

    if (category === 'all') {
        currentFilteredProducts = allProducts;
    } else {
        currentFilteredProducts = allProducts.filter(p => p.category === category);
    }
    renderProducts();
}
