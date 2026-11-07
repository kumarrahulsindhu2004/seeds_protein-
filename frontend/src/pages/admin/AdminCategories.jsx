import { useEffect, useState } from 'react';
import {
  adminCreateCategory,
  adminDeleteCategory,
  adminFetchCategories,
  adminUpdateCategory,
  adminUploadImage,
  resolveMediaUrl,
} from '../../api/client';

const emptyForm = { name: '', description: '', imageUrl: '' };
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/jpg', 'image/x-png', 'image/pjpeg']);

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await adminFetchCategories();
      setCategories(data || []);
    } catch (err) {
      setError(err.message || 'Could not load categories');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function startEdit(category) {
    setEditingId(category.id);
    setImageFile(null);
    setImagePreview(resolveMediaUrl(category.imageUrl) || '');
    setForm({
      name: category.name || '',
      description: category.description || '',
      imageUrl: category.imageUrl || '',
    });
    setSuccess('');
    setError('');
  }

  function resetForm() {
    setEditingId(null);
    setImageFile(null);
    setImagePreview('');
    setForm(emptyForm);
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0] || null;
    if (!file) {
      setImageFile(null);
      setImagePreview(resolveMediaUrl(form.imageUrl) || '');
      return;
    }
    const extension = file.name.split('.').pop()?.toLowerCase();
    const extensionAllowed = ['jpg', 'jpeg', 'png', 'webp'].includes(extension);
    if (!extensionAllowed || (file.type && !ALLOWED_IMAGE_TYPES.has(file.type))) {
      event.target.value = '';
      setImageFile(null);
      setImagePreview(resolveMediaUrl(form.imageUrl) || '');
      setError('Use a jpg, png, or webp image');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      event.target.value = '';
      setImageFile(null);
      setImagePreview(resolveMediaUrl(form.imageUrl) || '');
      setError('Image must be 8MB or smaller');
      return;
    }
    setError('');
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleDelete(category) {
    const confirmed = window.confirm(`Delete “${category.name}”? This cannot be undone.`);
    if (!confirmed) {
      return;
    }
    setDeletingId(category.id);
    setError('');
    setSuccess('');
    try {
      await adminDeleteCategory(category.id);
      if (editingId === category.id) {
        resetForm();
      }
      setSuccess(`${category.name} deleted`);
      await load();
    } catch (err) {
      setError(err.message || 'Could not delete category');
    } finally {
      setDeletingId(null);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      let imageUrl = form.imageUrl || null;
      if (imageFile) {
        const uploaded = await adminUploadImage(imageFile);
        imageUrl = uploaded.imageUrl;
      }
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        imageUrl,
      };
      if (editingId) {
        await adminUpdateCategory(editingId, payload);
        setSuccess('Category updated');
      } else {
        await adminCreateCategory(payload);
        setSuccess('Category created');
      }
      resetForm();
      await load();
    } catch (err) {
      setError(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {success ? <div className="alert alert-success">{success}</div> : null}

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="admin-panel">
            <div className="admin-panel-body">
              <h2 className="h5 mb-3">{editingId ? 'Edit category' : 'Add category'}</h2>
              <form className="vstack gap-3" onSubmit={handleSubmit}>
                <div>
                  <label className="form-label" htmlFor="categoryName">
                    Name
                  </label>
                  <input
                    id="categoryName"
                    className="form-control"
                    value={form.name}
                    onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                    required
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="categoryDescription">
                    Description
                  </label>
                  <textarea
                    id="categoryDescription"
                    className="form-control"
                    rows={3}
                    value={form.description}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, description: event.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="categoryImage">
                    Category image
                  </label>
                  <input
                    id="categoryImage"
                    className="form-control"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    onChange={handleImageChange}
                  />
                  <div className="form-text">JPG, PNG, or WEBP. Maximum 8MB.</div>
                  {imagePreview ? (
                    <img className="admin-category-preview" src={imagePreview} alt="" />
                  ) : null}
                </div>
                <div className="d-flex gap-2">
                  <button className="btn btn-sk-primary" type="submit" disabled={saving}>
                    {saving ? 'Saving…' : editingId ? 'Update' : 'Create'}
                  </button>
                  {editingId ? (
                    <button className="btn btn-outline-secondary" type="button" onClick={resetForm}>
                      Cancel
                    </button>
                  ) : null}
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="admin-panel">
            <div className="admin-panel-body">
              <h2 className="h5 mb-3">All categories</h2>
              {loading ? <p className="text-muted mb-0">Loading…</p> : null}
              {!loading ? (
                <div className="table-responsive">
                  <table className="table admin-table">
                    <thead>
                      <tr>
                        <th>Image</th>
                        <th>Name</th>
                        <th>Description</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {categories.map((category) => (
                        <tr key={category.id}>
                          <td>
                            {category.imageUrl ? (
                              <img
                                className="admin-category-thumb"
                                src={resolveMediaUrl(category.imageUrl)}
                                alt=""
                              />
                            ) : (
                              <span className="text-muted small">No image</span>
                            )}
                          </td>
                          <td>{category.name}</td>
                          <td>{category.description || '—'}</td>
                          <td className="text-end">
                            <div className="admin-actions justify-content-end">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary"
                                onClick={() => startEdit(category)}
                                disabled={deletingId === category.id}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => handleDelete(category)}
                                disabled={deletingId === category.id}
                              >
                                {deletingId === category.id ? 'Deleting…' : 'Delete'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminCategories;
