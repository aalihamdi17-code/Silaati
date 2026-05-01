import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User, CartItem, Product, AIRecommendation, Order } from '../types';
import { MOCK_PRODUCTS } from '../constants';

// User Slice
interface UserState {
  currentUser: User | null;
  isAuthenticated: boolean;
  registeredUsers: User[];
}

const loadRegisteredUsers = (): User[] => {
  const saved = localStorage.getItem('silaati_users');
  return saved ? JSON.parse(saved) : [];
};

const loadCurrentUser = (): User | null => {
  const saved = localStorage.getItem('silaati_current_user');
  return saved ? JSON.parse(saved) : null;
};

const initialUserState: UserState = {
  currentUser: loadCurrentUser(),
  isAuthenticated: !!loadCurrentUser(),
  registeredUsers: loadRegisteredUsers(),
};

const userSlice = createSlice({
  name: 'user',
  initialState: initialUserState,
  reducers: {
    setUser: (state, action: PayloadAction<User | null>) => {
      state.currentUser = action.payload;
      state.isAuthenticated = !!action.payload;
      if (action.payload) {
        localStorage.setItem('silaati_current_user', JSON.stringify(action.payload));
      } else {
        localStorage.removeItem('silaati_current_user');
      }
    },
    registerUser: (state, action: PayloadAction<User>) => {
      state.registeredUsers.push(action.payload);
      localStorage.setItem('silaati_users', JSON.stringify(state.registeredUsers));
    },
    updateCredit: (state, action: PayloadAction<{ used: number }>) => {
      if (state.currentUser) {
        state.currentUser.usedCredit = action.payload.used;
        localStorage.setItem('silaati_current_user', JSON.stringify(state.currentUser));
      }
    },
    logout: (state) => {
      state.currentUser = null;
      state.isAuthenticated = false;
      localStorage.removeItem('silaati_current_user');
    }
  },
});

// Cart Slice
interface CartState {
  items: CartItem[];
  isOpen: boolean;
}

const initialCartState: CartState = {
  items: [],
  isOpen: false,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: initialCartState,
  reducers: {
    addToCart: (state, action: PayloadAction<Product & { quantity?: number }>) => {
      const { quantity = 1, ...product } = action.payload;
      const existing = state.items.find(i => i.id === product.id);
      if (existing) {
        existing.quantity += quantity;
      } else {
        state.items.push({ ...product, quantity });
      }
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(i => i.id !== action.payload);
    },
    updateQuantity: (state, action: PayloadAction<{ id: string; quantity: number }>) => {
      const item = state.items.find(i => i.id === action.payload.id);
      if (item) {
        item.quantity = Math.max(0, action.payload.quantity);
      }
    },
    clearCart: (state) => {
      state.items = [];
    },
    toggleCart: (state) => {
      state.isOpen = !state.isOpen;
    }
  },
});

// UI Slice
interface UIState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  currentView: string;
  selectedProductId: string | null;
}

const initialUIState: UIState = {
  sidebarOpen: true,
  theme: 'light',
  currentView: 'dashboard',
  selectedProductId: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState: initialUIState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setTheme: (state, action: PayloadAction<'light' | 'dark'>) => {
      state.theme = action.payload;
    },
    setView: (state, action: PayloadAction<string>) => {
      state.currentView = action.payload;
    },
    setSelectedProduct: (state, action: PayloadAction<string | null>) => {
      state.selectedProductId = action.payload;
    }
  },
});

// AI Slice
interface AIState {
  recommendations: AIRecommendation[];
  stockAlerts: { productId: string; daysUntilOut: number; message: string }[];
  isAnalyzing: boolean;
}

const initialAIState: AIState = {
  recommendations: [],
  stockAlerts: [],
  isAnalyzing: false,
};

const aiSlice = createSlice({
  name: 'ai',
  initialState: initialAIState,
  reducers: {
    setRecommendations: (state, action: PayloadAction<AIRecommendation[]>) => {
      state.recommendations = action.payload;
    },
    setStockAlerts: (state, action: PayloadAction<{ productId: string; daysUntilOut: number; message: string }[]>) => {
      state.stockAlerts = action.payload;
    },
    setAnalyzing: (state, action: PayloadAction<boolean>) => {
      state.isAnalyzing = action.payload;
    }
  },
});

// Products Slice
interface ProductsState {
  items: Product[];
}

const loadProducts = (): Product[] => {
  const savedOverrides = localStorage.getItem('product_overrides');
  const overrides = savedOverrides ? JSON.parse(savedOverrides) : {};
  
  const savedManual = localStorage.getItem('manual_products');
  const manual = savedManual ? JSON.parse(savedManual) : [];
  
  const baseProducts = MOCK_PRODUCTS.map(p => ({
    ...p,
    imageUrl: overrides[p.id] || p.imageUrl
  }));

  return [...baseProducts, ...manual];
};

const initialProductsState: ProductsState = {
  items: loadProducts(),
};

const productsSlice = createSlice({
  name: 'products',
  initialState: initialProductsState,
  reducers: {
    updateProductImage: (state, action: PayloadAction<{ id: string; imageUrl: string }>) => {
      const product = state.items.find(p => p.id === action.payload.id);
      if (product) {
        product.imageUrl = action.payload.imageUrl;
        
        // Save to localStorage
        const savedOverrides = localStorage.getItem('product_overrides');
        const overrides = savedOverrides ? JSON.parse(savedOverrides) : {};
        overrides[action.payload.id] = action.payload.imageUrl;
        localStorage.setItem('product_overrides', JSON.stringify(overrides));
      }
    },
    addProduct: (state, action: PayloadAction<Product>) => {
      state.items.push(action.payload);
      
      const savedManual = localStorage.getItem('manual_products');
      const manual = savedManual ? JSON.parse(savedManual) : [];
      manual.push(action.payload);
      localStorage.setItem('manual_products', JSON.stringify(manual));
    },
    deleteProduct: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(p => p.id !== action.payload);
      
      const savedManual = localStorage.getItem('manual_products');
      if (savedManual) {
        const manual = JSON.parse(savedManual);
        const filtered = manual.filter((p: any) => p.id !== action.payload);
        localStorage.setItem('manual_products', JSON.stringify(filtered));
      }
    }
  },
});

// Orders Slice
interface OrdersState {
  items: Order[];
}

const MOCK_ORDERS: Order[] = [
  {
    id: 'INV-34294365',
    retailerId: 'r1',
    retailerName: 'Sami Electronics',
    retailerPhone: '0550123456',
    retailerAddress: '12 Rue Didouche Mourad, Alger',
    wholesalerId: 's1',
    wholesalerName: 'Al-Baraka Wholesale',
    wholesalerAddress: 'Zone Industrielle, Rouiba, Alger',
    items: [],
    totalAmount: 45000,
    taxAmount: 8550,
    shipmentCost: 1500,
    status: 'pending',
    createdAt: new Date().toISOString(),
    paymentMethod: 'cash',
    pickupLocation: { lat: 36.7323, lng: 3.2845, address: 'Zone Industrielle, Rouiba' },
    deliveryLocation: { lat: 36.7753, lng: 3.0601, address: 'Didouche Mourad, Alger Center' }
  },
  {
    id: 'INV-88273641',
    retailerId: 'r2',
    retailerName: 'Superette El-Hikma',
    retailerPhone: '0661987654',
    retailerAddress: 'Cité 500 Logements, Bab Ezzouar',
    wholesalerId: 's2',
    wholesalerName: 'SILA Distrib',
    wholesalerAddress: 'Avenue de l\'ALN, Oran',
    items: [],
    totalAmount: 12400,
    taxAmount: 2356,
    shipmentCost: 800,
    status: 'pending',
    createdAt: new Date().toISOString(),
    paymentMethod: 'wallet',
    pickupLocation: { lat: 35.6987, lng: -0.6358, address: 'Port d\'Oran' },
    deliveryLocation: { lat: 36.7111, lng: 3.1852, address: 'Bab Ezzouar, Alger' }
  }
];

const loadOrders = (): Order[] => {
  const saved = localStorage.getItem('silaati_orders');
  return saved ? JSON.parse(saved) : MOCK_ORDERS;
};

const ordersSlice = createSlice({
  name: 'orders',
  initialState: { items: loadOrders() } as OrdersState,
  reducers: {
    updateOrderStatus: (state, action: PayloadAction<{ id: string; status: Order['status']; driverId?: string }>) => {
      const order = state.items.find(o => o.id === action.payload.id);
      if (order) {
        order.status = action.payload.status;
        if (action.payload.driverId) {
          order.driverId = action.payload.driverId;
        }
        localStorage.setItem('silaati_orders', JSON.stringify(state.items));
      }
    },
    addOrder: (state, action: PayloadAction<Order>) => {
      state.items.unshift(action.payload);
      localStorage.setItem('silaati_orders', JSON.stringify(state.items));
    }
  }
});

export const store = configureStore({
  reducer: {
    user: userSlice.reducer,
    cart: cartSlice.reducer,
    ui: uiSlice.reducer,
    ai: aiSlice.reducer,
    products: productsSlice.reducer,
    orders: ordersSlice.reducer,
  },
});

export const { setUser, registerUser, updateCredit, logout } = userSlice.actions;
export const { addToCart, removeFromCart, updateQuantity, clearCart, toggleCart } = cartSlice.actions;
export const { toggleSidebar, setTheme, setView, setSelectedProduct } = uiSlice.actions;
export const { setRecommendations, setStockAlerts, setAnalyzing } = aiSlice.actions;
export const { updateProductImage, addProduct, deleteProduct } = productsSlice.actions;
export const { updateOrderStatus, addOrder } = ordersSlice.actions;

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
