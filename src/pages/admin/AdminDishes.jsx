import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createAdminDish,
  deleteAdminDish,
  getAdminDishes,
  getAllAdminImages,
  updateAdminDish,
  uploadAdminImage,
} from '../../api/admin';
import { getAllCategories } from '../../api/menu';
import { useToast } from '../../context/ToastContext';
import { parseApiError } from '../../utils/apiErrors';
import { formatPrice } from '../../utils/formatPrice';
import { getDishImageUrl, resolveMediaUrl } from '../../utils/dishImage';
import AdminLayout from '../../components/AdminLayout';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import DishVisual from '../../components/DishVisual';
import Pagination from '../../components/Pagination';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import { SkeletonTableRows } from '../../components/Skeleton';

export default function AdminDishes() {
  const { showToast } = useToast();

  const [dishes, setDishes] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [categories, setCategories] = useState([]);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Qo'shish / tahrirlash modali
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState(null);
  const [form, setForm] = useState({ name: '', price: '', category: '', image: '' });
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // O'chirish modali
  const [deletingDish, setDeletingDish] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dishRes, catList, imgList] = await Promise.all([
        getAdminDishes(page),
        getAllCategories().catch(() => []),
        getAllAdminImages().catch(() => []),
      ]);
      const results = Array.isArray(dishRes) ? dishRes : dishRes.results || [];
      setDishes(results);
      setTotalCount(Array.isArray(dishRes) ? results.length : dishRes.count || 0);
      setCategories(catList);
      setImages(imgList);
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const categoryMap = useMemo(() => {
    const map = {};
    categories.forEach((cat) => {
      if (cat.id !== undefined) map[cat.id] = cat.name;
    });
    return map;
  }, [categories]);

  const imageMap = useMemo(() => {
    const map = {};
    images.forEach((img) => {
      if (img.id !== undefined && img.image) map[img.id] = img.image;
    });
    return map;
  }, [images]);

  const hasCategoryIds = categories.some((c) => c.id !== undefined);

  const openCreateModal = () => {
    setEditingDish(null);
    const defaultCat = hasCategoryIds ? String(categories.find((c) => c.id !== undefined)?.id || '') : '';
    const defaultImg = images.length > 0 ? String(images[0].id) : '';
    setForm({ name: '', price: '', category: defaultCat, image: defaultImg });
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (dish) => {
    setEditingDish(dish);
    const catVal = dish.category ?? dish.Category ?? '';
    const imgVal = typeof dish.image === 'object' ? dish.image?.id : dish.image;
    setForm({
      name: dish.name || '',
      price: String(dish.price ?? ''),
      category: String(catVal),
      image: String(imgVal ?? ''),
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleInlineImageUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingImage(true);
    setFormErrors((prev) => ({ ...prev, image: '' }));
    try {
      const created = await uploadAdminImage(file);
      setImages((prev) => [created, ...prev]);
      setForm((prev) => ({ ...prev, image: String(created.id) }));
      showToast(`Rasm #${created.id} yuklandi va tanlandi.`);
    } catch (err) {
      const parsed = parseApiError(err);
      setFormErrors((prev) => ({
        ...prev,
        image: parsed.fieldErrors.image || parsed.message,
      }));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Taom nomi kiritilishi shart';
    const numericPrice = Number(String(form.price).replace(/\s+/g, ''));
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      nextErrors.price = "Narx 0 dan katta butun son bo'lishi kerak";
    }
    if (!form.category) nextErrors.category = 'Kategoriya tanlanishi shart';
    if (!form.image) nextErrors.image = 'Rasm tanlanishi shart';

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    setSaving(true);
    setFormErrors({});

    try {
      const payload = {
        name: form.name.trim(),
        price: Math.round(numericPrice),
        category: Number(form.category),
        image: Number(form.image),
      };

      if (editingDish) {
        await updateAdminDish(editingDish.id, payload);
        showToast('Taom muvaffaqiyatli yangilandi.');
      } else {
        await createAdminDish(payload);
        showToast("Yangi taom qo'shildi.");
      }

      setModalOpen(false);
      await loadData();
    } catch (err) {
      const parsed = parseApiError(err);
      if (Object.keys(parsed.fieldErrors).length > 0) {
        setFormErrors(parsed.fieldErrors);
      } else {
        showToast(parsed.message, 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingDish || deleting) return;
    setDeleting(true);
    try {
      await deleteAdminDish(deletingDish.id);
      showToast("Taom o'chirildi.");
      setDeletingDish(null);
      await loadData();
    } catch (err) {
      showToast(parseApiError(err).message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Taomlar boshqaruvi
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Menyudagi barcha taomlarni qo&apos;shish, tahrirlash va o&apos;chirish
          </p>
        </div>
        <Button onClick={openCreateModal} className="px-5 py-3">
          <span className="material-symbols-outlined text-lg" aria-hidden="true">
            add
          </span>
          <span>Yangi taom</span>
        </Button>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : !loading && dishes.length === 0 ? (
        <EmptyState
          icon="lunch_dining"
          title="Hali taomlar yo'q"
          description="Menyuga birinchi taomni qo'shish uchun yuqoridagi tugmani bosing."
          action={<Button onClick={openCreateModal}>Yangi taom</Button>}
        />
      ) : (
        <>
          <div className="w-full overflow-x-auto bg-light-surface-container-lowest rounded-lg border border-light-outline-variant shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                  <th scope="col" className="px-5 py-3.5 font-label text-label-lg text-light-on-surface">
                    ID
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-label text-label-lg text-light-on-surface">
                    Taom
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-label text-label-lg text-light-on-surface">
                    Kategoriya
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-label text-label-lg text-light-on-surface">
                    Narxi
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-label text-label-lg text-light-on-surface text-right">
                    Amallar
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {loading ? (
                  <SkeletonTableRows rows={5} cols={5} />
                ) : (
                  dishes.map((dish) => {
                    const catId = dish.category ?? dish.Category;
                    const imgUrl = getDishImageUrl(dish, imageMap);
                    return (
                      <tr
                        key={dish.id}
                        className="hover:bg-light-surface-container-low/40 transition-colors duration-state-change"
                      >
                        <td className="px-5 py-4 font-mono text-body-md text-light-on-surface-variant tabular-nums">
                          #{dish.id}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <DishVisual
                              dish={dish}
                              imageUrl={imgUrl}
                              className="w-12 h-12 rounded-md shrink-0"
                              emojiSize="text-xl"
                            />
                            <span className="font-title text-title-md text-light-on-surface">
                              {dish.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-4 font-body text-body-md text-light-on-surface-variant">
                          {categoryMap[catId] || `Kategoriya #${catId}`}
                        </td>
                        <td className="px-5 py-4 font-body text-body-md text-light-on-surface tabular-nums">
                          {formatPrice(dish.price)}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditModal(dish)}
                              aria-label="Tahrirlash"
                              className="p-2 rounded-full text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container-low cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                                edit
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingDish(dish)}
                              aria-label="O'chirish"
                              className="p-2 rounded-full text-light-on-surface-variant hover:text-error hover:bg-error-bg cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                                delete
                              </span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalCount={totalCount} onPageChange={setPage} />
        </>
      )}

      {/* Taom qo'shish / tahrirlash modali */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingDish ? 'Taomni tahrirlash' : "Yangi taom qo'shish"}
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4" noValidate>
          <Input
            label="Nomi"
            type="text"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="Masalan: Samarqand Osh"
            error={formErrors.name}
          />

          <Input
            label="Narxi (so'm)"
            type="number"
            inputMode="numeric"
            value={form.price}
            onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
            placeholder="35000"
            error={formErrors.price}
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="dish-category-select" className="font-label text-label-lg text-light-on-surface">
              Kategoriya
            </label>
            {hasCategoryIds ? (
              <select
                id="dish-category-select"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="w-full px-4 py-3 rounded-md bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
              >
                <option value="">Kategoriyani tanlang</option>
                {categories
                  .filter((c) => c.id !== undefined)
                  .map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
              </select>
            ) : (
              <input
                id="dish-category-select"
                type="number"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                placeholder="Kategoriya ID (masalan: 1)"
                className="w-full px-4 py-3 rounded-md bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
              />
            )}
            {formErrors.category && (
              <span role="alert" className="font-label text-label-sm text-error">
                {formErrors.category}
              </span>
            )}
          </div>

          {/* Rasm tanlash yoki yangi rasm yuklash */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-lg text-light-on-surface">Rasm</span>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-light-surface-container-low text-light-primary font-label text-label-sm hover:bg-light-surface-container cursor-pointer">
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  upload
                </span>
                <span>{uploadingImage ? 'Yuklanmoqda...' : 'Yangi rasm yuklash'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingImage}
                  onChange={handleInlineImageUpload}
                  className="sr-only"
                />
              </label>
            </div>

            {images.length > 0 ? (
              <div className="grid grid-cols-4 gap-2 max-h-44 overflow-y-auto p-1">
                {images.map((img) => {
                  const selected = String(form.image) === String(img.id);
                  return (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => {
                        setForm((p) => ({ ...p, image: String(img.id) }));
                        setFormErrors((p) => ({ ...p, image: '' }));
                      }}
                      className={`relative rounded-md overflow-hidden border-2 aspect-square cursor-pointer transition-all ${
                        selected
                          ? 'border-light-primary ring-2 ring-light-primary/30'
                          : 'border-light-outline-variant hover:border-light-outline'
                      }`}
                      title={`Rasm #${img.id}`}
                    >
                      <img
                        src={resolveMediaUrl(img.image)}
                        alt={`Rasm #${img.id}`}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/65 text-white font-mono text-[10px] leading-none">
                        #{img.id}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <input
                type="number"
                value={form.image}
                onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                placeholder="Rasm ID (masalan: 1)"
                className="w-full px-4 py-3 rounded-md bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
              />
            )}

            {formErrors.image && (
              <span role="alert" className="font-label text-label-sm text-error">
                {formErrors.image}
              </span>
            )}
          </div>

          <Button type="submit" loading={saving} className="w-full mt-1">
            <span>Saqlash</span>
          </Button>
        </form>
      </Modal>

      {/* O'chirishni tasdiqlash */}
      <ConfirmDialog
        isOpen={Boolean(deletingDish)}
        onClose={() => setDeletingDish(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Taomni o'chirasizmi?"
        description={
          deletingDish
            ? `"${deletingDish.name}" taomi menyudan butunlay o'chiriladi.`
            : "Bu amalni ortga qaytarib bo'lmaydi."
        }
      />
    </AdminLayout>
  );
}
