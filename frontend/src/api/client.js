const API_BASE = import.meta.env.VITE_API_URL || '';
const TOKEN_KEY = 'intellimart_token';

export function resolveMediaUrl(path) {
  if (!path) {
    return null;
  }
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  return `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;
}

function authHeaders(token) {
  const value = token || localStorage.getItem(TOKEN_KEY);
  return value ? { Authorization: `Bearer ${value}` } : {};
}

export async function apiRequest(path, options = {}) {
  const token = options.token;
  const headers = {
    ...(options.body && !(options.body instanceof FormData)
      ? { 'Content-Type': 'application/json' }
      : {}),
    ...authHeaders(token),
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch (err) {
    const message = options.body instanceof FormData
      ? 'Could not upload the image. Use a jpg, png, or webp under 8MB and try again.'
      : 'Could not reach the server. Please try again.';
    const error = new Error(message);
    error.cause = err;
    throw error;
  }

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await response.json().catch(() => null) : await response.text();

  if (!response.ok) {
    const message =
      (payload && typeof payload === 'object' && payload.message) ||
      (typeof payload === 'string' && payload) ||
      'Request failed';
    const error = new Error(message);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  return payload;
}

export function fetchProducts({ categoryId, search, sort } = {}) {
  const params = new URLSearchParams();
  if (categoryId) {
    params.set('category', String(categoryId));
  }
  if (search) {
    params.set('search', search);
  }
  if (sort) {
    params.set('sort', sort);
  }
  const query = params.toString();
  return apiRequest(`/api/products${query ? `?${query}` : ''}`);
}

export function fetchProduct(id) {
  return apiRequest(`/api/products/${id}`);
}

export function fetchCategories() {
  return apiRequest('/api/categories');
}

export function loginRequest(email, password) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function logoutRequest(token) {
  return apiRequest('/api/auth/logout', {
    method: 'POST',
    token,
  });
}

export function fetchProfile() {
  return apiRequest('/api/account/profile');
}

export function updateProfile(payload) {
  return apiRequest('/api/account/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function fetchAddresses() {
  return apiRequest('/api/account/addresses');
}

export function createAddress(payload) {
  return apiRequest('/api/account/addresses', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateAddress(id, payload) {
  return apiRequest(`/api/account/addresses/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteAddress(id) {
  return apiRequest(`/api/account/addresses/${id}`, {
    method: 'DELETE',
  });
}

export function fetchCart() {
  return apiRequest('/api/cart');
}

export function addToCart(variantId, quantity) {
  return apiRequest('/api/cart', {
    method: 'POST',
    body: JSON.stringify({ variantId, quantity }),
  });
}

export function updateCartItem(id, quantity) {
  return apiRequest(`/api/cart/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity }),
  });
}

export function removeCartItem(id) {
  return apiRequest(`/api/cart/${id}`, {
    method: 'DELETE',
  });
}

export function placeOrder(addressId) {
  return apiRequest('/api/orders', {
    method: 'POST',
    body: JSON.stringify({ addressId }),
  });
}

export function fetchOrder(id) {
  return apiRequest(`/api/orders/${id}`);
}

export function fetchOrders() {
  return apiRequest('/api/orders');
}

/* ---------- Admin APIs ---------- */

export function adminFetchCustomers() {
  return apiRequest('/api/admin/customers');
}

export function adminFetchOrders() {
  return apiRequest('/api/admin/orders');
}

export function adminFetchOrder(id) {
  return apiRequest(`/api/admin/orders/${id}`);
}

export function adminUpdateOrderStatus(id, status) {
  return apiRequest(`/api/admin/orders/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function adminUpdateCodStatus(id, paymentStatus) {
  return apiRequest(`/api/admin/orders/${id}/cod`, {
    method: 'PATCH',
    body: JSON.stringify({ paymentStatus }),
  });
}

export function adminFetchCategories() {
  return apiRequest('/api/admin/categories');
}

export function adminCreateCategory(payload) {
  return apiRequest('/api/admin/categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function adminUpdateCategory(id, payload) {
  return apiRequest(`/api/admin/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function adminDeleteCategory(id) {
  return apiRequest(`/api/admin/categories/${id}`, {
    method: 'DELETE',
  });
}

export function adminFetchProducts() {
  return apiRequest('/api/admin/products');
}

export function adminCreateProduct(payload) {
  return apiRequest('/api/admin/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function adminCreateProductWithImage(product, imageFile) {
  const formData = new FormData();
  formData.append(
    'product',
    new Blob([JSON.stringify(product)], { type: 'application/json' }),
  );
  if (imageFile) {
    formData.append('image', imageFile);
  }
  return apiRequest('/api/admin/products', {
    method: 'POST',
    body: formData,
  });
}

export function adminUpdateProduct(id, payload) {
  return apiRequest(`/api/admin/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function adminToggleProductActive(id) {
  return apiRequest(`/api/admin/products/${id}/active`, {
    method: 'PATCH',
  });
}

export function adminAddVariant(productId, payload) {
  return apiRequest(`/api/admin/products/${productId}/variants`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function adminUpdateVariant(id, payload) {
  return apiRequest(`/api/admin/variants/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function adminDeleteVariant(id) {
  return apiRequest(`/api/admin/variants/${id}`, {
    method: 'DELETE',
  });
}

export function adminUploadImage(file) {
  const formData = new FormData();
  formData.append('file', file);
  return apiRequest('/api/admin/uploads', {
    method: 'POST',
    body: formData,
  });
}

export function toCardProduct(apiProduct) {
  return {
    id: apiProduct.id,
    name: apiProduct.name,
    description: apiProduct.description,
    imageUrl: resolveMediaUrl(apiProduct.imageUrl),
    categoryId: apiProduct.categoryId,
    categoryName: apiProduct.categoryName,
    active: apiProduct.active,
    variants: (apiProduct.variants || []).map((variant) => ({
      id: variant.id,
      weightLabel: variant.weightLabel,
      price: Number(variant.price),
      stock: variant.stock,
      available: variant.available ?? variant.stock > 0,
    })),
    oldPrice: null,
    icon: String(apiProduct.categoryName || '')
      .toLowerCase()
      .includes('protein')
      ? 'bi-box-seam'
      : 'bi-flower1',
  };
}

export function getLowestVariant(product) {
  if (!product?.variants?.length) {
    return null;
  }
  return [...product.variants].sort((a, b) => a.price - b.price)[0];
}
