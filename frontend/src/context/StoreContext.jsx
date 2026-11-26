import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';
import { getBookById } from '../data/mockData.js';

const STORAGE_KEYS = {
  cart: 'nexora_cart',
  orders: 'nexora_orders',
  user: 'nexora_user'
};

const StoreContext = createContext(null);

const readStorage = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore quota errors in demo */
  }
};

const round2 = (value) => Number(value.toFixed(2));

export const FREE_SHIPPING_THRESHOLD = 50;
export const FLAT_SHIPPING_FEE = 4.99;

export const computeTotals = (cart) => {
  const subtotal = round2(
    cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  );
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : FLAT_SHIPPING_FEE;
  const tax = 0;
  const total = round2(subtotal + shipping + tax);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  return { subtotal, shipping, tax, total, itemCount };
};

export const StoreProvider = ({ children }) => {
  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.cart, []));
  const [orders, setOrders] = useState(() => readStorage(STORAGE_KEYS.orders, []));
  const [user, setUser] = useState(() => readStorage(STORAGE_KEYS.user, null));

  useEffect(() => writeStorage(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => writeStorage(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => writeStorage(STORAGE_KEYS.user, user), [user]);

  const addToCart = useCallback((bookId, quantity = 1) => {
    const book = getBookById(bookId);
    if (!book) return;

    setCart((current) => {
      const existing = current.find((item) => item.bookId === bookId);
      if (existing) {
        return current.map((item) =>
          item.bookId === bookId
            ? { ...item, quantity: Math.min(item.quantity + quantity, 50) }
            : item
        );
      }
      return [
        ...current,
        {
          id: `ci-${bookId}`,
          bookId,
          title: book.title,
          slug: book.slug,
          isbn: book.isbn,
          unitPrice: book.effectivePrice,
          quantity
        }
      ];
    });
  }, []);

  const updateQuantity = useCallback((bookId, quantity) => {
    const safe = Math.max(1, Math.min(Number(quantity) || 1, 50));
    setCart((current) =>
      current.map((item) => (item.bookId === bookId ? { ...item, quantity: safe } : item))
    );
  }, []);

  const removeFromCart = useCallback((bookId) => {
    setCart((current) => current.filter((item) => item.bookId !== bookId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const login = useCallback((email, password) => {
    // Simulated authentication (frontend demo only).
    const derivedName = email
      .split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
    const demoUser = {
      id: 'u-demo',
      email,
      firstName: derivedName || 'Demo',
      lastName: 'Reader',
      role: 'customer'
    };
    setUser(demoUser);
    return demoUser;
  }, []);

  const register = useCallback((firstName, lastName, email) => {
    const newUser = {
      id: `u-${Date.now()}`,
      email,
      firstName,
      lastName,
      role: 'customer'
    };
    setUser(newUser);
    return newUser;
  }, []);

  const logout = useCallback(() => setUser(null), []);

  const placeOrder = useCallback(
    (shipping) => {
      if (cart.length === 0) return null;
      const totals = computeTotals(cart);
      const order = {
        id: `ord-${Date.now()}`,
        orderNumber: `NV-${Date.now().toString(36).toUpperCase()}`,
        status: 'confirmed',
        paymentStatus: 'simulated',
        fulfillmentStatus: 'unfulfilled',
        currency: 'USD',
        createdAt: new Date().toISOString(),
        shipping,
        items: cart.map((item) => ({
          bookId: item.bookId,
          title: item.title,
          isbn: item.isbn,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          lineTotal: round2(item.unitPrice * item.quantity)
        })),
        ...totals
      };
      setOrders((current) => [order, ...current]);
      setCart([]);
      return order;
    },
    [cart]
  );

  const value = useMemo(
    () => ({
      cart,
      orders,
      user,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      login,
      register,
      logout,
      placeOrder
    }),
    [
      cart,
      orders,
      user,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      login,
      register,
      logout,
      placeOrder
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};