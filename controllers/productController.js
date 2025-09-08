const Product = require('../models/product');
const { upload } = require('../config/cloudinary');

exports.list = async (req, res, next) => {
  try {
    const products = await Product.find({ isDelete: false }).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const p = await Product.findById(req.params.id);
    if (!p || p.isDelete) return res.status(404).json({ message: 'Not found' });
    res.json(p);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const data = req.body;
    data.createdBy = req.user ? req.user._id : null;

    if (req.files && req.files.length) {
      data.images = [];
      for (const f of req.files) {
        const r = await upload(f.path, 'products');
        data.images.push({ url: r.secure_url, public_id: r.public_id });
      }
    }

    const p = await Product.create(data);
    res.status(201).json(p);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const p = await Product.findById(req.params.id);
    if (!p || p.isDelete) return res.status(404).json({ message: 'Not found' });
    
    // Cho phép cập nhật các trường mới
    const allowed = ['name', 'description', 'price', 'quantity', 'originalPrice', 'discountPercent', 'currentPrice', 'category', 'promo', 'image'];
    allowed.forEach(k => { 
      if (req.body[k] !== undefined) p[k] = req.body[k]; 
    });

    if (req.files && req.files.length) {
      for (const f of req.files) {
        const r = await upload(f.path, 'products');
        p.images.push({ url: r.secure_url, public_id: r.public_id });
      }
    }

    await p.save();
    res.json(p);
  } catch (err) { next(err); }
};

exports.softDelete = async (req, res, next) => {
  try {
    const p = await Product.findById(req.params.id);
    if (!p) return res.status(404).json({ message: 'Not found' });
    p.isDelete = true;
    await p.save();
    res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
};
