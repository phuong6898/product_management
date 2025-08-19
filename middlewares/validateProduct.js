const allowedCategories = ['khuyến mãi', 'găng tay', 'quần áo', 'giày', 'phụ kiện'];

function toNumber(value) {
	if (value === undefined || value === null || value === '') return undefined;
	const n = Number(value);
	return Number.isFinite(n) ? n : NaN;
}

module.exports = function validateProduct(req, res, next) {
	try {
		const errors = [];
		const { name, category } = req.body || {};
		let { originalPrice, discountPercent, currentPrice } = req.body || {};

		if (!name || String(name).trim().length < 2) {
			errors.push({ field: 'name', message: 'Tên sản phẩm phải có ít nhất 2 ký tự' });
		}
		if (!category || !allowedCategories.includes(String(category).trim())) {
			errors.push({ field: 'category', message: 'Danh mục không hợp lệ' });
		}

		originalPrice = toNumber(originalPrice);
		if (!Number.isFinite(originalPrice) || originalPrice < 0) {
			errors.push({ field: 'originalPrice', message: 'Giá gốc phải là số không âm' });
		}

		discountPercent = toNumber(discountPercent);
		if (discountPercent !== undefined) {
			if (!Number.isFinite(discountPercent) || discountPercent < 0 || discountPercent > 100) {
				errors.push({ field: 'discountPercent', message: '% Giảm giá phải từ 0 đến 100' });
			}
		}

		currentPrice = toNumber(currentPrice);
		if (currentPrice !== undefined && (!Number.isFinite(currentPrice) || currentPrice < 0)) {
			errors.push({ field: 'currentPrice', message: 'Giá hiện tại không hợp lệ' });
		}

		if (errors.length) {
			return res.status(400).json({ success: false, message: 'Dữ liệu không hợp lệ', errors });
		}

		// normalize for downstream handlers
		req.body.name = String(name).trim();
		req.body.category = String(category).trim();
		req.body.originalPrice = originalPrice;
		if (discountPercent !== undefined) req.body.discountPercent = discountPercent;
		if (currentPrice !== undefined) req.body.currentPrice = currentPrice;

		return next();
	} catch (err) {
		return res.status(400).json({ success: false, message: 'Dữ liệu sản phẩm không hợp lệ' });
	}
};
