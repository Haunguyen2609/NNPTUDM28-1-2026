document.addEventListener('DOMContentLoaded', () => {
    const API_URL = 'https://api.escuelajs.co/api/v1/products';
    const table = document.getElementById('productTable');
    const productTable = document.getElementById('product-table');
    const loadingElement = document.getElementById('loading');
    const errorElement = document.getElementById('error-message');

    let allProducts = [];
    let offset = 0;
    const limit = 100;

    // Hàm lặp lại để lấy tất cả sản phẩm
    async function fetchAllProducts() {
        try {
            loadingElement.classList.remove('hidden');

            const response = await fetch(`${API_URL}?limit=${limit}&offset=${offset}`);

            if (!response.ok) {
                throw new Error(`Lỗi HTTP: ${response.status}`);
            }

            const products = await response.json();

            if (products.length === 0) {
                // Hết sản phẩm, render tất cả
                loadingElement.classList.add('hidden');
                renderProducts(allProducts);
                return;
            }

            // Thêm sản phẩm vào mảng
            allProducts = allProducts.concat(products);
            offset += limit;

            // Tiếp tục fetch sản phẩm tiếp theo
            fetchAllProducts();

        } catch (error) {
            console.error('Lỗi khi tải dữ liệu:', error);
            loadingElement.classList.add('hidden');
            showError('Không thể tải danh sách sản phẩm. Vui lòng thử lại sau.');
        }
    }

    // Hàm render sản phẩm
    function renderProducts(products) {
        // Sắp xếp theo ID
        products.sort((a, b) => a.id - b.id);

        products.forEach((product, index) => {
            const row = document.createElement('tr');

            // Xử lý slug: nếu không có thì tạo từ title
            const slug = product.slug || product.title.toLowerCase().replace(/\s+/g, '-');

            // Xử lý description: giới hạn ký tự
            const description = product.description ? product.description.substring(0, 100) + '...' : '-';

            // Lấy URL ảnh từ mảng images
            let imageUrl = '';
            
            if (product.images && Array.isArray(product.images) && product.images.length > 0) {
                imageUrl = product.images[0];
                
                // Debug: log dữ liệu ảnh (chỉ log 3 sản phẩm đầu)
                if (index < 3) {
                    console.log(`Product ${product.id} - imageUrl:`, imageUrl);
                }
            }

            row.innerHTML = `
                <td class="id">${product.id}</td>
                <td class="title">${product.title}</td>
                <td class="slug">${slug}</td>
                <td class="price">$${product.price}</td>
                <td class="description">${description}</td>
                <td class="category">${product.category?.name || "-"}</td>
                <td id="img-${product.id}"></td>
            `;

            table.appendChild(row);
            
            // Tạo ảnh riêng biệt để tránh lỗi HTML
            const imageCell = document.getElementById(`img-${product.id}`);
            
            if (imageUrl && (imageUrl.startsWith('http://') || imageUrl.startsWith('https://'))) {
                const img = document.createElement('img');
                img.src = imageUrl;
                img.alt = product.title;
                img.style.width = '60px';
                img.style.height = '60px';
                img.style.objectFit = 'cover';
                img.style.borderRadius = '4px';
                img.style.cursor = 'pointer';
                img.style.backgroundColor = '#eee';
                
                img.onerror = function() {
                    // Nếu ảnh imgur không load, dùng placeholder
                    const colors = ['FF6B6B', '4ECDC4', '45B7D1', 'FFA07A', '98D8C8'];
                    const color = colors[product.id % colors.length];
                    this.src = `https://via.placeholder.com/60x60/${color}/fff?text=${product.id}`;
                    this.style.opacity = '0.7';
                };
                
                imageCell.appendChild(img);
            } else {
                imageCell.textContent = '—';
                imageCell.style.color = '#ccc';
                imageCell.style.fontSize = '16px';
            }
        });

        productTable.classList.remove('hidden');
        console.log(`✓ Đã tải ${products.length} sản phẩm`);
    }

    // Hàm hiển thị lỗi
    function showError(message) {
        errorElement.textContent = message;
        errorElement.classList.remove('hidden');
    }

    // Bắt đầu gọi hàm
    fetchAllProducts();
});