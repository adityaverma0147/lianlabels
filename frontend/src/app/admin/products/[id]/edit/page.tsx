"use client";

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from '../../new/page.module.css';

interface Category { id: number; name: string; }

interface VariantInput {
  id?: number;
  sku: string;
  size: string;
  color: string;
  material: string;
  fitType: string;
  stockQuantity: string;
}

interface Product {
  id: number;
  name: string;
  shortDescription: string;
  description: string;
  basePrice: number;
  discountPrice: number | null;
  discountPercent: number | null;
  categoryName: string;
  categoryId: number;
  brand: string;
  gender: string;
  collection: string;
  imageUrls: string[];
  imageUrl: string;
  published: boolean;
  variants: any[];
}

export default function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  
  const [categories, setCategories] = useState<Category[]>([]);
  
  const [name, setName] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [discountPercent, setDiscountPercent] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [brand, setBrand] = useState('');
  const [gender, setGender] = useState('');
  const [collection, setCollection] = useState('');
  const [published, setPublished] = useState(true);
  
  const [imageUrls, setImageUrls] = useState<string[]>(['']);
  
  const [variants, setVariants] = useState<VariantInput[]>([]);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/products/${id}`).then(r => r.json()),
      fetch('/api/admin/categories', { credentials: 'include' }).then(r => r.json()),
    ])
      .then(([product, cats]: [Product, Category[]]) => {
        setName(product.name || '');
        setShortDescription(product.shortDescription || '');
        setDescription(product.description || '');
        setBasePrice(String(product.basePrice || ''));
        setDiscountPrice(product.discountPrice ? String(product.discountPrice) : '');
        setDiscountPercent(product.discountPercent ? String(product.discountPercent) : '');
        setBrand(product.brand || '');
        setGender(product.gender || '');
        setCollection(product.collection || '');
        setPublished(product.published ?? true);

        if (product.imageUrls && product.imageUrls.length > 0) {
          setImageUrls(product.imageUrls);
        } else if (product.imageUrl) {
          setImageUrls([product.imageUrl]);
        }

        if (product.variants && product.variants.length > 0) {
          setVariants(product.variants.map(v => ({
            id: v.id,
            sku: v.sku || '',
            size: v.size || '',
            color: v.color || '',
            material: v.material || '',
            fitType: v.fitType || '',
            stockQuantity: String(v.stockQuantity || 0)
          })));
        }

        const matched = cats.find(c => c.id === product.categoryId || c.name === product.categoryName);
        if (matched) setCategoryId(String(matched.id));
        setCategories(cats);
      })
      .catch(() => setError('Failed to load product.'))
      .finally(() => setFetching(false));
  }, [id]);

  const [uploadingImages, setUploadingImages] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    setUploadingImages(true);
    setError('');
    
    const formData = new FormData();
    Array.from(e.target.files).forEach(file => {
      formData.append('files', file);
    });

    try {
      const res = await fetch('/api/admin/upload-images?folder=products', {
        method: 'POST',
        credentials: 'include',
        body: formData
      });
      
      if (res.ok) {
        const data = await res.json();
        const currentUrls = imageUrls.filter(url => url.trim() !== '');
        setImageUrls([...currentUrls, ...data.urls]);
      } else {
        const err = await res.json();
        setError(err.error || "Failed to upload images");
      }
    } catch (err) {
      setError("Network error during upload");
    } finally {
      setUploadingImages(false);
      e.target.value = '';
    }
  };

  const removeImageUrl = async (index: number) => {
    const urlToRemove = imageUrls[index];
    
    if (urlToRemove.includes('res.cloudinary.com')) {
      try {
        await fetch(`/api/admin/delete-image?url=${encodeURIComponent(urlToRemove)}`, {
          method: 'DELETE',
          credentials: 'include'
        });
      } catch (err) {
        console.error("Failed to delete image from Cloudinary");
      }
    }

    const newUrls = imageUrls.filter((_, i) => i !== index);
    setImageUrls(newUrls);
  };

  const addVariant = () => {
    setVariants([...variants, { sku: '', size: '', color: '', material: '', fitType: '', stockQuantity: '0' }]);
  };

  const updateVariant = (index: number, field: keyof VariantInput, value: string) => {
    const newVariants = [...variants];
    newVariants[index] = { ...newVariants[index], [field]: value };
    setVariants(newVariants);
  };

  const removeVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        name,
        shortDescription,
        description,
        basePrice: parseFloat(basePrice),
        discountPrice: discountPrice ? parseFloat(discountPrice) : null,
        discountPercent: discountPercent ? parseInt(discountPercent, 10) : null,
        categoryId: categoryId ? parseInt(categoryId) : undefined,
        brand,
        gender,
        collection,
        published,
        imageUrls: imageUrls.filter(url => url.trim() !== ''),
        variants: variants.map(v => ({
          ...v,
          stockQuantity: parseInt(v.stockQuantity || '0', 10)
        })),
      };

      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        router.push('/admin/products');
      } else {
        const data = await res.json();
        setError(data.error || data.message || 'Failed to update product.');
      }
    } catch {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div style={{ padding: '2rem' }}>Loading product...</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', paddingBottom: '4rem' }}>
      <h1 className={styles.pageTitle}>Edit Product #{id}</h1>
      <form onSubmit={handleSubmit} className={styles.form}>
        {error && <p className={styles.error}>{error}</p>}
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className={styles.formGroup}>
            <label>Name *</label>
            <input value={name} onChange={e => setName(e.target.value)} required className={styles.input} />
          </div>
          <div className={styles.formGroup}>
            <label>Category</label>
            <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className={styles.input}>
              <option value="">Select a category</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.formGroup}>
          <label>Short Description</label>
          <input value={shortDescription} onChange={e => setShortDescription(e.target.value)} className={styles.input} />
        </div>

        <div className={styles.formGroup}>
          <label>Full Description</label>
          <textarea value={description} onChange={e => setDescription(e.target.value)} className={styles.input} rows={4} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
          <div className={styles.formGroup}>
            <label>Base Price *</label>
            <input type="number" step="0.01" min="0.01" value={basePrice} onChange={e => setBasePrice(e.target.value)} required className={styles.input} />
          </div>
          <div className={styles.formGroup}>
            <label>Discount Price</label>
            <input type="number" step="0.01" min="0" value={discountPrice} onChange={e => setDiscountPrice(e.target.value)} className={styles.input} />
          </div>
          <div className={styles.formGroup}>
            <label>Discount %</label>
            <input type="number" min="0" max="100" value={discountPercent} onChange={e => setDiscountPercent(e.target.value)} className={styles.input} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
          <div className={styles.formGroup}>
            <label>Brand</label>
            <input value={brand} onChange={e => setBrand(e.target.value)} className={styles.input} />
          </div>
          <div className={styles.formGroup}>
            <label>Gender/Type</label>
            <input value={gender} onChange={e => setGender(e.target.value)} className={styles.input} />
          </div>
          <div className={styles.formGroup}>
            <label>Collection</label>
            <input value={collection} onChange={e => setCollection(e.target.value)} className={styles.input} />
          </div>
        </div>

        <div className={styles.formGroup}>
          <label>Product Images</label>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            {imageUrls.filter(url => url.trim() !== '').map((url, index) => (
              <div key={index} style={{ position: 'relative', width: '100px', height: '120px', backgroundColor: '#333', borderRadius: '4px', overflow: 'hidden' }}>
                <img src={url} alt={`Product ${index}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <button 
                  type="button" 
                  onClick={() => removeImageUrl(index)} 
                  style={{ position: 'absolute', top: '4px', right: '4px', background: 'rgba(200,0,0,0.8)', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div style={{ padding: '2rem', border: '2px dashed #444', borderRadius: '8px', textAlign: 'center', backgroundColor: '#1a1a1a' }}>
            <p style={{ margin: '0 0 1rem 0', color: '#888' }}>Upload new images (JPEG, PNG, WebP. Max 5MB each)</p>
            <input 
              type="file" 
              multiple 
              accept="image/jpeg, image/png, image/webp" 
              onChange={handleImageUpload} 
              disabled={uploadingImages}
              style={{ display: 'none' }} 
              id="edit-image-upload" 
            />
            <label htmlFor="edit-image-upload" style={{ cursor: 'pointer', padding: '0.5rem 1.5rem', backgroundColor: '#333', color: 'white', borderRadius: '4px', display: 'inline-block' }}>
              {uploadingImages ? 'Uploading...' : 'Select Images'}
            </label>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem' }}>
          <input type="checkbox" id="published" checked={published} onChange={e => setPublished(e.target.checked)} />
          <label htmlFor="published" style={{ color: '#fff' }}>Published (Visible to customers)</label>
        </div>

        <div style={{ marginTop: '2rem', marginBottom: '1rem', borderTop: '1px solid #333', paddingTop: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3>Variants (Sizes, Colors, Stock)</h3>
            <button type="button" onClick={addVariant} style={{ background: '#333', padding: '0.4rem 1rem', borderRadius: '4px', color: 'white', cursor: 'pointer', border: 'none' }}>
              + Add Variant
            </button>
          </div>
          
          {variants.length === 0 && <p style={{ color: '#888', fontSize: '0.9rem' }}>No variants added. Product will have a total stock of 0.</p>}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {variants.map((v, i) => (
              <div key={i} style={{ background: '#1a1a1a', padding: '1rem', borderRadius: '4px', border: '1px solid #333' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <input value={v.sku} onChange={e => updateVariant(i, 'sku', e.target.value)} placeholder="SKU" className={styles.input} />
                  <input value={v.size} onChange={e => updateVariant(i, 'size', e.target.value)} placeholder="Size (e.g. S, M)" className={styles.input} />
                  <input value={v.color} onChange={e => updateVariant(i, 'color', e.target.value)} placeholder="Color" className={styles.input} />
                  <button type="button" onClick={() => removeVariant(i)} style={{ background: '#c9302c', color: 'white', border: 'none', borderRadius: '4px', padding: '0 1rem', cursor: 'pointer' }}>Remove</button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                  <input value={v.material} onChange={e => updateVariant(i, 'material', e.target.value)} placeholder="Material" className={styles.input} />
                  <input value={v.fitType} onChange={e => updateVariant(i, 'fitType', e.target.value)} placeholder="Fit Type" className={styles.input} />
                  <input type="number" value={v.stockQuantity} onChange={e => updateVariant(i, 'stockQuantity', e.target.value)} placeholder="Stock Qty" className={styles.input} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
          <button type="button" onClick={() => router.push('/admin/products')} style={{ padding: '0.75rem 2rem', background: 'transparent', color: '#fff', border: '1px solid #444', borderRadius: '4px', cursor: 'pointer' }}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
