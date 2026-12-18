
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import { useAuth } from "../context/AuthContext";

import {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
} from "../services/addressService";

import { updateUserProfile } from "../services/authService";

import "./Profile.css";

const emptyAddress = {
  full_name: "",
  phone: "",
  address_line1: "",
  address_line2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "India",
  is_default: false,
};

function Profile() {
  const { user, accessToken } = useAuth();

  // ADDRESS STATES
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyAddress);

  // PROFILE STATES
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);

  const [profileData, setProfileData] = useState({
    username: user?.username || "",
    email: user?.email || "",
  });

  // MESSAGE STATES
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // UPDATE PROFILE DATA WHEN USER LOADS
  useEffect(() => {
    if (user) {
      setProfileData({
        username: user.username || "",
        email: user.email || "",
      });
    }
  }, [user]);

  // LOAD ADDRESSES
  const loadAddresses = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAddresses(accessToken);

      setAddresses(
        Array.isArray(data) ? data : data.results || []
      );
    } catch (err) {
      setError(err.message || "Unable to load addresses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      loadAddresses();
    }
  }, [accessToken]);

  // PROFILE INPUT CHANGE
  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfileData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // UPDATE PROFILE
  const handleProfileSubmit = async (event) => {
    event.preventDefault();

    try {
      setProfileSaving(true);
      setError("");
      setSuccess("");

      const updatedUser = await updateUserProfile(
        profileData,
        accessToken
      );

      setProfileData({
        username: updatedUser.username,
        email: updatedUser.email,
      });

      setSuccess("Profile updated successfully.");
      setEditingProfile(false);

      // Reload to refresh the user information in AuthContext.
      window.location.reload();
    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  // CANCEL PROFILE EDIT
  const cancelProfileEdit = () => {
    setProfileData({
      username: user?.username || "",
      email: user?.email || "",
    });

    setEditingProfile(false);
    setError("");
  };

  // ADDRESS INPUT CHANGE
  const handleChange = (event) => {
    const { name, value, checked, type } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // OPEN ADD ADDRESS FORM
  const openAddForm = () => {
    setEditingId(null);
    setFormData({ ...emptyAddress });
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // OPEN EDIT ADDRESS FORM
  const openEditForm = (address) => {
    setEditingId(address.id);

    setFormData({
      full_name: address.full_name || "",
      phone: address.phone || "",
      address_line1: address.address_line1 || "",
      address_line2: address.address_line2 || "",
      city: address.city || "",
      state: address.state || "",
      postal_code: address.postal_code || "",
      country: address.country || "India",
      is_default: address.is_default || false,
    });

    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // CLOSE ADDRESS FORM
  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ ...emptyAddress });
  };

  // ADD OR UPDATE ADDRESS
  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingId) {
        await updateAddress(
          editingId,
          formData,
          accessToken
        );

        setSuccess("Address updated successfully.");
      } else {
        await addAddress(formData, accessToken);

        setSuccess("Address added successfully.");
      }

      closeForm();
      await loadAddresses();
    } catch (err) {
      setError(err.message || "Unable to save address.");
    } finally {
      setSaving(false);
    }
  };

  // DELETE ADDRESS
  const handleDelete = async (addressId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this address?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await deleteAddress(addressId, accessToken);

      setSuccess("Address deleted successfully.");

      await loadAddresses();
    } catch (err) {
      setError(err.message || "Unable to delete address.");
    }
  };

  // SET DEFAULT ADDRESS
  const handleSetDefault = async (address) => {
    try {
      setError("");
      setSuccess("");

      await updateAddress(
        address.id,
        { is_default: true },
        accessToken
      );

      setSuccess("Default address updated.");

      await loadAddresses();
    } catch (err) {
      setError(err.message || "Unable to update default address.");
    }
  };

  return (
    <>
      <Navbar />

      <main className="profile-page">
        <div className="profile-container">

          {/* PAGE HEADING */}
          <div className="profile-heading">
            <div>
              <p className="profile-eyebrow">MY ACCOUNT</p>

              <h1>My Profile</h1>

              <p>
                Manage your account and delivery addresses.
              </p>
            </div>

            <Link to="/" className="profile-back-link">
              Continue Shopping
            </Link>
          </div>

          {/* ALERT MESSAGES */}
          {error && (
            <div className="profile-alert profile-alert-error">
              {error}
            </div>
          )}

          {success && (
            <div className="profile-alert profile-alert-success">
              {success}
            </div>
          )}

          {/* PROFILE INFORMATION */}
          <section className="profile-info-card">

            <div className="profile-avatar">
              {profileData.username?.charAt(0).toUpperCase() || "U"}
            </div>

            <div className="profile-user-info">

              {!editingProfile ? (
                <>
                  <h2>{profileData.username || "User"}</h2>

                  <p>
                    {profileData.email || "No email available"}
                  </p>

                  <span>Registered Zentro customer</span>

                  <button
                    className="profile-edit-button"
                    onClick={() => {
                      setError("");
                      setSuccess("");
                      setEditingProfile(true);
                    }}
                  >
                    Edit Profile
                  </button>
                </>
              ) : (
                <form
                  onSubmit={handleProfileSubmit}
                  className="profile-edit-form"
                >
                  <h2>Edit Personal Information</h2>

                  <label>Username</label>

                  <input
                    type="text"
                    name="username"
                    value={profileData.username}
                    onChange={handleProfileChange}
                    required
                    minLength={1}
                    maxLength={150}
                  />

                  <label>Email Address</label>

                  <input
                    type="email"
                    name="email"
                    value={profileData.email}
                    onChange={handleProfileChange}
                    required
                  />

                  <div className="profile-form-actions">

                    <button
                      type="submit"
                      className="profile-save-button"
                      disabled={profileSaving}
                    >
                      {profileSaving
                        ? "Saving..."
                        : "Save Changes"}
                    </button>

                    <button
                      type="button"
                      className="profile-cancel-button"
                      onClick={cancelProfileEdit}
                      disabled={profileSaving}
                    >
                      Cancel
                    </button>

                  </div>
                </form>
              )}

            </div>
          </section>

          {/* SAVED ADDRESSES */}
          <section className="profile-address-section">

            <div className="profile-section-heading">

              <div>
                <h2>Saved Addresses</h2>
                <p>Manage your delivery locations.</p>
              </div>

              {!showForm && (
                <button
                  className="profile-add-button"
                  onClick={openAddForm}
                >
                  + Add New Address
                </button>
              )}

            </div>

            {/* ADD / EDIT ADDRESS FORM */}
            {showForm && (
              <form
                className="profile-address-form"
                onSubmit={handleSubmit}
              >
                <h3>
                  {editingId ? "Edit Address" : "Add New Address"}
                </h3>

                <div className="profile-form-grid">

                  <div className="profile-form-group">
                    <label>Full Name *</label>

                    <input
                      name="full_name"
                      value={formData.full_name}
                      onChange={handleChange}
                      required
                      maxLength={150}
                      placeholder="Enter full name"
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>Phone Number *</label>

                    <input
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      maxLength={20}
                      placeholder="Enter phone number"
                    />
                  </div>

                  <div className="profile-form-group full-width">
                    <label>Address Line 1 *</label>

                    <input
                      name="address_line1"
                      value={formData.address_line1}
                      onChange={handleChange}
                      required
                      maxLength={255}
                      placeholder="House number, street"
                    />
                  </div>

                  <div className="profile-form-group full-width">
                    <label>Address Line 2</label>

                    <input
                      name="address_line2"
                      value={formData.address_line2}
                      onChange={handleChange}
                      maxLength={255}
                      placeholder="Apartment, landmark (optional)"
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>City *</label>

                    <input
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      required
                      maxLength={100}
                      placeholder="Enter city"
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>State *</label>

                    <input
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      required
                      maxLength={100}
                      placeholder="Enter state"
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>Postal Code *</label>

                    <input
                      name="postal_code"
                      value={formData.postal_code}
                      onChange={handleChange}
                      required
                      maxLength={15}
                      placeholder="Enter postal code"
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>Country *</label>

                    <input
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                      required
                      maxLength={100}
                    />
                  </div>

                </div>

                <label className="profile-default-checkbox">
                  <input
                    type="checkbox"
                    name="is_default"
                    checked={formData.is_default}
                    onChange={handleChange}
                  />

                  Set as default delivery address
                </label>

                <div className="profile-form-actions">

                  <button
                    type="submit"
                    className="profile-save-button"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingId
                        ? "Update Address"
                        : "Save Address"}
                  </button>

                  <button
                    type="button"
                    className="profile-cancel-button"
                    onClick={closeForm}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                </div>
              </form>
            )}

            {/* ADDRESS LOADING */}
            {loading ? (
              <p className="profile-loading">
                Loading addresses...
              </p>
            ) : addresses.length === 0 ? (
              <div className="profile-empty-address">
                <h3>No saved addresses</h3>

                <p>
                  Add a delivery address to make checkout easier.
                </p>

                {!showForm && (
                  <button
                    className="profile-add-button"
                    onClick={openAddForm}
                  >
                    Add Your First Address
                  </button>
                )}
              </div>
            ) : (

              /* ADDRESS CARDS */
              <div className="profile-address-grid">

                {addresses.map((address) => (
                  <article
                    className="profile-address-card"
                    key={address.id}
                  >

                    <div className="profile-address-card-heading">

                      <h3>{address.full_name}</h3>

                      {address.is_default && (
                        <span className="profile-default-badge">
                          DEFAULT
                        </span>
                      )}

                    </div>

                    <p>{address.phone}</p>

                    <p>{address.address_line1}</p>

                    {address.address_line2 && (
                      <p>{address.address_line2}</p>
                    )}

                    <p>
                      {address.city}, {address.state} - {address.postal_code}
                    </p>

                    <p>{address.country}</p>

                    <div className="profile-address-actions">

                      <button
                        onClick={() => openEditForm(address)}
                      >
                        Edit
                      </button>

                      <button
                        className="profile-delete-button"
                        onClick={() => handleDelete(address.id)}
                      >
                        Delete
                      </button>

                      {!address.is_default && (
                        <button
                          className="profile-default-button"
                          onClick={() => handleSetDefault(address)}
                        >
                          Set Default
                        </button>
                      )}

                    </div>
                  </article>
                ))}

              </div>
            )}

          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default Profile;
