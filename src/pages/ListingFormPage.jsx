import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams } from 'react-router-dom';
import { Calendar, Sparkles, Star, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { itemService } from '../services/itemService';
import { useAuth } from '../hooks/useAuth';
import { resolveImageUrl } from '../utils/formatters';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { PageLoader } from '../components/ui/Spinner';

const listingSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(150),
  categoryId: z.string().min(1, 'Select a category'),
  pricePerDay: z.coerce.number().positive('Price must be greater than 0'),
  location: z.string().min(2, 'Location is required').max(150),
  description: z.string().min(10, 'Description must be at least 10 characters').max(5000),
});

export default function ListingFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const [categories, setCategories] = useState([]);
  const [images, setImages] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [blockStart, setBlockStart] = useState('');
  const [blockEnd, setBlockEnd] = useState('');
  const [blockReason, setBlockReason] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [uploading, setUploading] = useState(false);
  const [priceSuggestion, setPriceSuggestion] = useState(null);
  const [suggestingPrice, setSuggestingPrice] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(listingSchema) });

  const selectedCategoryId = watch('categoryId');
  const currentLocation = watch('location');

  useEffect(() => {
    itemService.getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    setLoading(true);
    Promise.all([itemService.getItem(id), itemService.getAvailability(id)])
      .then(([item, avail]) => {
        reset({
          title: item.title,
          categoryId: String(item.categoryId),
          pricePerDay: Number(item.pricePerDay),
          location: item.location,
          description: item.description,
        });
        setImages(item.images || []);
        setBlocks(avail.blockedRanges || []);
      })
      .catch(() => toast.error('Failed to load listing'))
      .finally(() => setLoading(false));
  }, [id, isEdit, reset]);

  const onSubmit = async (values) => {
    try {
      const payload = { ...values, categoryId: Number(values.categoryId) };
      if (isEdit) {
        await itemService.updateItem(id, payload);
        toast.success('Listing updated');
      } else {
        const res = await itemService.createItem(payload);
        if (res.promotedToLister) {
          await refreshUser();
          toast.success('Listing created! You are now a Lendora Lister.');
        } else {
          toast.success('Listing created! Now upload photos below.');
        }
        navigate(`/listings/${res.item.id}/edit`, { replace: true });
      }
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to save listing');
    }
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const formData = new FormData();
    files.forEach((f) => formData.append('images', f));

    setUploading(true);
    try {
      const uploaded = await itemService.uploadImages(id, formData);
      setImages((prev) => [...prev, ...uploaded]);
      toast.success('Images uploaded');
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = async (imageId) => {
    try {
      await itemService.deleteImage(id, imageId);
      setImages((prev) => prev.filter((img) => img.id !== imageId));
      toast.success('Image removed');
    } catch {
      toast.error('Failed to remove image');
    }
  };

  const handleSetPrimary = async (imageId) => {
    try {
      await itemService.setPrimaryImage(id, imageId);
      setImages((prev) => prev.map((img) => ({ ...img, isPrimary: img.id === imageId })));
      toast.success('Primary image updated');
    } catch {
      toast.error('Failed to update primary image');
    }
  };

  const handleAddBlock = async (e) => {
    e.preventDefault();
    if (!blockStart || !blockEnd) return toast.error('Select start and end dates');
    try {
      const block = await itemService.addBlock(id, {
        startDate: blockStart,
        endDate: blockEnd,
        reason: blockReason,
      });
      setBlocks((prev) => [...prev, block]);
      setBlockStart('');
      setBlockEnd('');
      setBlockReason('');
      toast.success('Dates blocked');
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to block dates');
    }
  };

  const handleDeleteBlock = async (blockId) => {
    try {
      await itemService.deleteBlock(id, blockId);
      setBlocks((prev) => prev.filter((b) => b.id !== blockId));
      toast.success('Block removed');
    } catch {
      toast.error('Failed to remove block');
    }
  };

  const handleSuggestPrice = async () => {
    if (!selectedCategoryId) return;
    setSuggestingPrice(true);
    try {
      const params = { categoryId: selectedCategoryId };
      if (currentLocation?.trim()) params.location = currentLocation.trim();
      const data = await itemService.getPriceSuggestion(params);
      setPriceSuggestion(data);
      if (data.sampleSize > 0 && data.suggestedPrice != null) {
        setValue('pricePerDay', data.suggestedPrice, { shouldValidate: true, shouldDirty: true });
      }
    } catch {
      toast.error('Could not fetch price suggestion');
    } finally {
      setSuggestingPrice(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          {isEdit ? 'Edit Listing & Availability' : 'List Your Gear on Lendora'}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {isEdit
            ? 'Update item details, manage photos, or block personal dates.'
            : 'Fill in your item details. You can upload photos right after saving.'}
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
      >
        <Input
          label="Listing Title"
          placeholder="Sony FX3 Full-Frame Cinema Camera"
          error={errors.title?.message}
          {...register('title')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Category</label>
            <select
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
              {...register('categoryId')}
            >
              <option value="">Select category...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.categoryId.message}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="block text-sm font-semibold text-slate-700">Daily Price ($)</label>
              <button
                type="button"
                disabled={!selectedCategoryId || suggestingPrice}
                onClick={handleSuggestPrice}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#457300] hover:text-[#3B6600] disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {suggestingPrice ? 'Estimating...' : 'Suggest Price'}
              </button>
            </div>
            <Input
              type="number"
              step="0.01"
              placeholder="45.00"
              error={errors.pricePerDay?.message}
              {...register('pricePerDay')}
            />
            {priceSuggestion && (
              <p className="mt-1 text-xs text-slate-500">
                {priceSuggestion.sampleSize > 0
                  ? `Market range: $${priceSuggestion.minPrice} – $${priceSuggestion.maxPrice} (based on ${priceSuggestion.sampleSize} listing${priceSuggestion.sampleSize === 1 ? '' : 's'})`
                  : 'Not enough data yet'}
              </p>
            )}
          </div>

          <Input
            label="Location"
            placeholder="Dhaka, Banani"
            error={errors.location?.message}
            {...register('location')}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label>
          <textarea
            rows={4}
            placeholder="Include condition, included accessories, and pickup instructions..."
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#7DCF00]"
            {...register('description')}
          />
          {errors.description && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.description.message}</p>
          )}
        </div>

        <div className="flex items-center gap-3 pt-2">
          <Button type="submit" loading={isSubmitting}>
            {isEdit ? 'Save Details' : 'Create Listing & Continue'}
          </Button>
          <Button variant="outline" onClick={() => navigate('/my-listings')}>
            Back to My Listings
          </Button>
        </div>
      </form>

      {isEdit && (
        <>
          {/* Image Manager */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Photos ({images.length}/8)</h2>
                <p className="text-xs text-slate-500">JPEG, PNG, or WebP up to 5MB each</p>
              </div>
              <label className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold bg-[#F2FCE2] text-[#457300] border border-[#7DCF00]/40 rounded-xl cursor-pointer hover:bg-[#E5F9C9]">
                <Upload className="w-4 h-4" />
                {uploading ? 'Uploading...' : 'Upload Photos'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={uploading || images.length >= 8}
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {images.map((img) => (
                  <div key={img.id} className="relative rounded-xl overflow-hidden border border-slate-200 group">
                    <img
                      src={resolveImageUrl(img.imageUrl)}
                      alt=""
                      className="w-full h-28 object-cover"
                    />
                    <div className="p-2 flex items-center justify-between bg-white">
                      <button
                        type="button"
                        onClick={() => handleSetPrimary(img.id)}
                        className={`text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                          img.isPrimary ? 'text-[#457300]' : 'text-slate-400 hover:text-slate-700'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${img.isPrimary ? 'fill-[#7DCF00]' : ''}`} />
                        {img.isPrimary ? 'Primary' : 'Set Primary'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteImage(img.id)}
                        className="text-rose-500 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Availability Blocks */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#6EB800]" />
              Blackout / Unavailable Dates
            </h2>
            <form onSubmit={handleAddBlock} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <Input
                label="Start Date"
                type="date"
                value={blockStart}
                onChange={(e) => setBlockStart(e.target.value)}
              />
              <Input
                label="End Date"
                type="date"
                min={blockStart || undefined}
                value={blockEnd}
                onChange={(e) => setBlockEnd(e.target.value)}
              />
              <Input
                label="Reason (optional)"
                placeholder="Personal trip"
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
              />
              <Button type="submit">Block Dates</Button>
            </form>

            {blocks.length > 0 && (
              <div className="divide-y divide-slate-100 pt-2">
                {blocks.map((b) => (
                  <div key={b.id} className="py-2.5 flex items-center justify-between text-sm">
                    <span>
                      <strong>{b.startDate}</strong> → <strong>{b.endDate}</strong>
                      {b.reason && <span className="text-slate-500 ml-2">({b.reason})</span>}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteBlock(b.id)}
                      className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
