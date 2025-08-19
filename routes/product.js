const express = require('express');
const router = express.Router();
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const Product = require('../models/product');
const { requireAuth, requireAdmin } = require('../middlewares/authMiddleware');
const validateProduct = require('../middlewares/validateProduct');
const mongoose = require('mongoose');

// Test route to debug
router.get('/test', (req, res) => {
	res.json({ success: true, message: 'Product routes are working' });
});

// Configure Cloudinary
cloudinary.config({
	cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
	api_key: process.env.CLOUDINARY_API_KEY,
	api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure multer for Cloudinary
const storage = new CloudinaryStorage({
	cloudinary: cloudinary,
	params: {
		folder: 'shop-bong-da',
		allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp']
	}
});

const upload = multer({ storage: storage });

// Get all products
router.get('/', async (req, res) => {
	try {
		const products = await Product.find({ isDeleted: false }).sort({ createdAt: -1 });
		res.json({ success: true, products });
	} catch (error) {
		console.error('Error fetching products:', error);
		res.status(500).json({ success: false, message: 'Lỗi server' });
	}
});

// Get product by id
router.get('/:id', async (req, res) => {
	try {
		const { id } = req.params;
		const product = await Product.findOne({ _id: id, isDeleted: false });
		if (!product) {
			return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm' });
		}
		res.json({ success: true, product });
	} catch (error) {
		console.error('Error fetching product by id:', error);
		res.status(500).json({ success: false, message: 'Lỗi server' });
	}
});

// Create new product (admin only)
router.post('/', requireAuth, requireAdmin, upload.single('image'), validateProduct, async (req, res) => {
	try {
		const { name, category, originalPrice, discountPercent, currentPrice, promo } = req.body;
		
		// Handle image upload
		let imageUrl = '';
		if (req.file) {
			imageUrl = req.file.path;
		}
		
		// Calculate discount percentage if not provided
		let discountPercentValue = parseFloat(discountPercent) || 0;
		let currentPriceValue = parseFloat(currentPrice) || originalPrice;
		
		if (discountPercentValue > 0 && !currentPriceValue) {
			currentPriceValue = Math.round(originalPrice - (originalPrice * discountPercentValue / 100));
		}
		
		const product = new Product({
			name,
			description: name,
			category,
			originalPrice: parseFloat(originalPrice),
			currentPrice: currentPriceValue,
			discount: `${discountPercentValue}%`,
			discountPercent: discountPercentValue,
			promo: promo || '',
			image: imageUrl,
			stock: 100,
			createdBy: req.user._id
		});
		
		await product.save();
		
		res.status(201).json({ success: true, message: 'Thêm sản phẩm thành công', product });
		
	} catch (error) {
		console.error('Error creating product:', error);
		res.status(500).json({ success: false, message: 'Lỗi server khi tạo sản phẩm' });
	}
});

// Update product (admin only)
router.put('/:id', requireAuth, requireAdmin, upload.single('image'), async (req, res) => {
	try {
		const { id } = req.params;
		
		// Validate MongoDB ObjectId
		if (!mongoose.Types.ObjectId.isValid(id)) {
			return res.status(400).json({ success: false, message: 'ID sản phẩm không hợp lệ' });
		}
		
		const updateData = { ...req.body };
		
		// Handle image upload if provided
		if (req.file) {
			updateData.image = req.file.path;
		}
		
		// Calculate current price based on discount
		if (updateData.discountPercent !== undefined && updateData.originalPrice) {
			const discountPercent = parseFloat(updateData.discountPercent);
			const originalPrice = parseFloat(updateData.originalPrice);
			updateData.currentPrice = Math.round(originalPrice - (originalPrice * discountPercent / 100));
			updateData.discount = `${discountPercent}%`;
		}
		
		// Remove undefined fields to avoid overwriting with undefined
		Object.keys(updateData).forEach(key => {
			if (updateData[key] === undefined) {
				delete updateData[key];
			}
		});
		
		const product = await Product.findByIdAndUpdate(
			id, 
			updateData, 
			{ new: true, runValidators: true }
		);
		
		if (!product) {
			return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm' });
		}
		
		res.json({ success: true, message: 'Cập nhật sản phẩm thành công', product });
		
	} catch (error) {
		console.error('Error updating product:', error);
		
		// Handle specific MongoDB errors
		if (error.name === 'ValidationError') {
			return res.status(400).json({ 
				success: false, 
				message: 'Dữ liệu không hợp lệ', 
				errors: Object.values(error.errors).map(err => err.message)
			});
		}
		
		if (error.name === 'CastError') {
			return res.status(400).json({ success: false, message: 'ID sản phẩm không hợp lệ' });
		}
		
		res.status(500).json({ success: false, message: 'Lỗi server khi cập nhật sản phẩm' });
	}
});

// Delete product (soft delete - admin only)
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
	try {
		const { id } = req.params;
		const product = await Product.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
		if (!product) return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm' });
		res.json({ success: true, message: 'Xóa sản phẩm thành công' });
	} catch (error) {
		console.error('Error deleting product:', error);
		res.status(500).json({ success: false, message: 'Lỗi server khi xóa sản phẩm' });
	}
});

module.exports = router;
