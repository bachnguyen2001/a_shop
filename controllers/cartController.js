exports.getCart = (req, res) => {
    if (!req.session.cart) {
        req.session.cart = [];
    }
    res.json(req.session.cart);
};

exports.addToCart = (req, res) => {
    if (!req.session.cart) {
        req.session.cart = [];
    }
    const { name, price, quantity = 1 } = req.body;
    const existingItem = req.session.cart.find(item => item.name === name);
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        req.session.cart.push({ name, price, quantity });
    }
    res.json(req.session.cart);
};

exports.removeFromCart = (req, res) => {
    if (!req.session.cart) {
        return res.json([]);
    }
    const index = req.body.index;
    if (index >= 0 && index < req.session.cart.length) {
        req.session.cart.splice(index, 1);
    }
    res.json(req.session.cart);
};

exports.clearCart = (req, res) => {
    req.session.cart = [];
    res.json([]);
};