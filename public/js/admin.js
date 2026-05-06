import { db, storage } from './firebase-config.js';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js";
import { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-storage.js";

let allAdminProducts = [];

document.addEventListener('DOMContentLoaded', () => {
    fetchAdminProducts();
});

// Attach functions to window for inline onclick handlers in HTML
window.deleteProduct = deleteProduct;
window.editProduct = editProduct;
window.cancelEdit = cancelEdit;

async function fetchAdminProducts() {
    try {
        const querySnapshot = await getDocs(collection(db, "products"));
        allAdminProducts = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderAdminList();
    } catch (err) {
        console.error(err);
        document.getElementById('adminProductList').innerHTML = '<p>Lỗi tải danh sách.</p>';
    }
}

function renderAdminList() {
    const listContainer = document.getElementById('adminProductList');
    listContainer.innerHTML = '';
    
    if (allAdminProducts.length === 0) {
        listContainer.innerHTML = '<p>Chưa có tranh nào.</p>';
        return;
    }

    allAdminProducts.forEach(p => {
        const item = document.createElement('div');
        item.style.cssText = 'padding: 15px; border: 1px solid #ddd; border-radius: 5px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;';
        item.innerHTML = `
            <div>
                <strong>${p.title}</strong><br>
                <span style="color: #666; font-size: 0.9rem;">Giá: ${p.price}</span>
            </div>
            <div style="display: flex; gap: 10px;">
                <button onclick="editProduct('${p.id}')" style="padding: 5px 15px; background: var(--primary-gold); color: var(--dark-brown); border: none; border-radius: 3px; cursor: pointer; font-weight: bold;">Sửa</button>
                <button onclick="deleteProduct('${p.id}')" style="padding: 5px 15px; background: #e74c3c; color: white; border: none; border-radius: 3px; cursor: pointer; font-weight: bold;">Xóa</button>
            </div>
        `;
        listContainer.appendChild(item);
    });
}

async function deleteProduct(id) {
    if (!confirm('Bạn có chắc chắn muốn xóa tranh này không?')) return;
    
    try {
        await deleteDoc(doc(db, "products", id));
        alert('Xóa thành công!');
        fetchAdminProducts(); // Refresh list
    } catch (err) {
        console.error(err);
        alert('Lỗi kết nối hoặc xóa thất bại!');
    }
}

function editProduct(id) {
    const product = allAdminProducts.find(p => p.id === id);
    if (!product) return;

    document.getElementById('formTitle').textContent = "Sửa Tranh";
    document.getElementById('editId').value = product.id;
    document.getElementById('title').value = product.title;
    document.getElementById('category').value = product.category;
    document.getElementById('price').value = product.price;
    document.getElementById('description').value = product.description;
    document.getElementById('submitBtn').textContent = "Cập Nhật Tranh";
    document.getElementById('cancelEditBtn').style.display = 'block';
    document.getElementById('images').required = false;
    document.getElementById('statusMsg').textContent = "";
}

function cancelEdit() {
    document.getElementById('addForm').reset();
    document.getElementById('formTitle').textContent = "Thêm Tranh Mới";
    document.getElementById('editId').value = "";
    document.getElementById('submitBtn').textContent = "Lưu Tranh Mới";
    document.getElementById('cancelEditBtn').style.display = 'none';
    document.getElementById('statusMsg').textContent = "";
}

document.getElementById('addForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const form = e.target;
    const title = document.getElementById('title').value;
    const category = document.getElementById('category').value;
    const price = document.getElementById('price').value;
    const description = document.getElementById('description').value;
    const editId = document.getElementById('editId').value;
    const fileInput = document.getElementById('images');

    if (fileInput.files.length > 7) {
        alert("Chỉ được tải lên tối đa 7 ảnh.");
        return;
    }

    const statusMsg = document.getElementById('statusMsg');
    statusMsg.textContent = "Đang lưu... Vui lòng đợi trong giây lát.";
    statusMsg.style.color = "var(--primary-brown)";

    try {
        let imageUrls = [];

        // Upload new images to Firebase Storage if selected
        if (fileInput.files.length > 0) {
            statusMsg.textContent = "Đang tải ảnh lên...";
            for (let i = 0; i < fileInput.files.length; i++) {
                const file = fileInput.files[i];
                const fileRef = ref(storage, `products/${Date.now()}_${file.name}`);
                await uploadBytes(fileRef, file);
                const url = await getDownloadURL(fileRef);
                imageUrls.push(url);
            }
        }

        const productData = {
            title,
            category,
            price,
            description,
            updatedAt: new Date().toISOString()
        };

        if (editId) {
            // Editing existing
            if (imageUrls.length > 0) {
                productData.images = imageUrls; // Only update images if new ones provided
            }
            await updateDoc(doc(db, "products", editId), productData);
            statusMsg.textContent = "Cập nhật thành công!";
        } else {
            // Adding new
            productData.createdAt = new Date().toISOString();
            productData.images = imageUrls.length > 0 ? imageUrls : ["", "", ""]; // default empty
            await addDoc(collection(db, "products"), productData);
            statusMsg.textContent = "Thêm tranh thành công!";
        }

        statusMsg.style.color = "green";
        cancelEdit(); // Reset form
        fetchAdminProducts(); // Refresh list

    } catch (err) {
        console.error(err);
        statusMsg.textContent = "Lỗi khi lưu tranh. Vui lòng thử lại.";
        statusMsg.style.color = "red";
    }
});
