import express from 'express';
import path from 'path';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import { createServer as createViteServer } from 'vite';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS, INITIAL_USERS, INITIAL_ORDERS, INITIAL_SETTINGS } from './src/data/mockSallaData';
import { Product, Category, User, Order } from './src/types';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // View Engine Setup
  app.set('view engine', 'ejs');
  app.set('views', path.join(process.cwd(), 'resources', 'views'));
  if (process.env.NODE_ENV === 'production') {
    app.enable('view cache');
  }

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(session({
    secret: 'miral-store-salla-key-2026',
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 24 * 60 * 60 * 1000 }
  }));

  // In-memory data store initialized from mockSallaData
  let products: Product[] = [...INITIAL_PRODUCTS];
  let categories: Category[] = [...INITIAL_CATEGORIES];
  let users: User[] = [...INITIAL_USERS];
  let orders: Order[] = [...INITIAL_ORDERS];
  let storeSettings = { ...INITIAL_SETTINGS };

  // Helper function to calculate cart totals
  function calculateCart(cart: any) {
    if (!cart || !cart.items) {
      cart = { items: [], subtotal: 0, shipping_fee: 25, total: 25 };
    }
    let subtotal = 0;
    cart.items.forEach((item: any) => {
      subtotal += (item.price * item.quantity);
    });
    const shipping_fee = subtotal >= storeSettings.free_shipping_min || subtotal === 0 ? 0 : storeSettings.shipping_fee;
    cart.subtotal = subtotal;
    cart.shipping_fee = shipping_fee;
    cart.total = subtotal + shipping_fee;
    return cart;
  }

  // Render Page Helper
  function renderPage(req: express.Request, res: express.Response, viewName: string, data: any = {}) {
    const sess = (req as any).session || {};
    
    if (!sess.cart) {
      sess.cart = { items: [], subtotal: 0, shipping_fee: 25, total: 25 };
    }
    sess.cart = calculateCart(sess.cart);
    
    if (!sess.wishlist) {
      sess.wishlist = [];
    }

    // Default session user to null for new visitors (guests)
    if (sess.user === undefined) {
      sess.user = null;
    }

    const cart = sess.cart;
    const wishlist = sess.wishlist;
    const cartCount = cart.items ? cart.items.reduce((acc: number, item: any) => acc + item.quantity, 0) : 0;
    const wishlistCount = wishlist.length;
    const currentUser = sess.user || null;
    
    const successMessage = sess.successMessage || null;
    const sessionTimeoutMessage = sess.sessionTimeoutMessage || null;
    delete sess.successMessage;
    delete sess.sessionTimeoutMessage;

    const viewPath = path.join(process.cwd(), 'resources', 'views', `${viewName}.ejs`);
    
    res.render(viewPath, {
      ...data,
      path: req.path,
      cart,
      cartCount,
      wishlistCount,
      currentUser,
      categories,
      storeSettings,
      successMessage,
      sessionTimeoutMessage
    }, (err, bodyHtml) => {
      if (err) {
        console.error(`EJS Render error in [${viewName}]:`, err);
        return res.status(500).send(`Render Error in ${viewName}: ${err.message}`);
      }
      const layoutPath = path.join(process.cwd(), 'resources', 'views', 'layouts', 'main.ejs');
      res.render(layoutPath, {
        ...data,
        path: req.path,
        cart,
        cartCount,
        wishlistCount,
        currentUser,
        categories,
        storeSettings,
        successMessage,
        sessionTimeoutMessage,
        body: bodyHtml
      });
    });
  }

  // --- STOREFRONT ROUTES --- //

  // 1. Home
  app.get('/', (req, res) => {
    const featured = products.filter(p => p.is_featured || p.reviews_avg_rating >= 4.8);
    renderPage(req, res, 'home', {
      title: 'ميرال — متجر الحلي والهدايا الفاخرة',
      featured: featured.length > 0 ? featured : products.slice(0, 4)
    });
  });

  // 2. Shop
  app.get('/shop', (req, res) => {
    const { category, q, sort } = req.query;
    let filtered = [...products];

    if (category && typeof category === 'string') {
      filtered = filtered.filter(p => p.category && p.category.name.toLowerCase() === category.toLowerCase());
    }

    if (q && typeof q === 'string') {
      const query = q.toLowerCase();
      filtered = filtered.filter(p => p.name.toLowerCase().includes(query) || p.description.toLowerCase().includes(query));
    }

    if (sort === 'price-asc') {
      filtered.sort((a, b) => (a.sale_price || a.price) - (b.sale_price || b.price));
    } else if (sort === 'price-desc') {
      filtered.sort((a, b) => (b.sale_price || b.price) - (a.sale_price || a.price));
    } else if (sort === 'rating') {
      filtered.sort((a, b) => (b.reviews_avg_rating || 0) - (a.reviews_avg_rating || 0));
    }

    renderPage(req, res, 'shop', {
      title: 'معرض المنتجات — متجر ميرال',
      products: filtered,
      selectedCategory: category || null,
      searchQuery: q || null,
      currentSort: sort || null
    });
  });

  // 3. Single Product Detail
  app.get('/shop/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const product = products.find(p => p.id === id);

    if (!product) {
      return res.status(404).redirect('/shop');
    }

    const related = products.filter(p => p.category_id === product.category_id && p.id !== product.id).slice(0, 4);

    renderPage(req, res, 'product-detail', {
      title: `${product.name} — متجر ميرال`,
      product,
      related,
      relatedProducts: related
    });
  });

  // 4. Categories
  app.get('/categories', (req, res) => {
    renderPage(req, res, 'categories', {
      title: 'أقسام المتجر — متجر ميرال'
    });
  });

  // 5. About
  app.get('/about', (req, res) => {
    renderPage(req, res, 'about', {
      title: 'عن متجر ميرال'
    });
  });

  // 6. Contact Form
  app.get('/contact', (req, res) => {
    renderPage(req, res, 'contact', {
      title: 'تواصل معنا — متجر ميرال',
      formData: {},
      errors: [],
      success: false
    });
  });

  app.post('/contact', (req, res) => {
    const { fullName, email, phone, subject, message } = req.body;
    const errors: string[] = [];

    if (!fullName || !fullName.trim()) errors.push('يرجى كتابة الاسم الكامل.');
    if (!email || !email.includes('@')) errors.push('يرجى إدخال بريد إلكتروني صحيح.');
    if (!subject) errors.push('يرجى اختيار موضوع الاستفسار.');
    if (!message || message.trim().length < 10) errors.push('نص الرسالة يجب أن يحتوي على 10 حروف على الأقل.');

    if (errors.length > 0) {
      return renderPage(req, res, 'contact', {
        title: 'تواصل معنا — متجر ميرال',
        formData: { fullName, email, phone, subject, message },
        errors,
        success: false
      });
    }

    renderPage(req, res, 'contact', {
      title: 'تواصل معنا — متجر ميرال',
      formData: {},
      errors: [],
      success: true
    });
  });

  // 7. Cart Pages & APIs
  app.get('/cart', (req, res) => {
    renderPage(req, res, 'cart', {
      title: 'سلة التسوق — متجر ميرال'
    });
  });

  app.post('/api/cart/add', (req, res) => {
    const { product_id, quantity } = req.body;
    const pId = parseInt(product_id, 10);
    const qty = parseInt(quantity, 10) || 1;

    const product = products.find(p => p.id === pId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'المنتج غير موجود' });
    }

    const sess = (req as any).session;
    if (!sess.cart) {
      sess.cart = { items: [], subtotal: 0, shipping_fee: 25, total: 25 };
    }

    const existingIndex = sess.cart.items.findIndex((i: any) => i.product_id === pId);
    if (existingIndex > -1) {
      sess.cart.items[existingIndex].quantity += qty;
    } else {
      sess.cart.items.push({
        product_id: product.id,
        product_name: product.name,
        quantity: qty,
        price: product.sale_price || product.price,
        thumbnail_url: product.thumbnail_url
      });
    }

    sess.cart = calculateCart(sess.cart);
    const cartCount = sess.cart.items.reduce((acc: number, item: any) => acc + item.quantity, 0);

    res.json({ success: true, cartCount, message: `تمت إضافة "${product.name}" إلى السلة` });
  });

  app.post('/cart/update', (req, res) => {
    const { product_id, quantity } = req.body;
    const pId = parseInt(product_id, 10);
    const qty = parseInt(quantity, 10);

    const sess = (req as any).session;
    if (sess.cart && sess.cart.items) {
      if (qty <= 0) {
        sess.cart.items = sess.cart.items.filter((i: any) => i.product_id !== pId);
      } else {
        const item = sess.cart.items.find((i: any) => i.product_id === pId);
        if (item) item.quantity = qty;
      }
      sess.cart = calculateCart(sess.cart);
    }
    res.redirect('/cart');
  });

  app.post('/cart/remove', (req, res) => {
    const { product_id } = req.body;
    const pId = parseInt(product_id, 10);

    const sess = (req as any).session;
    if (sess.cart && sess.cart.items) {
      sess.cart.items = sess.cart.items.filter((i: any) => i.product_id !== pId);
      sess.cart = calculateCart(sess.cart);
    }
    res.redirect('/cart');
  });

  // 8. Wishlist
  app.post('/api/wishlist/toggle', (req, res) => {
    const { product_id } = req.body;
    const pId = parseInt(product_id, 10);
    const sess = (req as any).session;
    if (!sess.wishlist) sess.wishlist = [];

    const index = sess.wishlist.indexOf(pId);
    let added = false;
    if (index > -1) {
      sess.wishlist.splice(index, 1);
    } else {
      sess.wishlist.push(pId);
      added = true;
    }
    res.json({ success: true, added, count: sess.wishlist.length });
  });

  app.get('/wishlist', (req, res) => {
    const sess = (req as any).session;
    const wIds = sess.wishlist || [];
    const wishlistProducts = products.filter(p => wIds.includes(p.id));

    renderPage(req, res, 'wishlist', {
      title: 'قائمة المفضلة — متجر ميرال',
      items: wishlistProducts
    });
  });

  // 9. Checkout & OTP Flow
  app.get('/checkout', (req, res) => {
    const sess = (req as any).session;
    if (!sess.cart || !sess.cart.items || sess.cart.items.length === 0) {
      return res.redirect('/cart');
    }
    renderPage(req, res, 'checkout', {
      title: 'إتمام الطلب — متجر ميرال'
    });
  });

  app.post('/api/checkout/process', (req, res) => {
    const { shipping } = req.body;
    const sess = (req as any).session;
    if (!sess.cart || !sess.cart.items || sess.cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'السلة فارغة' });
    }

    const newOrderNumber = (90200 + orders.length + 1).toString();
    const sallaId = `SALLA-${Math.floor(100000 + Math.random() * 900000)}`;

    const orderItems = sess.cart.items.map((item: any) => {
      // Reduce product stock
      const prod = products.find(p => p.id === item.product_id);
      if (prod) prod.stock = Math.max(0, prod.stock - item.quantity);
      return { ...item };
    });

    const newOrder: Order = {
      id: orders.length + 101,
      number: newOrderNumber,
      salla_order_id: sallaId,
      customer_id: sess.user ? sess.user.id : undefined,
      shipping_name: shipping.name,
      shipping_email: shipping.email,
      shipping_phone: shipping.phone,
      shipping_city: shipping.city,
      shipping_address: shipping.address,
      payment_method: shipping.paymentMethod || 'بطاقة مدى / ابل باي',
      items: orderItems,
      subtotal: sess.cart.subtotal,
      shipping_fee: sess.cart.shipping_fee,
      total: sess.cart.total,
      status: {
        value: 'processing',
        label: 'جاري التجهيز والشحن (سلة)',
        color: 'info'
      },
      tracking_id: `TRK-${newOrderNumber}-SA`,
      courier: 'أرامكس / سمسا',
      created_at: new Date().toISOString()
    };

    orders.unshift(newOrder);

    // Empty cart
    sess.cart = { items: [], subtotal: 0, shipping_fee: 25, total: 25 };

    res.json({ success: true, order: newOrder });
  });

  // 10. Track Order
  app.get('/track', (req, res) => {
    const { order_number, q } = req.query;
    const searchVal = ((q || order_number || '') as string).trim();
    let foundOrder = null;
    let searched = false;

    if (searchVal) {
      searched = true;
      const queryStr = searchVal.replace('#', '').toLowerCase();
      foundOrder = orders.find(o => o.number === queryStr || o.salla_order_id.toLowerCase().includes(queryStr)) || null;
    }

    const timeline = foundOrder ? [
      { step: 1, title: 'تم استلام الطلب', subtitle: 'تمت معالجة الدفع وتأكيد السلة', date: new Date(foundOrder.created_at).toLocaleDateString('ar-SA'), completed: true, active: false },
      { step: 2, title: 'جاري التجهيز', subtitle: 'تجهيز الحلي وتغليف الهدايا', date: 'اليوم', completed: foundOrder.status.value === 'delivered' || foundOrder.status.value === 'shipped' || foundOrder.status.value === 'processing', active: foundOrder.status.value === 'processing' },
      { step: 3, title: 'تم التسليم للشحن', subtitle: 'تم الشحن مع أرامكس / سمسا', date: 'متوقع خلال يومين', completed: foundOrder.status.value === 'delivered' || foundOrder.status.value === 'shipped', active: foundOrder.status.value === 'shipped' },
      { step: 4, title: 'تم التوصيل', subtitle: 'تم تسليم الشحنة للعميل', date: 'مكتمل', completed: foundOrder.status.value === 'delivered', active: false }
    ] : [];

    renderPage(req, res, 'track', {
      title: 'تتبع الشحنة — متجر ميرال',
      queryOrder: searchVal,
      query: searchVal,
      searched,
      hasSearched: searched,
      foundOrder,
      order: foundOrder,
      sampleOrders: orders.slice(0, 3),
      timeline
    });
  });

  // 11. User Orders
  app.get('/orders', (req, res) => {
    const sess = (req as any).session;
    const user = sess.user;
    const userOrders = user ? orders.filter(o => o.customer_id === user.id || o.shipping_email.toLowerCase() === user.email.toLowerCase()) : orders;

    renderPage(req, res, 'orders', {
      title: 'طلباتي السابقة — متجر ميرال',
      orders: userOrders
    });
  });

  app.get('/orders/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const order = orders.find(o => o.id === id);

    if (!order) {
      return res.redirect('/orders');
    }

    const isNewOrder = req.query.new_order === 'true';

    renderPage(req, res, 'order-detail', {
      title: `تفاصيل الطلب #${order.number} — متجر ميرال`,
      order,
      isNewOrder
    });
  });

  // 12. Profile Page
  app.get('/account/profile', (req, res) => {
    renderPage(req, res, 'profile', {
      title: 'الملف الشخصي — متجر ميرال'
    });
  });

  app.post('/account/profile', (req, res) => {
    const { name, email, phone } = req.body;
    const sess = (req as any).session;
    if (sess.user) {
      sess.user.name = name;
      sess.user.email = email;
      sess.user.phone = phone;
      sess.successMessage = 'تم تحديث بيانات ملفك الشخصي بنجاح ✅';
    }
    res.redirect('/account/profile');
  });

  // 13. Auth Routes (Login, Register, Social Auth, Forgot Password, Logout)
  app.get('/login', (req, res) => {
    renderPage(req, res, 'auth/login', {
      title: 'تسجيل الدخول — متجر ميرال'
    });
  });

  app.post('/login', (req, res) => {
    const contact = (req.body.contact || req.body.email || '').trim().toLowerCase();
    const { password } = req.body;

    let user = users.find(u => 
      u.email.toLowerCase() === contact || 
      (u.phone && u.phone.toLowerCase() === contact)
    );

    if (!user) {
      const isEmail = contact.includes('@');
      const isAdmin = contact.includes('admin');
      const newUser: User = {
        id: users.length + 1,
        name: isEmail ? contact.split('@')[0] : `عميل ${contact.slice(-4)}`,
        email: isEmail ? contact : `${contact}@phone.miral.sa`,
        phone: isEmail ? undefined : contact,
        role: isAdmin ? 'admin' : 'customer',
        is_admin: isAdmin,
        created_at: new Date().toISOString()
      };
      users.push(newUser);
      user = newUser;
    }

    (req as any).session.user = user;

    if (user.is_admin) {
      return res.redirect('/admin');
    }

    res.redirect('/?authToast=login_success');
  });

  // Social Auth Routes (Google & Apple)
  app.all(['/auth/google', '/auth/google/callback'], (req, res) => {
    let googleUser = users.find(u => u.email === 'google.user@gmail.com');
    if (!googleUser) {
      googleUser = {
        id: users.length + 1,
        name: 'مستخدم جوجل ✨',
        email: 'google.user@gmail.com',
        role: 'customer',
        is_admin: false,
        created_at: new Date().toISOString()
      };
      users.push(googleUser);
    }
    (req as any).session.user = googleUser;
    res.redirect('/?authToast=google_success');
  });

  app.all(['/auth/apple', '/auth/apple/callback'], (req, res) => {
    let appleUser = users.find(u => u.email === 'apple.user@icloud.com');
    if (!appleUser) {
      appleUser = {
        id: users.length + 1,
        name: 'مستخدم أبل ',
        email: 'apple.user@icloud.com',
        role: 'customer',
        is_admin: false,
        created_at: new Date().toISOString()
      };
      users.push(appleUser);
    }
    (req as any).session.user = appleUser;
    res.redirect('/?authToast=apple_success');
  });

  // Quick Demo Login Endpoints for RBAC Testing
  app.post('/login/demo-admin', (req, res) => {
    const adminUser = users.find(u => u.is_admin || u.role === 'admin') || users[0];
    (req as any).session.user = adminUser;
    res.redirect('/admin');
  });

  app.post('/login/demo-customer', (req, res) => {
    const customerUser = users.find(u => !u.is_admin && u.role === 'customer') || users[1];
    (req as any).session.user = customerUser;
    res.redirect('/admin'); // Attempt admin access to immediately demonstrate 403 Forbidden RBAC page!
  });

  app.get('/register', (req, res) => {
    renderPage(req, res, 'auth/register', {
      title: 'إنشاء حساب جديد — متجر ميرال'
    });
  });

  app.post('/register', (req, res) => {
    const { name, contact, email, phone, password } = req.body;
    const rawContact = (contact || email || phone || '').trim();

    if (!rawContact) {
      return renderPage(req, res, 'auth/register', {
        title: 'إنشاء حساب جديد — متجر ميرال',
        error: 'يرجى إدخال البريد الإلكتروني أو رقم الجوال والمتابعة.'
      });
    }

    const isEmail = rawContact.includes('@');
    const newUser: User = {
      id: users.length + 1,
      name: name || (isEmail ? rawContact.split('@')[0] : `عميل ${rawContact.slice(-4)}`),
      email: isEmail ? rawContact : `${rawContact}@phone.miral.sa`,
      phone: isEmail ? (phone || undefined) : rawContact,
      role: 'customer',
      is_admin: false,
      created_at: new Date().toISOString()
    };

    users.push(newUser);
    (req as any).session.user = newUser;

    res.redirect('/?authToast=register_success');
  });

  app.get('/forgot-password', (req, res) => {
    renderPage(req, res, 'auth/forgot-password', {
      title: 'استعادة كلمة المرور — متجر ميرال',
      success: false
    });
  });

  app.post('/forgot-password', (req, res) => {
    const { email } = req.body;
    renderPage(req, res, 'auth/forgot-password', {
      title: 'استعادة كلمة المرور — متجر ميرال',
      success: true,
      email
    });
  });

  app.get('/reset-password', (req, res) => {
    const { email } = req.query;
    renderPage(req, res, 'auth/reset-password', {
      title: 'إعادة تعيين كلمة المرور — متجر ميرال',
      email: email || 'user@example.com'
    });
  });

  app.post('/reset-password', (req, res) => {
    res.redirect('/login?authToast=reset_success');
  });

  app.get('/logout', (req, res) => {
    (req as any).session.user = null;
    res.redirect('/?authToast=logout_success');
  });

  // --- ADMIN PANEL ROUTES (STRICT RBAC ENFORCEMENT) --- //

  // Middleware to enforce Admin role strictly (RBAC Security)
  const adminMiddleware = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const sess = (req as any).session;
    const user = sess ? sess.user : null;

    // 1. Unauthenticated (Guest) -> Block access with 401 status
    if (!user) {
      res.status(401);
      return renderPage(req, res, '403', {
        title: 'تسجيل الدخول مطلوب — لوحة التحكم',
        unauthenticated: true,
        reason: 'تتطلب لوحة تحكم متجر ميرال تسجيل الدخول بحساب مدير (Admin).'
      });
    }

    // 2. Authenticated Customer (Non-Admin) -> STRICT ACCESS DENIED (HTTP 403 Forbidden)
    if (!user.is_admin && user.role !== 'admin') {
      res.status(403);
      return renderPage(req, res, '403', {
        title: 'تم رفض الوصول (403 Forbidden) — لوحة التحكم',
        unauthenticated: false,
        reason: `أهلاً بك (${user.name})! حسابك الحالي يمتلك صلاحية عميل (Customer) فقط. ولا تملك صلاحيات مدير المتجر (Admin) للوصول إلى لوحة التحكم.`
      });
    }

    next();
  };

  app.use('/admin', adminMiddleware);

  app.get('/admin', (req, res) => {
    const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);
    renderPage(req, res, 'admin/index', {
      title: 'لوحة التحكم والإدارة — متجر ميرال',
      ordersCount: orders.length,
      productsCount: products.length,
      usersCount: users.length,
      totalRevenue,
      recentOrders: orders.slice(0, 5)
    });
  });

  app.get('/admin/products', (req, res) => {
    renderPage(req, res, 'admin/products', {
      title: 'إدارة المنتجات — لوحة التحكم',
      products
    });
  });

  app.post('/admin/products/add', (req, res) => {
    const { name, category_id, price, sale_price, stock, thumbnail_url, description } = req.body;
    const catId = parseInt(category_id, 10);
    const category = categories.find(c => c.id === catId);

    const newProd: Product = {
      id: products.length + 1,
      salla_id: 1000 + products.length + 1,
      slug: `product-${Date.now()}`,
      name,
      description,
      price: parseFloat(price),
      sale_price: sale_price ? parseFloat(sale_price) : undefined,
      stock: parseInt(stock, 10),
      category_id: catId,
      category: category ? { id: category.id, name: category.name, slug: category.slug } : { id: 1, name: 'عام', slug: 'general' },
      thumbnail_url,
      images: [thumbnail_url],
      reviews_avg_rating: 5.0,
      reviews_count: 1,
      is_featured: true
    };

    products.unshift(newProd);
    res.redirect('/admin/products');
  });

  app.post('/admin/products/delete', (req, res) => {
    const { id } = req.body;
    const pId = parseInt(id, 10);
    products = products.filter(p => p.id !== pId);
    res.redirect('/admin/products');
  });

  app.get('/admin/orders', (req, res) => {
    renderPage(req, res, 'admin/orders', {
      title: 'إدارة الطلبات — لوحة التحكم',
      orders
    });
  });

  app.post('/admin/orders/update-status', (req, res) => {
    const { order_id, status } = req.body;
    const oId = parseInt(order_id, 10);
    const order = orders.find(o => o.id === oId);

    if (order) {
      const labels: Record<string, string> = {
        processing: 'جاري التجهيز',
        shipped: 'تم الشحن 🚚',
        delivered: 'تم التوصيل ✅',
        cancelled: 'ملغي ❌'
      };
      order.status = {
        value: status,
        label: labels[status] || status,
        color: status === 'delivered' ? 'success' : 'info'
      };
    }
    res.redirect('/admin/orders');
  });

  app.get('/admin/customers', (req, res) => {
    renderPage(req, res, 'admin/customers', {
      title: 'إدارة العملاء — لوحة التحكم',
      users
    });
  });

  app.get('/admin/settings', (req, res) => {
    renderPage(req, res, 'admin/settings', {
      title: 'إعدادات سلة والربط — لوحة التحكم',
      settings: storeSettings
    });
  });

  app.post('/admin/settings', (req, res) => {
    const { store_name, store_phone, store_email, salla_merchant } = req.body;
    storeSettings.store_name = store_name;
    storeSettings.store_phone = store_phone;
    storeSettings.store_email = store_email;
    storeSettings.salla_merchant = salla_merchant;

    (req as any).session.successMessage = 'تم حفظ وتحديث إعدادات سلة بنجاح ✅';
    res.redirect('/admin/settings');
  });

  // Salla Webhook Listener Endpoint
  app.post('/api/salla/webhook', (req, res) => {
    console.log('Salla Webhook Received Event:', req.body);
    res.json({ status: 'success', event_processed: true });
  });

  // --- POLICY & UTILITY PAGES ROUTES --- //
  
  // 14. Robots.txt
  app.get('/robots.txt', (req, res) => {
    res.type('text/plain');
    res.send(`User-agent: *
Disallow: /admin/
Disallow: /checkout/
Disallow: /cart/
Disallow: /account/
Allow: /
Sitemap: https://miral.sa/sitemap.xml`);
  });

  // 15. FAQ Page
  app.get('/faq', (req, res) => {
    renderPage(req, res, 'faq', {
      title: 'الأسئلة الشائعة FAQ — متجر ميرال'
    });
  });

  // 16. Privacy Policy Page
  app.get('/privacy-policy', (req, res) => {
    renderPage(req, res, 'privacy-policy', {
      title: 'سياسة الخصوصية — متجر ميرال'
    });
  });

  // 17. Terms & Conditions Page
  app.get('/terms', (req, res) => {
    renderPage(req, res, 'terms', {
      title: 'الشروط والأحكام — متجر ميرال'
    });
  });

  // 18. Return & Refund Policy Page
  app.get('/return-policy', (req, res) => {
    renderPage(req, res, 'return-policy', {
      title: 'سياسة الاستبدال والاسترجاع — متجر ميرال'
    });
  });

  // 19. Shipping Policy Page
  app.get('/shipping-policy', (req, res) => {
    renderPage(req, res, 'shipping-policy', {
      title: 'سياسة الشحن والتوصيل — متجر ميرال'
    });
  });

  // 20. Thank You Page
  app.get('/thank-you', (req, res) => {
    renderPage(req, res, 'thank-you', {
      title: 'تم استلام طلبك بنجاح 🎉 — متجر ميرال'
    });
  });

  // 21. Case Studies / Customer Experience Page
  app.get('/case-studies', (req, res) => {
    renderPage(req, res, 'case-studies', {
      title: 'قصص نجاح وتجارب الإهداء — متجر ميرال'
    });
  });

  // Custom 404 Handler for undefined pages
  app.use((req: express.Request, res: express.Response) => {
    res.status(404);
    renderPage(req, res, '404', {
      title: 'الصفحة غير موجودة 404 — متجر ميرال'
    });
  });

  // Static Assets / Vite Integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath, {
      maxAge: '1y',
      immutable: true,
      index: false
    }));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
