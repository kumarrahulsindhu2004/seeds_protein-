import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  adminCreateProduct,
  adminCreateProductWithImage,
  adminFetchCategories,
  adminFetchProducts,
  adminUpdateProduct,
  adminUploadImage,
  resolveMediaUrl,
} from '../../api/client';

function emptyVariant() {
  return { id: null, weightLabel: '', price: '', stock: '' };
}

function AdminProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [form, setForm] = useState({
    name: '',
    description: '',
    categoryId: '',
    active: true,
    imageUrl: '',
    variants: [emptyVariant(), emptyVariant()],
  });

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const [categoryData, productData] = await Promise.all([
          adminFetchCategories(),
          isEdit ? adminFetchProducts() : Promise.resolve([]),
        ]);
        if (!active) return;
        setCategories(categoryData || []);

        if (isEdit) {
          const product = (productData || []).find((item) => String(item.id) === String(id));
          if (!product) {
            setError('Product not found');
            return;
          }
          setForm({
            name: product.name || '',
            description: product.description || '',
            categoryId: String(product.categoryId || ''),
            active: Boolean(product.active),
            imageUrl: product.imageUrl || '',
            variants: (product.variants || []).map((variant) => ({
              id: variant.id,
              weightLabel: variant.weightLabel || '',
              price: String(variant.price ?? ''),
              stock: String(variant.stock ?? ''),
            })),
          });
          setPreviewUrl(resolveMediaUrl(product.imageUrl) || '');
        } else if (categoryData?.length) {
          setForm((current) => ({
            ...current,
            categoryId: String(categoryData[0].id),
          }));
        }
      } catch (err) {
        if (active) setError(err.message || 'Could not load form');
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const canSave = useMemo(() => {
    return (
      form.name.trim() &&
      form.categoryId &&
      form.variants.some((variant) => variant.weightLabel && variant.price !== '' && variant.stock !== '')
    );
  }, [form]);

  function updateField(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }

  function updateVariant(index, field, value) {
    setForm((current) => ({
      ...current,
      variants: current.variants.map((variant, i) =>
        i === index ? { ...variant, [field]: value } : variant,
      ),
    }));
  }

  function addVariantRow() {
    setForm((current) => ({
      ...current,
      variants: [...current.variants, emptyVariant()],
    }));
  }

  function removeVariantRow(index) {
    setForm((current) => ({
      ...current,
      variants: current.variants.filter((_, i) => i !== index),
    }));
  }

  function onImageChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function buildPayload(imageUrl) {
    return {
      name: form.name.trim(),
      description: form.description.trim() || null,
      imageUrl: imageUrl || form.imageUrl || null,
      categoryId: Number(form.categoryId),
      active: form.active,
      variants: form.variants
        .filter((variant) => variant.weightLabel.trim())
        .map((variant) => ({
          id: variant.id || undefined,
          weightLabel: variant.weightLabel.trim(),
          price: Number(variant.price),
          stock: Number(variant.stock),
        })),
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = buildPayload();
      if (!payload.variants.length) {
        throw new Error('Add at least one variant with weight, price and stock');
      }

      if (isEdit) {
        let imageUrl = form.imageUrl;
        if (imageFile) {
          const uploaded = await adminUploadImage(imageFile);
          imageUrl = uploaded.imageUrl;
        }
        await adminUpdateProduct(id, buildPayload(imageUrl));
      } else if (imageFile) {
        await adminCreateProductWithImage(payload, imageFile);
      } else {
        await adminCreateProduct(payload);
      }

      navigate('/admin/products');
    } catch (err) {
      setError(err.message || 'Could not save product');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-muted">Loading form…</p>;
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>{isEdit ? 'Edit product' : 'Add product'}</h1>
          <p>Connected to `/api/admin/products` and image upload to `public/uploads`.</p>
        </div>
        <Link className="btn btn-outline-secondary" to="/admin/products">
          Back to list
        </Link>
      </div>

      {error ? <div className="alert alert-danger">{error}</div> : null}

      <form onSubmit={handleSubmit}>
        <div className="admin-form-grid">
          <div className="admin-panel">
            <div className="admin-panel-body vstack gap-3">
              <div>
                <label className="form-label" htmlFor="name">
                  Product name
                </label>
                <input
                  id="name"
                  name="name"
                  className="form-control"
                  value={form.name}
                  onChange={updateField}
                  required
                />
              </div>

              <div>
                <label className="form-label" htmlFor="description">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  className="form-control"
                  rows={4}
                  value={form.description}
                  onChange={updateField}
                />
              </div>

              <div className="row g-3">
                <div className="col-md-8">
                  <label className="form-label" htmlFor="categoryId">
                    Category
                  </label>
                  <select
                    id="categoryId"
                    name="categoryId"
                    className="form-select"
                    value={form.categoryId}
                    onChange={updateField}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4 d-flex align-items-end">
                  <div className="form-check">
                    <input
                      id="active"
                      name="active"
                      type="checkbox"
                      className="form-check-input"
                      checked={form.active}
                      onChange={updateField}
                    />
                    <label className="form-check-label" htmlFor="active">
                      Visible in store
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <label className="form-label mb-0">Variants (weight / price / stock)</label>
                  <button type="button" className="btn btn-sm btn-outline-secondary" onClick={addVariantRow}>
                    Add variant
                  </button>
                </div>
                {form.variants.map((variant, index) => (
                  <div className="admin-variant-row" key={`${variant.id || 'new'}-${index}`}>
                    <div>
                      <label className="form-label">Weight</label>
                      <input
                        className="form-control"
                        placeholder="250g"
                        value={variant.weightLabel}
                        onChange={(event) => updateVariant(index, 'weightLabel', event.target.value)}
                      />
                    </div>
                    <div>
                      <label className="form-label">Price</label>
                      <input
                        className="form-control"
                        type="number"
                        min="0"
                        step="0.01"
                        value={variant.price}
                        onChange={(event) => updateVariant(index, 'price', event.target.value)}
                      />
                    </div>
                    <div>
                      <label className="form-label">Stock</label>
                      <input
                        className="form-control"
                        type="number"
                        min="0"
                        step="1"
                        value={variant.stock}
                        onChange={(event) => updateVariant(index, 'stock', event.target.value)}
                      />
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline-danger"
                      disabled={form.variants.length <= 1}
                      onClick={() => removeVariantRow(index)}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <button className="btn btn-sk-primary" type="submit" disabled={saving || !canSave}>
                {saving ? 'Saving…' : isEdit ? 'Update product' : 'Create product'}
              </button>
            </div>
          </div>

          <div className="admin-panel">
            <div className="admin-panel-body">
              <h2 className="h6 mb-3">Product image</h2>
              <div className="admin-image-preview mb-3">
                {previewUrl ? <img src={previewUrl} alt="Product preview" /> : 'No image selected'}
              </div>
              <label className="form-label" htmlFor="image">
                Upload jpg / png / webp (max 8MB)
              </label>
              <input
                id="image"
                type="file"
                className="form-control"
                accept="image/png,image/jpeg,image/webp"
                onChange={onImageChange}
              />
              <p className="small text-muted mt-2 mb-0">
                Files are saved in backend <code>public/uploads</code> and served from{' '}
                <code>/uploads/…</code>
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

export default AdminProductForm;
