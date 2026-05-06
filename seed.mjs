import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDfMTJaLkfc-_NY9Q6_JAhSqA_evUCV2Ec",
  authDomain: "tranhlailan.firebaseapp.com",
  projectId: "tranhlailan",
  storageBucket: "tranhlailan.firebasestorage.app",
  messagingSenderId: "645083759304",
  appId: "1:645083759304:web:ee71b12d0b778ada831bfd",
  measurementId: "G-SGY4PYXR8G"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const categories = ["phong_thuy", "mung_tho", "trang_tri", "khung_tranh"];
const prefixes = {
  phong_thuy: ["Mã Đáo Thành Công", "Thuận Buồm Xuôi Gió", "Cửu Ngư Quần Hội", "Tùng Hạc Diên Niên", "Sơn Thủy Hữu Tình", "Phú Quý Mãn Đường", "Kim Tiền", "Bát Mã Truy Phong", "Cá Chép Hóa Rồng"],
  mung_tho: ["Phúc Lộc Thọ", "Tùng Hạc Trường Xuân", "Trâm Anh Thế Phiệt", "Bách Lão Trường Thọ", "Đào Tiên Mừng Thọ", "Chữ Thọ Mạ Vàng", "Đại Thọ Vô Cương"],
  trang_tri: ["Hoa Mẫu Đơn", "Làng Quê Việt Nam", "Phố Cổ Hà Nội", "Bình Hoa Cúc", "Thiếu Nữ Bên Hoa Huệ", "Phong Cảnh Mùa Thu", "Cây Đa Bến Nước"],
  khung_tranh: ["Khung Gỗ Hương Chạm Khắc", "Khung Tranh Mạ Vàng", "Khung Gỗ Sồi Hiện Đại", "Khung Gõ Đỏ Cổ Điển", "Khung Composite Cao Cấp", "Khung Tranh Kính Cường Lực", "Khung Gỗ Gụ Trơn"]
};

const demoImages = [
    "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1549887552-cb1071d3e5ca?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1580136608260-4eb11f4b24fe?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80"
];

async function seed() {
    console.log("Đang bắt đầu thêm 30 tranh demo...");
    for (let i = 1; i <= 30; i++) {
        // Randomly pick category
        const category = categories[Math.floor(Math.random() * categories.length)];
        const prefixList = prefixes[category];
        const title = "Tranh " + prefixList[Math.floor(Math.random() * prefixList.length)] + " " + i;
        
        // Random price between 1m and 10m
        const priceNum = Math.floor(Math.random() * 90 + 10) * 100000;
        const price = priceNum.toLocaleString('vi-VN') + " VNĐ";

        // Description
        const description = `Đây là bức ${title} cao cấp, được chế tác tỉ mỉ và sắc nét. Rất phù hợp để treo ở phòng khách, phòng làm việc hoặc làm quà tặng ý nghĩa.\n\nKích thước tiêu chuẩn: 80x120cm.\nChất liệu: Tùy chọn gỗ tự nhiên hoặc mạ vàng cao cấp.`;

        // Images
        const img1 = demoImages[Math.floor(Math.random() * demoImages.length)];
        const img2 = demoImages[Math.floor(Math.random() * demoImages.length)];
        const images = [img1, img2, ""];

        const product = {
            title,
            category,
            price,
            description,
            images,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        try {
            const docRef = await addDoc(collection(db, "products"), product);
            console.log(`Đã thêm [${i}/30]: ${title} (${docRef.id})`);
        } catch (e) {
            console.error("Lỗi khi thêm:", e);
        }
    }
    console.log("Hoàn tất thêm 30 tranh!");
    process.exit(0);
}

seed();
