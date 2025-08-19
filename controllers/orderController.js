const Order = require('../models/order');
const Product = require('../models/product');

exports.create = async (req, res, next) => {
  try {
    const items = req.body.items;
    if (!items || !items.length) return res.status(400).json({ message: 'items required' });

    let total = 0;
    const ops = [];
    for (const it of items) {
      const prod = await Product.findById(it.product);
      if (!prod || prod.isDelete) return res.status(400).json({ message: `Product ${it.product} invalid` });
      if (prod.quantity < it.quantity) return res.status(400).json({ message: `Out of stock for ${prod.name}` });
      total += prod.price * it.quantity;
      ops.push({ prod, qty: it.quantity });
    }

    for (const o of ops) {
      await Product.findByIdAndUpdate(o.prod._id, { $inc: { quantity: -o.qty } });
    }

    const order = await Order.create({
      items: items.map(i => ({ product: i.product, quantity: i.quantity, price: i.price || 0 })),
      customer: req.user._id,
      total,
      createdBy: req.user._id
    });

    res.status(201).json(order);
  } catch (err) { next(err); }
};

exports.list = async (req, res, next) => {
  try {
    if (req.user.role === 'customer') {
      const orders = await Order.find({ customer: req.user._id, isDelete: false }).populate('items.product');
      return res.json(orders);
    }
    const orders = await Order.find({ isDelete: false }).populate('items.product');
    res.json(orders);
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const ord = await Order.findById(req.params.id).populate('items.product');
    if (!ord || ord.isDelete) return res.status(404).json({ message: 'Not found' });
    if (req.user.role === 'customer' && String(ord.customer) !== String(req.user._id)) return res.status(403).json({ message: 'Forbidden' });
    res.json(ord);
  } catch (err) { next(err); }
};

exports.cancelOrder = async (req, res, next) => {
  try {
    const ord = await Order.findById(req.params.id);
    if (!ord) return res.status(404).json({ message: 'Not found' });
    if (String(ord.customer) !== String(req.user._id) && req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    if (ord.status === 'SHIPPING') return res.status(400).json({ message: 'Order is being shipped, cannot cancel' });
    if (ord.status === 'DELIVERED') return res.status(400).json({ message: 'Already delivered' });

    ord.status = 'CANCELLED';
    await ord.save();

    for (const it of ord.items) {
      await Product.findByIdAndUpdate(it.product, { $inc: { quantity: it.quantity } });
    }

    res.json({ message: 'Cancelled' });
  } catch (err) { next(err); }
};

exports.markShipping = async (req, res, next) => {
  try {
    const ord = await Order.findById(req.params.id);
    if (!ord) return res.status(404).json({ message: 'Not found' });
    ord.status = 'SHIPPING';
    await ord.save();
    res.json(ord);
  } catch (err) { next(err); }
};

exports.markDelivered = async (req, res, next) => {
  try {
    const ord = await Order.findById(req.params.id);
    if (!ord) return res.status(404).json({ message: 'Not found' });
    ord.status = 'DELIVERED';
    await ord.save();
    res.json(ord);
  } catch (err) { next(err); }
};

exports.softDelete = async (req, res, next) => {
  try {
    const ord = await Order.findById(req.params.id);
    if (!ord) return res.status(404).json({ message: 'Not found' });
    ord.isDelete = true;
    await ord.save();
    res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
};
