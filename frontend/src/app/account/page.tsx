"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import styles from './page.module.css';

interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  profileImageUrl?: string;
  gender?: string;
}

interface Address {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
  addressType: string;
}

interface ProductVariant {
  product: { imageUrl: string };
}

interface OrderItem {
  productName: string;
  sku: string;
  size?: string;
  productVariant?: ProductVariant;
}

interface Order {
  id: number;
  orderNumber: string;
  status: string;
  grandTotal: number;
  createdAt: string;
  orderItems?: OrderItem[];
}

export default function Account() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [orderFilterStatus, setOrderFilterStatus] = useState('ALL');

  useEffect(() => {
    if (isSidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isSidebarOpen]);

  const filteredOrders = orders.filter(order => orderFilterStatus === 'ALL' || order.status === orderFilterStatus);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [uploadError, setUploadError] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  // Profile Edit State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState<any>({});

  // Address Edit State
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<number | null>(null);
  const [addressError, setAddressError] = useState('');
  const [addressForm, setAddressForm] = useState<Partial<Address>>({
    addressType: 'HOME', country: 'India'
  });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const res = await fetch('/api/users/me', { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setUser(data);
          setProfileForm({
            firstName: data.firstName || '',
            lastName: data.lastName || '',
            phoneNumber: data.phoneNumber || '',
            gender: data.gender || '',
            profileImageUrl: data.profileImageUrl || ''
          });
        } else {
          router.push('/login');
        }
      } catch (e) {
        console.error("Failed to fetch user data", e);
        router.push('/login');
      }
    };

    const rolesStr = localStorage.getItem('userRoles');
    if (rolesStr && rolesStr.includes('ROLE_ADMIN')) {
      setIsAdmin(true);
    }

    const fetchOrders = async () => {
      try {
        const res = await fetch('/api/orders?page=0&size=10', { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setOrders(data.content || []);
        }
      } catch {
        // Silently fail if orders endpoint is not available
      }
    };

    const fetchAddresses = async () => {
      try {
        const res = await fetch('/api/addresses', { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setAddresses(data);
        }
      } catch { }
    };

    Promise.all([fetchUserData(), fetchOrders(), fetchAddresses()]).then(() => setLoading(false));
  }, [router]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {}
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRoles');
    router.push('/login');
  };
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    
    // Cloudinary supports 5MB limits easily before compression
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Please upload an image under 5MB.");
      return;
    }
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setUploadError("Only JPEG, PNG, and WebP images are allowed.");
      return;
    }
    setUploadError('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/users/profile-image', {
        method: 'POST',
        credentials: 'include',
        body: formData
      });
      if (res.ok) {
        const data = await res.json();
        setUser(prev => prev ? { ...prev, profileImageUrl: data.url + '?t=' + new Date().getTime() } : null);
      } else {
        const err = await res.json();
        setUploadError(err.error || "Failed to upload image");
      }
    } catch (e) {
      setUploadError("Network error during upload");
    }
  };


  const handleProfileSubmit = async () => {
    try {
      const parts = (profileForm.fullName || `${profileForm.firstName} ${profileForm.lastName}`).split(' ');
      const newFirstName = parts[0] || '';
      const newLastName = parts.slice(1).join(' ') || '';

      const res = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          ...profileForm,
          firstName: newFirstName,
          lastName: newLastName
        })
      });
      if (res.ok) {
        const updated = await res.json();
        setUser(updated);
        setIsEditingProfile(false);
      }
    } catch (e) {
      console.error("Failed to save profile", e);
    }
  };

  const handleAddressSubmit = async () => {
    setAddressError('');
    if (!addressForm.firstName || !addressForm.lastName || !addressForm.phone || !addressForm.addressLine1 || !addressForm.city || !addressForm.state || !addressForm.postalCode || !addressForm.email) {
      setAddressError('Please fill in all required fields including Email.');
      return;
    }

    const payload = {
      ...addressForm,
      country: addressForm.country || 'India',
      isDefault: addressForm.isDefault || false
    };

    try {
      if (editingAddressId) {
        const res = await fetch(`/api/addresses/${editingAddressId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const updatedAddr = await res.json();
          setAddresses(addresses.map(a => a.id === editingAddressId ? updatedAddr : a));
          setIsAddingAddress(false);
          setEditingAddressId(null);
          setAddressForm({ addressType: 'HOME', country: 'India' });
        } else {
          const errData = await res.json().catch(() => ({}));
          console.error("Backend error:", errData);
          if (errData.errors && errData.errors.length > 0) {
            setAddressError(errData.errors[0]);
          } else {
            setAddressError(errData.message || JSON.stringify(errData) || 'Failed to save address.');
          }
        }
      } else {
        const res = await fetch('/api/addresses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const newAddr = await res.json();
          setAddresses([...addresses, newAddr]);
          setIsAddingAddress(false);
          setAddressForm({ addressType: 'HOME', country: 'India' });
        } else {
          const errData = await res.json().catch(() => ({}));
          console.error("Backend error:", errData);
          if (errData.errors && errData.errors.length > 0) {
            setAddressError(errData.errors[0]);
          } else {
            setAddressError(errData.message || JSON.stringify(errData) || 'Failed to add address.');
          }
        }
      }
    } catch (e) {
      console.error("Failed to save address", e);
      setAddressError('An unexpected error occurred. Please try again.');
    }
  };

  const handleEditClick = (addr: Address) => {
    setAddressForm(addr);
    setEditingAddressId(addr.id);
    setAddressError('');
    setIsAddingAddress(true);
  };

  const handleDeleteAddress = async (id: number) => {
    try {
      await fetch(`/api/addresses/${id}`, { method: 'DELETE', credentials: 'include' });
      setAddresses(addresses.filter(a => a.id !== id));
    } catch (e) { }
  };

  if (loading) {
    return <div className={styles.loadingContainer}><div className={styles.spinner}></div></div>;
  }

  if (!user) return null;

  return (
    <div className={`${styles.container || ""} container`}>
      <h1 className={styles.pageTitle}>Account</h1>
      <p className={styles.pageSubtitle}>{user.firstName} {user.lastName}</p>
      
      <div className={styles.dashboard}>
        <button className={styles.mobileToggleBtn} onClick={() => setIsSidebarOpen(true)}>
          <Menu size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
          SHOW PROFILE MENU
        </button>

        {isSidebarOpen && <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 999 }} onClick={() => setIsSidebarOpen(false)} />}

        <aside className={`${styles.sidebar} ${isSidebarOpen ? styles.open : ''}`}>
          <button onClick={() => setIsSidebarOpen(false)} className={styles.closeDrawerBtn}>
            <X size={24} />
          </button>
          
          <button 
            className={`${styles.navItem} ${activeTab === 'overview' ? styles.active : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>

          <div className={styles.navSection}>
            <p className={styles.navSectionTitle}>ORDERS</p>
            <button 
              className={`${styles.navSubItem} ${activeTab === 'orders' ? styles.active : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              Orders & Returns
            </button>
          </div>

          <div className={styles.navSection}>
            <p className={styles.navSectionTitle}>ACCOUNT</p>
            <button className={`${styles.navSubItem} ${activeTab === 'profile' ? styles.active : ''}`} onClick={() => setActiveTab('profile')}>Profile</button>
            <button className={`${styles.navSubItem} ${activeTab === 'saved-cards' ? styles.active : ''}`} onClick={() => setActiveTab('saved-cards')}>Saved Cards</button>
            <button className={`${styles.navSubItem} ${activeTab === 'saved-upi' ? styles.active : ''}`} onClick={() => setActiveTab('saved-upi')}>Saved UPI</button>
            <button className={`${styles.navSubItem} ${activeTab === 'saved-wallets' ? styles.active : ''}`} onClick={() => setActiveTab('saved-wallets')}>Saved Wallets/BNPL</button>
            <button className={`${styles.navSubItem} ${activeTab === 'addresses' ? styles.active : ''}`} onClick={() => setActiveTab('addresses')}>Addresses</button>
            <button className={`${styles.navSubItem} ${activeTab === 'delete-account' ? styles.active : ''}`} onClick={() => setActiveTab('delete-account')}>Delete Account</button>
          </div>

          <div className={styles.navSection}>
            <p className={styles.navSectionTitle}>LEGAL</p>
            <Link href="/terms" className={styles.navSubItem} style={{textDecoration: 'none', display: 'block'}}>Terms of Use</Link>
            <Link href="/privacy" className={styles.navSubItem} style={{textDecoration: 'none', display: 'block'}}>Privacy Center</Link>
          </div>
        </aside>

        <main className={styles.mainContent}>
          
          {activeTab === 'overview' && (
            <div className={styles.overviewContainer}>
              <div className={styles.profileHeader}>
                <div className={styles.profileAvatarWrapper}>
                  <div className={styles.avatarLarge}>
                    {user.profileImageUrl ? (
                      <img src={user.profileImageUrl} alt="Profile" className={styles.avatarImage} />
                    ) : (
                      user.firstName ? user.firstName.charAt(0) : user.email.charAt(0)
                    )}
                  </div>
                  <label className={styles.uploadOverlay}>
                    <span>Upload Image</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                  </label>
                </div>
                {uploadError && <p className={styles.errorText} style={{textAlign: 'center', marginTop: '0.5rem'}}>{uploadError}</p>}
                
                <div className={styles.profileHeaderInfo}>
                  <p className={styles.profileHeaderEmail}>{user.email}</p>
                </div>
                <button className={styles.editProfileBtn} onClick={() => setActiveTab('profile')}>EDIT PROFILE</button>
              </div>

              <div className={styles.gridContainer}>
                <div className={styles.gridCard} onClick={() => setActiveTab('orders')}>
                  <div className={styles.gridIcon}><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg></div>
                  <h3 className={styles.gridTitle}>Orders</h3>
                  <p className={styles.gridDesc}>Check your order status</p>
                </div>
                <Link href="/wishlist" className={styles.gridCard}>
                  <div className={styles.gridIcon}><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg></div>
                  <h3 className={styles.gridTitle}>Collections & Wishlist</h3>
                  <p className={styles.gridDesc}>All your curated product collections</p>
                </Link>
                <div className={styles.gridCard} onClick={() => setActiveTab('saved-cards')}>
                  <div className={styles.gridIcon}><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg></div>
                  <h3 className={styles.gridTitle}>Saved Cards</h3>
                  <p className={styles.gridDesc}>Save your cards for faster checkout</p>
                </div>
                <div className={styles.gridCard} onClick={() => setActiveTab('saved-upi')}>
                  <div className={styles.gridIcon}><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg></div>
                  <h3 className={styles.gridTitle}>Saved UPI</h3>
                  <p className={styles.gridDesc}>View your saved UPI</p>
                </div>
                <div className={styles.gridCard} onClick={() => setActiveTab('saved-wallets')}>
                  <div className={styles.gridIcon}><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"></path><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"></path><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"></path></svg></div>
                  <h3 className={styles.gridTitle}>Wallets/BNPL</h3>
                  <p className={styles.gridDesc}>View your saved Wallets and BNPL</p>
                </div>
                <div className={styles.gridCard} onClick={() => setActiveTab('addresses')}>
                  <div className={styles.gridIcon}><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg></div>
                  <h3 className={styles.gridTitle}>Addresses</h3>
                  <p className={styles.gridDesc}>Save addresses for a hassle-free checkout</p>
                </div>
                <div className={styles.gridCard} onClick={() => setActiveTab('profile')}>
                  <div className={styles.gridIcon}><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg></div>
                  <h3 className={styles.gridTitle}>Profile Details</h3>
                  <p className={styles.gridDesc}>Change your profile details</p>
                </div>
              </div>

              {isAdmin && (
                <Link href="/admin" style={{ display: 'block', textAlign: 'center', margin: '2rem 0', background: '#8b0000', color: '#fff', padding: '1rem', borderRadius: '4px', textDecoration: 'none', fontWeight: 'bold', fontSize: '1.1rem', letterSpacing: '1px' }}>
                  GO TO ADMIN DASHBOARD
                </Link>
              )}
              
              <button className={styles.logoutBtn} onClick={handleLogout}>LOGOUT</button>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className={styles.profileDetailsCard}>
              <h2 className={styles.profileDetailsTitle}>Profile Details</h2>
              
              {!isEditingProfile ? (
                <>
                  <div className={styles.profileRow}>
                    <div className={styles.profileLabel}>Full Name</div>
                    <div className={styles.profileValue}>{user.firstName} {user.lastName}</div>
                  </div>
                  <div className={styles.profileRow}>
                    <div className={styles.profileLabel}>Mobile Number</div>
                    <div className={styles.profileValue}>{user.phoneNumber || '- not added -'}</div>
                  </div>
                  <div className={styles.profileRow}>
                    <div className={styles.profileLabel}>Email ID</div>
                    <div className={styles.profileValue}>{user.email}</div>
                  </div>
                  <div className={styles.profileRow}>
                    <div className={styles.profileLabel}>Gender</div>
                    <div className={styles.profileValue}>{user.gender || '- not added -'}</div>
                  </div>
                  
                  <button className={styles.profileEditBtn} onClick={() => {
                    setProfileForm({
                      ...profileForm,
                      fullName: `${user.firstName || ''} ${user.lastName || ''}`.trim()
                    });
                    setIsEditingProfile(true);
                  }}>EDIT</button>
                </>
              ) : (
                <div>
                  <h2 className={styles.profileDetailsTitle}>Edit Details</h2>
                  
                  <div className={styles.editSection}>
                    <div>
                      <div className={styles.editSectionLabel}>Mobile Number*</div>
                      <div className={styles.editSectionValue}>
                        <input 
                          type="text" 
                          value={profileForm.phoneNumber} 
                          onChange={e => setProfileForm({...profileForm, phoneNumber: e.target.value})} 
                          style={{border: 'none', outline: 'none', fontWeight: 'bold'}}
                        /> 
                        <span className={styles.checkIcon}>✔</span>
                      </div>
                    </div>
                    <button className={styles.changeBtn}>CHANGE</button>
                  </div>

                  <div className={styles.editSection}>
                    <div>
                      <div className={styles.editSectionLabel}>Email</div>
                      <div className={styles.editSectionValue}>{user.email}</div>
                    </div>
                    <button className={styles.changeBtn}>CHANGE</button>
                  </div>

                  <div className={styles.fullWidthInputWrapper}>
                    <div className={styles.editSectionLabel}>Full Name</div>
                    <input 
                      className={styles.fullWidthInput} 
                      value={profileForm.fullName} 
                      onChange={e => setProfileForm({...profileForm, fullName: e.target.value})} 
                    />
                  </div>

                  <div className={styles.genderOptions}>
                    {['Male', 'Female', 'Trans', 'Binary', 'Others'].map(g => (
                      <div 
                        key={g} 
                        className={`${styles.genderOption} ${profileForm.gender === g ? styles.active : ''}`}
                        onClick={() => setProfileForm({...profileForm, gender: g})}
                      >
                        {profileForm.gender === g && <span className={styles.checkIcon}>✔</span>}
                        {g}
                      </div>
                    ))}
                  </div>
                  {profileForm.gender === 'Others' && (
                    <div className={styles.fullWidthInputWrapper}>
                      <input 
                        placeholder="Please specify your gender"
                        className={styles.fullWidthInput} 
                        value={profileForm.customGender || ''} 
                        onChange={e => setProfileForm({...profileForm, gender: 'Others', customGender: e.target.value})} 
                      />
                    </div>
                  )}

                  <div className={styles.profileSaveContainer}>
                    <button className={styles.profileSaveBtn} onClick={handleProfileSubmit}>SAVE DETAILS</button>
                    <button className={styles.profileCancelBtn} onClick={() => setIsEditingProfile(false)}>CANCEL</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'delete-account' && (
            <div className={styles.profileDetailsCard}>
              <h2 className={styles.profileDetailsTitle} style={{color: 'red'}}>Delete Account</h2>
              <p style={{marginBottom: '2rem'}}>Are you sure you want to delete your account? This action cannot be undone.</p>
              <button 
                className={styles.profileSaveBtn} 
                style={{backgroundColor: '#dc2626'}}
                onClick={async () => {
                  if (confirm("Are you absolutely sure you want to delete your account?")) {
                    try {
                      await fetch('/api/users/me', { method: 'DELETE', credentials: 'include' });
                      handleLogout();
                    } catch (e) {}
                  }
                }}
              >
                YES, DELETE MY ACCOUNT
              </button>
            </div>
          )}

          {activeTab === 'addresses' && (
            <div>
              <div className={styles.addressHeader}>
                <h2>Saved Addresses</h2>
                {!isAddingAddress && (
                  <button className={styles.addNewBtn} onClick={() => { setIsAddingAddress(true); setAddressError(''); }}>+ ADD NEW ADDRESS</button>
                )}
              </div>

              {isAddingAddress && (
                <div className={styles.addressForm}>
                  <h3>{editingAddressId ? 'Edit Address' : 'Add New Address'}</h3>
                  <div className={styles.formGrid}>
                    <input className={styles.formInput} placeholder="First Name" value={addressForm.firstName || ''} onChange={e => setAddressForm({...addressForm, firstName: e.target.value})} />
                    <input className={styles.formInput} placeholder="Last Name" value={addressForm.lastName || ''} onChange={e => setAddressForm({...addressForm, lastName: e.target.value})} />
                    <input className={styles.formInput} placeholder="Email" value={addressForm.email || ''} onChange={e => setAddressForm({...addressForm, email: e.target.value})} />
                    <input className={styles.formInput} placeholder="Phone" value={addressForm.phone || ''} onChange={e => setAddressForm({...addressForm, phone: e.target.value})} />
                    <input className={styles.formInput} placeholder="Address Line 1" value={addressForm.addressLine1 || ''} onChange={e => setAddressForm({...addressForm, addressLine1: e.target.value})} />
                    <input className={styles.formInput} placeholder="Address Line 2 (Optional)" value={addressForm.addressLine2 || ''} onChange={e => setAddressForm({...addressForm, addressLine2: e.target.value})} />
                    <input className={styles.formInput} placeholder="City" value={addressForm.city || ''} onChange={e => setAddressForm({...addressForm, city: e.target.value})} />
                    <input className={styles.formInput} placeholder="State" value={addressForm.state || ''} onChange={e => setAddressForm({...addressForm, state: e.target.value})} />
                    <input className={styles.formInput} placeholder="Postal Code" value={addressForm.postalCode || ''} onChange={e => setAddressForm({...addressForm, postalCode: e.target.value})} />
                    <select className={styles.formInput} value={addressForm.addressType || 'HOME'} onChange={e => setAddressForm({...addressForm, addressType: e.target.value})}>
                      <option value="HOME">HOME</option>
                      <option value="OFFICE">OFFICE</option>
                      <option value="OTHER">OTHER</option>
                    </select>
                  </div>
                  <label style={{display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '0.9rem'}}>
                    <input type="checkbox" checked={addressForm.isDefault || false} onChange={e => setAddressForm({...addressForm, isDefault: e.target.checked})} />
                    Make this my default address
                  </label>
                  {addressError && <p style={{ color: 'var(--error-color)', marginBottom: '1rem', fontSize: '0.9rem' }}>{addressError}</p>}
                  <div className={styles.formActions}>
                    <button className={styles.saveBtn} onClick={handleAddressSubmit}>SAVE</button>
                    <button className={styles.cancelBtn} onClick={() => { setIsAddingAddress(false); setEditingAddressId(null); setAddressError(''); }}>CANCEL</button>
                  </div>
                </div>
              )}

              {addresses.filter(a => a.isDefault).length > 0 && (
                <>
                  <div className={styles.addressTypeLabel}>DEFAULT ADDRESS</div>
                  {addresses.filter(a => a.isDefault).map(addr => (
                    <div key={addr.id} className={styles.addressCard}>
                      <div className={styles.addressTop}>
                        <div className={styles.addressName}>{addr.firstName} {addr.lastName}</div>
                        <div className={styles.addressTag}>{addr.addressType}</div>
                      </div>
                      <div className={styles.addressText}>
                        {addr.addressLine1}, {addr.addressLine2 && addr.addressLine2 + ', '} <br/>
                        {addr.city}, {addr.state} - {addr.postalCode} <br/>
                        {addr.country}
                      </div>
                      <div className={styles.addressMobile}>Mobile: {addr.phone}</div>
                      <div className={styles.addressActions}>
                        <button className={styles.addressActionBtn} onClick={() => handleEditClick(addr)}>EDIT</button>
                        <button className={styles.addressActionBtn} onClick={() => handleDeleteAddress(addr.id)}>REMOVE</button>
                      </div>
                    </div>
                  ))}
                </>
              )}

              {addresses.filter(a => !a.isDefault).length > 0 && (
                <>
                  <div className={styles.addressTypeLabel}>OTHER ADDRESSES</div>
                  {addresses.filter(a => !a.isDefault).map(addr => (
                    <div key={addr.id} className={styles.addressCard}>
                      <div className={styles.addressTop}>
                        <div className={styles.addressName}>{addr.firstName} {addr.lastName}</div>
                        <div className={styles.addressTag}>{addr.addressType}</div>
                      </div>
                      <div className={styles.addressText}>
                        {addr.addressLine1}, {addr.addressLine2 && addr.addressLine2 + ', '} <br/>
                        {addr.city}, {addr.state} - {addr.postalCode} <br/>
                        {addr.country}
                      </div>
                      <div className={styles.addressMobile}>Mobile: {addr.phone}</div>
                      <div className={styles.addressActions}>
                        <button className={styles.addressActionBtn} onClick={() => handleEditClick(addr)}>EDIT</button>
                        <button className={styles.addressActionBtn} onClick={() => handleDeleteAddress(addr.id)}>REMOVE</button>
                      </div>
                    </div>
                  ))}
                </>
              )}

              {addresses.length === 0 && !isAddingAddress && (
                <p style={{ color: '#666', marginTop: '2rem' }}>You haven't saved any addresses yet.</p>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div>
              <div className={styles.ordersTopBar}>
                <div>
                  <h2>All orders</h2>
                  <p className={styles.ordersSubText}>from anytime</p>
                </div>
                <div className={styles.ordersControls}>
                  <input type="text" placeholder="Search" className={styles.searchInput} />
                  <div style={{ position: 'relative' }}>
                    <button className={styles.filterBtn} onClick={() => setIsFilterOpen(!isFilterOpen)}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"></path></svg>
                      Filters {orderFilterStatus !== 'ALL' && `(${orderFilterStatus})`}
                    </button>
                    {isFilterOpen && (
                      <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: '0.5rem', background: 'white', border: '1px solid var(--border-color)', borderRadius: '4px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', zIndex: 10, minWidth: '160px' }}>
                        {['ALL', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map(status => (
                          <div 
                            key={status} 
                            onClick={() => { setOrderFilterStatus(status); setIsFilterOpen(false); }}
                            style={{ 
                              padding: '0.75rem 1rem', 
                              cursor: 'pointer', 
                              borderBottom: '1px solid var(--border-color)', 
                              fontWeight: orderFilterStatus === status ? '600' : '400', 
                              background: orderFilterStatus === status ? 'var(--surface-color)' : 'transparent',
                              fontSize: '0.9rem'
                            }}
                          >
                            {status === 'ALL' ? 'All Orders' : status}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {filteredOrders.length > 0 ? (
                filteredOrders.map(order => (
                  <div key={order.id} className={styles.advancedOrderCard}>
                    <div className={styles.orderStatusHeader}>
                      <span className={styles.statusIcon}>📦</span>
                      <span className={styles.statusText}>{order.status}</span>
                      <span className={styles.statusDate}>On {new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>
                    
                    {order.orderItems && order.orderItems.length > 0 ? (
                      order.orderItems.map((item, idx) => (
                        <div key={idx}>
                          <div className={styles.orderItemContent}>
                            {item.productVariant?.product?.imageUrl ? (
                              <img src={item.productVariant.product.imageUrl} alt={item.productName} className={styles.itemImage} />
                            ) : (
                              <div className={styles.itemImage} style={{ background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>No Img</div>
                            )}
                            <div className={styles.itemDetails}>
                              <div className={styles.itemBrand}>BRAND</div>
                              <div className={styles.itemName}>{item.productName}</div>
                              {item.size && <div className={styles.itemSize}>Size: {item.size}</div>}
                              <div className={styles.returnText}>
                                <span className={styles.returnIcon}>⊗</span>
                                Exchange/Return window closed on {new Date(new Date(order.createdAt).getTime() + 14 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                              </div>
                            </div>
                            <Link href={`/order-confirmation/${order.orderNumber}`} className={styles.itemArrow}>›</Link>
                          </div>
                          <div className={styles.orderReviewSection}>
                            <div className={styles.reviewStars}>☆☆☆☆☆</div>
                            <div className={styles.reviewText}>Review & get a chance to <span className={styles.reviewLink}>win MynCash!</span></div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className={styles.orderItemContent}>
                        <div className={styles.itemDetails}>
                          <div className={styles.itemName}>Order #{order.orderNumber} - ₹{order.grandTotal.toFixed(2)}</div>
                          <Link href={`/order-confirmation/${order.orderNumber}`} style={{color: 'var(--accent-blue)', fontSize: '0.9rem'}}>View Details</Link>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                orders.length > 0 && filteredOrders.length === 0 && (
                  <div style={{ marginTop: '2rem', padding: '3rem', textAlign: 'center', background: '#f9f9f9', border: '1px dashed #ccc', borderRadius: '4px' }}>
                    <p>No orders found for this filter.</p>
                  </div>
                )
              )}

              {orders.length === 0 && (
                <div className={styles.emptyOrders}>
                  <div className={styles.emptyOrderIcon}>🛍️</div>
                  <p>You haven't placed any orders yet.</p>
                  <Link href="/collections/all" className={styles.shopBtn}>
                    Start Shopping
                  </Link>
                </div>
              )}
            </div>
          )}

          {activeTab !== 'overview' && activeTab !== 'orders' && activeTab !== 'profile' && activeTab !== 'addresses' && activeTab !== 'delete-account' && (
            <div className={styles.constructionCard}>
              <div className={styles.constructionIcon}>🚧</div>
              <h2>Site Under Construction</h2>
              <p>We will provide this feature soon. Thank you for your patience!</p>
              <button className={styles.backBtn} onClick={() => setActiveTab('overview')}>Back to Overview</button>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
