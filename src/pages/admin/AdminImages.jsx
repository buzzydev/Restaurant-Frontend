import { useCallback, useEffect, useState } from 'react';
import { getAdminImages, uploadAdminImage } from '../../api/admin';
import { useToast } from '../../context/ToastContext';
import { parseApiError } from '../../utils/apiErrors';
import { resolveMediaUrl } from '../../utils/dishImage';
import AdminLayout from '../../components/AdminLayout';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import { SkeletonCardGrid } from '../../components/Skeleton';

export default function AdminImages() {
  const { showToast } = useToast();

  const [images, setImages] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [fileError, setFileError] = useState('');
  const [uploading, setUploading] = useState(false);

  const loadImages = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAdminImages(page);
      const results = Array.isArray(data) ? data : data.results || [];
      setImages(results);
      setTotalCount(Array.isArray(data) ? results.length : data.count || 0);
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadImages();
  }, [loadImages]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const openModal = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl('');
    setFileError('');
    setModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : '');
    setFileError('');
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setFileError('Rasm faylini tanlang.');
      return;
    }

    setUploading(true);
    setFileError('');
    try {
      await uploadAdminImage(selectedFile);
      showToast('Rasm muvaffaqiyatli yuklandi.');
      setModalOpen(false);
      setPage(1);
      await loadImages();
    } catch (err) {
      const parsed = parseApiError(err);
      if (parsed.fieldErrors.image) {
        setFileError(parsed.fieldErrors.image);
      } else {
        showToast(parsed.message, 'error');
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Rasmlar</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Taomlar uchun yuklangan rasmlar galereyasi va yangi rasm qo&apos;shish
          </p>
        </div>
        <Button onClick={openModal} className="px-5 py-3">
          <span className="material-symbols-outlined text-lg" aria-hidden="true">
            add_photo_alternate
          </span>
          <span>Rasm yuklash</span>
        </Button>
      </div>

      {loading ? (
        <SkeletonCardGrid count={8} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadImages} />
      ) : images.length === 0 ? (
        <EmptyState
          icon="image"
          title="Hali rasmlar yuklanmagan"
          description="Taomlarga biriktirish uchun birinchi rasmni yuklang."
          action={<Button onClick={openModal}>Rasm yuklash</Button>}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {images.map((item) => {
              const imgSrc = resolveMediaUrl(item.image);
              return (
                <article
                  key={item.id}
                  className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant shadow-sm overflow-hidden flex flex-col"
                >
                  <div className="w-full h-44 bg-light-surface-container-low overflow-hidden">
                    <img
                      src={imgSrc}
                      alt={`Taom rasmi #${item.id}`}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                      ID: #{item.id}
                    </span>
                    <a
                      href={imgSrc}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary hover:underline"
                    >
                      <span>Ochish</span>
                      <span className="material-symbols-outlined text-base" aria-hidden="true">
                        open_in_new
                      </span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
          <Pagination page={page} totalCount={totalCount} onPageChange={setPage} />
        </>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Yangi rasm yuklash"
      >
        <form onSubmit={handleUpload} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-2">
            <label
              htmlFor="admin-image-file"
              className="font-label text-label-lg text-light-on-surface"
            >
              Rasm fayli
            </label>
            <input
              id="admin-image-file"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="block w-full text-body-md text-light-on-surface file:mr-4 file:py-2.5 file:px-4 file:rounded-md file:border-0 file:font-label file:text-label-lg file:bg-light-surface-container-low file:text-light-primary hover:file:bg-light-surface-container cursor-pointer"
            />
            {fileError && (
              <span role="alert" className="font-label text-label-sm text-error">
                {fileError}
              </span>
            )}
          </div>

          {previewUrl && (
            <div className="w-full h-48 rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
              <img src={previewUrl} alt="Tanlangan rasm" className="w-full h-full object-cover" />
            </div>
          )}

          <Button type="submit" loading={uploading} className="w-full mt-1">
            <span>Yuklash</span>
          </Button>
        </form>
      </Modal>
    </AdminLayout>
  );
}
