import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createAdminDish,
  deleteAdminDish,
  getAdminDishes,
  updateAdminDish,
} from '../../api/admin';
import { getAllCategories } from '../../api/menu';
import { useToast } from '../../context/ToastContext';
import { parseApiError } from '../../utils/apiErrors';
import { formatPrice } from '../../utils/formatPrice';
import AdminLayout from '../../components/AdminLayout';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Qo'shish / tahrirlash modali
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState(null);
  const [form, setForm] = useState({ name: '', price: '', Category: '' });
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // O'chirish modali
  const [deletingDish, setDeletingDish] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dishRes, catList] = await Promise.all([
        getAdminDishes(page),
        getAllCategories().catch(() => []),
      ]);
      const results = Array.isArray(dishRes) ? dishRes : dishRes.results || [];
      setDishes(results);
      setTotalCount(Array.isArray(dishRes) ? results.length : dishRes.count || 0);
      setCategories(catList);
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

  const hasCategoryIds = categories.some((c) => c.id !== undefined);

  const openCreateModal = () => {
    setEditingDish(null);
    const defaultCat = hasCategoryIds ? String(categories.find((c) => c.id !== undefined)?.id || '') : '';
    setForm({ name: '', price: '', Category: defaultCat });
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (dish) => {
    setEditingDish(dish);
    setForm({
      name: dish.name || '',
      price: String(dish.price ?? ''),
      Category: String(dish.Category ?? ''),
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Taom nomi kiritilishi shart';
    const numericPrice = Number(String(form.price).replace(/\s+/g, ''));
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      nextErrors.price = "Narx 0 dan katta butun son bo'lishi kerak";
    }
    if (!form.Category) nextErrors.Category = 'Kategoriya tanlanishi shart';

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
        Category: Number(form.Category),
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
                    Nomi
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
                  dishes.map((dish) => (
                    <tr
                      key={dish.id}
                      className="hover:bg-light-surface-container-low/40 transition-colors duration-state-change"
                    >
                      <td className="px-5 py-4 font-mono text-body-md text-light-on-surface-variant tabular-nums">
                        #{dish.id}
                      </td>
                      <td className="px-5 py-4 font-title text-title-md text-light-on-surface">
                        {dish.name}
                      </td>
                      <td className="px-5 py-4 font-body text-body-md text-light-on-surface-variant">
                        {categoryMap[dish.Category] || `Kategoriya #${dish.Category}`}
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
                  ))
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
                value={form.Category}
                onChange={(e) => setForm((p) => ({ ...p, Category: e.target.value }))}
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
                value={form.Category}
                onChange={(e) => setForm((p) => ({ ...p, Category: e.target.value }))}
                placeholder="Kategoriya ID (masalan: 1)"
                className="w-full px-4 py-3 rounded-md bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
              />
            )}
            {formErrors.Category && (
              <span role="alert" className="font-label text-label-sm text-error">
                {formErrors.Category}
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
