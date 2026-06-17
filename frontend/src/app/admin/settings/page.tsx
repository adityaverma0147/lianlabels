"use client";

import { useState, useEffect } from 'react';
import styles from './settings.module.css';

interface HeroImage {
  id: number;
  imageUrl: string;
  title: string;
  subtitle: string;
  linkUrl: string;
  displayOrder: number;
  active: boolean;
}

interface SiteSettings {
  contactEmail: string;
  contactPhone: string;
  address: string;
  instagramUrl: string;
  facebookUrl: string;
}

export default function AdminSettings() {
  const [heroImages, setHeroImages] = useState<HeroImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // New Image State
  const [newImage, setNewImage] = useState({
    imageUrl: '',
    title: '',
    subtitle: '',
    linkUrl: '',
    displayOrder: 0,
    active: true
  });

  const fetchImages = async () => {
    try {
      const response = await fetch('/api/admin/hero-images');
      if (response.ok) {
        setHeroImages(await response.json());
      }
    } catch (e) {
      console.error("Failed to fetch hero images", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/hero-images').then(r => r.ok ? r.json() : []),
      fetch('/api/admin/settings').then(r => r.ok ? r.json() : null)
    ]).then(([images, settings]) => {
      setHeroImages(images);
      setSiteSettings(settings || {
        contactEmail: '',
        contactPhone: '',
        address: '',
        instagramUrl: '',
        facebookUrl: ''
      });
    }).finally(() => setLoading(false));
  }, []);

  const handleSettingsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!siteSettings) return;
    setSiteSettings({ ...siteSettings, [e.target.name]: e.target.value });
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(siteSettings)
      });
      if (res.ok) {
        setMessage({ type: 'success', text: 'Settings updated successfully!' });
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      } else throw new Error();
    } catch {
      setMessage({ type: 'error', text: 'Failed to save settings.' });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/admin/hero-images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newImage)
      });
      if (response.ok) {
        fetchImages();
        setNewImage({ imageUrl: '', title: '', subtitle: '', linkUrl: '', displayOrder: 0, active: true });
      }
    } catch (e) {
      console.error("Error creating image", e);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure?")) return;
    try {
      const response = await fetch(`/api/admin/hero-images/${id}`, { method: 'DELETE' });
      if (response.ok) fetchImages();
    } catch (e) {
      console.error("Error deleting", e);
    }
  };

  return (
    <div>
      <h1 className={styles.title}>Store Settings</h1>
      
      {message.text && (
        <div className={`${styles.message} ${message.type === 'success' ? styles.messageSuccess : styles.messageError}`}>
          {message.text}
        </div>
      )}

      {siteSettings && (
        <form onSubmit={handleSaveSettings}>
          <section className={styles.section}>
            <h2>Contact & Socials</h2>
            <p className={styles.description}>Manage global store information.</p>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              <div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Contact Email</label>
                  <input type="email" name="contactEmail" value={siteSettings.contactEmail || ''} onChange={handleSettingsChange} className={styles.input} />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Contact Phone</label>
                  <input type="text" name="contactPhone" value={siteSettings.contactPhone || ''} onChange={handleSettingsChange} className={styles.input} />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Store Address</label>
                  <textarea name="address" value={siteSettings.address || ''} onChange={handleSettingsChange} className={styles.input} rows={3} />
                </div>
              </div>

              <div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Instagram URL</label>
                  <input type="url" name="instagramUrl" value={siteSettings.instagramUrl || ''} onChange={handleSettingsChange} className={styles.input} />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Facebook URL</label>
                  <input type="url" name="facebookUrl" value={siteSettings.facebookUrl || ''} onChange={handleSettingsChange} className={styles.input} />
                </div>
              </div>
            </div>

            <button type="submit" className={styles.btnPrimary} disabled={savingSettings}>
              {savingSettings ? 'Saving...' : 'Save Settings'}
            </button>
          </section>
        </form>
      )}

      <section className={styles.section}>
        <h2>Hero Slider Images</h2>
        <p className={styles.description}>Manage the images shown on the homepage slider.</p>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Preview</th>
                  <th>Title</th>
                  <th>Order</th>
                  <th>Active</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {heroImages.map(img => (
                  <tr key={img.id}>
                    <td><img src={img.imageUrl} alt="preview" className={styles.previewImg} /></td>
                    <td>{img.title}</td>
                    <td>{img.displayOrder}</td>
                    <td>{img.active ? 'Yes' : 'No'}</td>
                    <td>
                      <button className={styles.btnDanger} onClick={() => handleDelete(img.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className={styles.addForm}>
          <h3>Add New Hero Image</h3>
          <form onSubmit={handleAdd} className={styles.formGrid}>
            <input 
              type="text" 
              placeholder="Image URL (/images/hero/...)" 
              value={newImage.imageUrl} 
              onChange={e => setNewImage({...newImage, imageUrl: e.target.value})} 
              required
            />
            <input 
              type="text" 
              placeholder="Title" 
              value={newImage.title} 
              onChange={e => setNewImage({...newImage, title: e.target.value})} 
              required
            />
            <input 
              type="text" 
              placeholder="Subtitle" 
              value={newImage.subtitle} 
              onChange={e => setNewImage({...newImage, subtitle: e.target.value})} 
              required
            />
            <input 
              type="text" 
              placeholder="Link URL (/collections/...)" 
              value={newImage.linkUrl} 
              onChange={e => setNewImage({...newImage, linkUrl: e.target.value})} 
            />
            <input 
              type="number" 
              placeholder="Display Order" 
              value={newImage.displayOrder} 
              onChange={e => setNewImage({...newImage, displayOrder: parseInt(e.target.value)})} 
            />
            <button type="submit" className={styles.btnPrimary}>Add Image</button>
          </form>
        </div>
      </section>
    </div>
  );
}
