import { useCallback, useEffect, useState } from 'react';
import { createAdminCategory, getAdminCategories } from '../../api/admin';
import { useToast } from '../../context/ToastContext';
import { parseApiError } from '../../utils/apiErrors';
import AdminLayout from '../../components/AdminLayout';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import { SkeletonTableRows } from '../../components/Skeleton';

export default function AdminCategories() {
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAdminCategories(page);
      const results = Array.isArray(data) ? data : data.results || [];
      setCategories(results);
      setTotalCount(Array.isArray(data) ? results.length : data.count || 0);
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openModal = () => {
    setName('');
    setNameError('');
    setModalOpen(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError('Kategoriya nomi kiritilishi shart.');
      return;
    }

    setSaving(true);
    setNameError('');
    try {
      await createAdminCategory({ name: trimmed });
      showToast("Yangi kategoriya qo'shildi.");
      setModalOpen(false);
      setPage(1);
      await loadCategories();
    } catch (err) {
      const parsed = parseApiError(err);
      if (parsed.fieldErrors.name) {
        setNameError(parsed.fieldErrors.name);
      } else {
        showToast(parsed.message, 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Kategoriyalar
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Menyu kategoriyalari ro&apos;yxati va yangi kategoriya qo&apos;shish
          </p>
        </div>
        <Button onClick={openModal} className="px-5 py-3">
          <span className="material-symbols-outlined text-lg" aria-hidden="true">
            add
          </span>
          <span>Yangi kategoriya</span>
        </Button>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={loadCategories} />
      ) : !loading && categories.length === 0 ? (
        <EmptyState
          icon="category"
          title="Hali kategoriyalar yo'q"
          description="Birinchi kategoriyani yaratish uchun yuqoridagi tugmani bosing."
          action={<Button onClick={openModal}>Yangi kategoriya</Button>}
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
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {loading ? (
                  <SkeletonTableRows rows={5} cols={2} />
                ) : (
                  categories.map((cat) => (
                    <tr
                      key={cat.id}
                      className="hover:bg-light-surface-container-low/40 transition-colors duration-state-change"
                    >
                      <td className="px-5 py-4 font-mono text-body-md text-light-on-surface-variant tabular-nums">
                        #{cat.id}
                      </td>
                      <td className="px-5 py-4 font-title text-title-md text-light-on-surface">
                        {cat.name}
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

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Yangi kategoriya qo'shish"
      >
        <form onSubmit={handleCreate} className="flex flex-col gap-4" noValidate>
          <Input
            label="Kategoriya nomi"
            type="text"
            maxLength={100}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (nameError) setNameError('');
            }}
            placeholder="Masalan: Milliy taomlar"
            error={nameError}
          />
          <Button type="submit" loading={saving} className="w-full mt-1">
            <span>Saqlash</span>
          </Button>
        </form>
      </Modal>
    </AdminLayout>
  );
}
