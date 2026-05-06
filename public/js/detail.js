import { db } from './firebase-config.js';
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js";

document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    if (productId) {
        fetchProductDetail(productId);
    } else {
        document.getElementById('productDetail').innerHTML = '<p>Không tìm thấy sản phẩm.</p>';
    }
});

// Attach to window for onclick in HTML
window.changeMainImage = changeMainImage;

async function fetchProductDetail(id) {
    try {
        const docRef = doc(db, "products", id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
            renderDetail({ id: docSnap.id, ...docSnap.data() });
        } else {
            throw new Error('Product not found');
        }
    } catch (err) {
        console.error(err);
        document.getElementById('productDetail').innerHTML = '<p>Lỗi tải thông tin sản phẩm.</p>';
    }
}

function renderDetail(product) {
    const container = document.getElementById('productDetail');
    
    // Process Images
    let imagesHtml = '';
    let mainImageUrl = 'https://placehold.co/800x600/eee/999?text=No+Image';
    let thumbnailsHtml = '';

    if (product.images && product.images.length > 0) {
        const validImages = product.images.filter(img => img !== "");
        if (validImages.length > 0) {
            mainImageUrl = validImages[0];
            validImages.forEach((img, index) => {
                thumbnailsHtml += `<img src="${img}" class="thumbnail ${index === 0 ? 'active' : ''}" onclick="changeMainImage(this, '${img}')">`;
            });
        }
    }

    // Default thumbnails if no real images are uploaded
    if(!thumbnailsHtml) {
        for(let i=1; i<=3; i++) {
           let placeholder = `https://placehold.co/800x600/eee/999?text=Image+${i}`;
           thumbnailsHtml += `<img src="${placeholder}" class="thumbnail ${i === 1 ? 'active' : ''}" onclick="changeMainImage(this, '${placeholder}')">`;
        }
        mainImageUrl = `https://placehold.co/800x600/eee/999?text=Image+1`;
    }

    container.innerHTML = `
        <div class="detail-gallery">
            <img src="${mainImageUrl}" id="mainDisplayImage" class="main-image" alt="${product.title}">
            <div class="thumbnail-list">
                ${thumbnailsHtml}
            </div>
        </div>
        <div class="detail-info">
            <h1 class="detail-title">${product.title}</h1>
            <div class="detail-price">${product.price}</div>
            <div class="detail-desc">
                <p><strong>Mô tả:</strong></p>
                <p style="white-space: pre-line; margin-top: 10px;">${product.description}</p>
            </div>
            
            <div style="margin-top: 40px;">
                <div class="contact-order">
                    LIÊN HỆ ĐẶT HÀNG: 0915.444.110
                </div>
                <p style="text-align: center; margin-top: 10px; color: #666;">Nhắn tin trực tiếp hoặc gọi điện để được tư vấn kích thước và khung tranh.</p>
            </div>
        </div>
    `;
}

function changeMainImage(element, src) {
    document.getElementById('mainDisplayImage').src = src;
    
    // Update active thumbnail border
    document.querySelectorAll('.thumbnail').forEach(thumb => thumb.classList.remove('active'));
    element.classList.add('active');
}
