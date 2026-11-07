import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  createAddress,
  deleteAddress,
  fetchAddresses,
  fetchProfile,
  updateAddress,
  updateProfile,
} from '../api/client';
import { useAuth } from '../context/AuthContext';

const emptyAddress = {
  fullName: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  pincode: '',
  landmark: '',
  isDefault: true,
};

function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) {
    return 'U';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function Account() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [profile, setProfile] = useState({ name: '', phone: '', email: '' });
  const [addresses, setAddresses] = useState([]);
  const [addressForm, setAddressForm] = useState(emptyAddress);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const initials = useMemo(() => getInitials(profile.name), [profile.name]);
  const addressCountLabel =
    addresses.length === 1 ? '1 address' : `${addresses.length} addresses`;
  const hasAddresses = addresses.length > 0;
  const addressFormVisible = showAddressForm || !hasAddresses || Boolean(editingAddressId);

  async function load() {
    setError('');
    try {
      const [profileData, addressData] = await Promise.all([fetchProfile(), fetchAddresses()]);
      setProfile({
        name: profileData.name || '',
        phone: profileData.phone || '',
        email: profileData.email || '',
      });
      const nextAddresses = addressData || [];
      setAddresses(nextAddresses);
      if (nextAddresses.length === 0) {
        setShowAddressForm(true);
      }
    } catch (err) {
      setError(err.message || 'Could not load account');
    }
  }

  function openNewAddressForm() {
    setEditingAddressId(null);
    setAddressForm(emptyAddress);
    setShowAddressForm(true);
  }

  function closeAddressForm() {
    setEditingAddressId(null);
    setAddressForm(emptyAddress);
    setShowAddressForm(addresses.length === 0);
  }

  useEffect(() => {
    if (isAuthenticated) {
      load();
    }
  }, [isAuthenticated]);

  async function saveProfile(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    try {
      const updated = await updateProfile({
        name: profile.name,
        phone: profile.phone || null,
      });
      setProfile({
        name: updated.name || '',
        phone: updated.phone || '',
        email: updated.email || '',
      });
      setMessage('Profile updated');
    } catch (err) {
      setError(err.message || 'Profile update failed');
    }
  }

  async function saveAddress(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    try {
      const payload = {
        ...addressForm,
        addressLine2: addressForm.addressLine2 || null,
        landmark: addressForm.landmark || null,
        isDefault: Boolean(addressForm.isDefault),
      };
      if (editingAddressId) {
        await updateAddress(editingAddressId, payload);
        setMessage('Address updated');
      } else {
        await createAddress(payload);
        setMessage('Address added');
      }
      setAddressForm(emptyAddress);
      setEditingAddressId(null);
      setShowAddressForm(false);
      await load();
    } catch (err) {
      setError(err.message || 'Address save failed');
    }
  }

  function editAddress(address) {
    setEditingAddressId(address.id);
    setShowAddressForm(true);
    setAddressForm({
      fullName: address.fullName || '',
      phone: address.phone || '',
      addressLine1: address.addressLine1 || '',
      addressLine2: address.addressLine2 || '',
      city: address.city || '',
      state: address.state || '',
      pincode: address.pincode || '',
      landmark: address.landmark || '',
      isDefault: Boolean(address.isDefault),
    });
  }

  async function removeAddress(id) {
    setError('');
    try {
      await deleteAddress(id);
      setMessage('Address deleted');
      await load();
    } catch (err) {
      setError(err.message || 'Delete failed');
    }
  }

  return (
    <div className="account-panel">
      {isAdmin ? (
        <div className="account-page-header">
          <div />
          <Link className="btn btn-sk-primary" to="/admin">
            Open admin panel
          </Link>
        </div>
      ) : null}

      {message ? <div className="alert alert-success account-alert">{message}</div> : null}
      {error ? <div className="alert alert-danger account-alert">{error}</div> : null}

      <article className="account-shell">
        <header className="account-section-head">
          <h1>Personal information</h1>
          <p>Keep your personal information up to date.</p>
        </header>

        <div className="account-profile-banner">
          <div className="account-avatar" aria-hidden="true">
            {initials}
          </div>
          <div>
            <h2>{profile.name || 'Customer'}</h2>
            <p>Customer account</p>
          </div>
        </div>

        <form className="account-form" onSubmit={saveProfile}>
          <div className="account-form-grid">
            <div className="account-field">
              <label htmlFor="account-email">Email address</label>
              <input id="account-email" className="form-control" value={profile.email} disabled />
            </div>
            <div className="account-field">
              <label htmlFor="account-name">Full name</label>
              <input
                id="account-name"
                className="form-control"
                value={profile.name}
                onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))}
                required
              />
            </div>
            <div className="account-field">
              <label htmlFor="account-phone">Phone number</label>
              <input
                id="account-phone"
                className="form-control"
                value={profile.phone}
                onChange={(event) => setProfile((current) => ({ ...current, phone: event.target.value }))}
                placeholder="Enter phone number"
              />
            </div>
          </div>
          <div className="account-actions account-actions-end">
            <button className="btn btn-sk-primary" type="submit">
              Save changes
            </button>
          </div>
        </form>

        <div className="account-divider" />

        <header className="account-section-head account-section-head-row">
          <div>
            <h2>{editingAddressId ? 'Edit delivery address' : 'Delivery addresses'}</h2>
            <p>Manage the addresses used for your orders.</p>
          </div>
          {hasAddresses && !addressFormVisible ? (
            <button type="button" className="btn btn-sk-primary" onClick={openNewAddressForm}>
              Add new address
            </button>
          ) : null}
        </header>

        {addressFormVisible ? (
          <form className="account-form" onSubmit={saveAddress}>
            <div className="account-form-grid">
              <div className="account-field">
                <label htmlFor="address-full-name">Full name</label>
                <input
                  id="address-full-name"
                  className="form-control"
                  value={addressForm.fullName}
                  onChange={(event) =>
                    setAddressForm((current) => ({ ...current, fullName: event.target.value }))
                  }
                  placeholder="Enter full name"
                  required
                />
              </div>
              <div className="account-field">
                <label htmlFor="address-phone">Phone</label>
                <input
                  id="address-phone"
                  className="form-control"
                  value={addressForm.phone}
                  onChange={(event) =>
                    setAddressForm((current) => ({ ...current, phone: event.target.value }))
                  }
                  placeholder="Enter phone number"
                  required
                />
              </div>
              <div className="account-field account-field-full">
                <label htmlFor="address-line-1">Address line 1</label>
                <input
                  id="address-line-1"
                  className="form-control"
                  value={addressForm.addressLine1}
                  onChange={(event) =>
                    setAddressForm((current) => ({ ...current, addressLine1: event.target.value }))
                  }
                  placeholder="House / Flat / Street"
                  required
                />
              </div>
              <div className="account-field account-field-full">
                <label htmlFor="address-line-2">Address line 2</label>
                <input
                  id="address-line-2"
                  className="form-control"
                  value={addressForm.addressLine2}
                  onChange={(event) =>
                    setAddressForm((current) => ({ ...current, addressLine2: event.target.value }))
                  }
                  placeholder="Area / Locality"
                />
              </div>
              <div className="account-field">
                <label htmlFor="address-city">City</label>
                <input
                  id="address-city"
                  className="form-control"
                  value={addressForm.city}
                  onChange={(event) =>
                    setAddressForm((current) => ({ ...current, city: event.target.value }))
                  }
                  placeholder="City"
                  required
                />
              </div>
              <div className="account-field">
                <label htmlFor="address-state">State</label>
                <input
                  id="address-state"
                  className="form-control"
                  value={addressForm.state}
                  onChange={(event) =>
                    setAddressForm((current) => ({ ...current, state: event.target.value }))
                  }
                  placeholder="State"
                  required
                />
              </div>
              <div className="account-field">
                <label htmlFor="address-pincode">Pincode</label>
                <input
                  id="address-pincode"
                  className="form-control"
                  value={addressForm.pincode}
                  onChange={(event) =>
                    setAddressForm((current) => ({ ...current, pincode: event.target.value }))
                  }
                  placeholder="6-digit pincode"
                  required
                  pattern="[1-9][0-9]{5}"
                  title="Enter a valid 6-digit pincode"
                />
              </div>
              <div className="account-field">
                <label htmlFor="address-landmark">Landmark</label>
                <input
                  id="address-landmark"
                  className="form-control"
                  value={addressForm.landmark}
                  onChange={(event) =>
                    setAddressForm((current) => ({ ...current, landmark: event.target.value }))
                  }
                  placeholder="Optional"
                />
              </div>
              <div className="account-field account-field-full">
                <div className="account-check">
                  <input
                    id="isDefault"
                    type="checkbox"
                    checked={addressForm.isDefault}
                    onChange={(event) =>
                      setAddressForm((current) => ({
                        ...current,
                        isDefault: event.target.checked,
                      }))
                    }
                  />
                  <label htmlFor="isDefault">Set as default delivery address</label>
                </div>
              </div>
            </div>

            <div className="account-actions account-actions-end">
              <button className="btn btn-sk-primary" type="submit">
                {editingAddressId ? 'Update address' : 'Save address'}
              </button>
              {hasAddresses ? (
                <button type="button" className="btn btn-sk-outline" onClick={closeAddressForm}>
                  Cancel
                </button>
              ) : null}
            </div>
          </form>
        ) : null}

        {hasAddresses ? (
          <div className="account-saved">
            <div className="account-saved-title">
              <h3>Saved addresses</h3>
              <span className="account-count-pill">{addressCountLabel}</span>
            </div>
            <div className="account-address-list">
              {addresses.map((address) => (
                <div key={address.id} className="account-address-item">
                  <div className="account-address-info">
                    <div className="account-address-name-row">
                      <strong>{address.fullName}</strong>
                      {address.isDefault ? <span className="account-badge">DEFAULT</span> : null}
                    </div>
                    <div className="account-address-meta">
                      {address.addressLine1}
                      {address.addressLine2 ? (
                        <>
                          <br />
                          {address.addressLine2}
                        </>
                      ) : null}
                      <br />
                      {address.city}, {address.state} {address.pincode}
                      <br />
                      {address.phone}
                      {address.landmark ? (
                        <>
                          <br />
                          Landmark: {address.landmark}
                        </>
                      ) : null}
                    </div>
                  </div>
                  <div className="account-address-actions">
                    <button
                      type="button"
                      className="btn btn-sm btn-sk-outline"
                      onClick={() => editAddress(address)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="account-delete-btn"
                      onClick={() => removeAddress(address.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </article>
    </div>
  );
}

export default Account;
