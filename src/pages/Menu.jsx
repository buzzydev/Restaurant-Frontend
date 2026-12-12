import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllCategories, getDishes } from '../api/menu';
import { getAdminDishes, getAllAdminImages } from '../api/admin';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { parseApiError } from '../utils/apiErrors';
import { getDishImageUrl } from '../utils/dishImage';
import { formatPrice } from '../utils/formatPrice';
import Layout from '../components/Layout';
import DishCard from '../components/DishCard';
import DishVisual from '../components/DishVisual';
import Modal from '../components/Modal';
import Button from '../components/Button';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { SkeletonCardGrid } from '../components/Skeleton';

export default function Menu() {
  const { isStaff } = useAuth();
  const { addItem, totalCount, totalPrice } = useCart();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [images, setImages] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [totalDishes, setTotalDishes] = useState(0);
  const [page, setPage] = useState(1);

  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [ordering, setOrdering] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeDish, setActiveDish] = useState(null);

  // Qidiruv uchun 400ms debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Barcha kategoriyalarni (va staff bo'lsa rasmlarni) bir marta yuklash
  useEffect(() => {
    let ignore = false;
    getAllCategories()
      .then((list) => {
        if (!ignore) setCategories(list);
      })
      .catch(() => {
        // Kategoriyalar yuklanmasa ham menyu ishlashda davom etadi
      });

    if (isStaff) {
      getAllAdminImages()
        .then((list) => {
          if (!ignore) setImages(list);
        })
        .catch(() => {});
    }

    return () => {
      ignore = true;
    };
  }, [isStaff]);

  const categoryMap = useMemo(() => {
    const map = {};
    categories.forEach((cat) => {
      if (cat.id !== undefined) {
        map[cat.id] = cat.name;
      }
    });
    return map;
  }, [categories]);

  const imageMap = useMemo(() => {
    const map = {};
    images.forEach((img) => {
      if (img.id !== undefined && img.image) {
        map[img.id] = img.image;
      }
    });
    return map;
  }, [images]);

  const fetchDishes = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getDishes({
        page,
        category: selectedCategory || undefined,
        search: debouncedSearch || undefined,
        ordering: ordering || undefined,
      });
      const results = Array.isArray(data) ? data : data.results || [];
      setDishes(results);
      setTotalDishes(Array.isArray(data) ? results.length : data.count || 0);
    } catch (err) {
      // Backendda ?category= filtri eski Category maydoni sababli 500 bersa, mijoz tomonda filtrlash
      if (selectedCategory && err?.response?.status >= 500) {
        try {
          const allDishes = [];
          let curPage = 1;
          let hasNext = true;
          while (hasNext && curPage <= 10) {
            const pageData = await getDishes({
              page: curPage,
              search: debouncedSearch || undefined,
              ordering: ordering || undefined,
            });
            const pageResults = Array.isArray(pageData) ? pageData : pageData.results || [];
            allDishes.push(...pageResults);
            if (!Array.isArray(pageData) && pageData.next) {
              curPage += 1;
            } else {
              hasNext = false;
            }
          }
          const filtered = allDishes.filter(
            (d) => String(d.category ?? d.Category) === String(selectedCategory)
          );
          setDishes(filtered);
          setTotalDishes(filtered.length);
          return;
        } catch (fallbackErr) {
          setError(parseApiError(fallbackErr).message);
          return;
        }
      }

      // Agar backendda /api/dishes/ hali ulanmagan (404) bo'lsa va admin kirgan bo'lsa
      if (err?.response?.status === 404 && isStaff) {
        try {
          const adminData = await getAdminDishes(page);
          const results = Array.isArray(adminData) ? adminData : adminData.results || [];
          setDishes(results);
          setTotalDishes(Array.isArray(adminData) ? results.length : adminData.count || 0);
          return;
        } catch (adminErr) {
          setError(parseApiError(adminErr).message);
          return;
        }
      }

      if (err?.response?.status === 404) {
        setError(
          "Taomlar ro'yxati endpointi (/api/dishes/) hozircha serverda yoqilmagan."
        );
      } else {
        setError(parseApiError(err).message);
      }
    } finally {
      setLoading(false);
    }
  }, [page, selectedCategory, debouncedSearch, ordering, isStaff]);

  useEffect(() => {
    fetchDishes();
  }, [fetchDishes]);

  const handleCategorySelect = (catValue) => {
    setSelectedCategory(catValue);
    setPage(1);
  };

  const handleAddDish = (dish) => {
    const catId = dish.category ?? dish.Category;
    const catName = categoryMap[catId] || '';
    const imgUrl = getDishImageUrl(dish, imageMap);
    addItem(dish, catName, imgUrl);
    showToast(`${dish.name} savatga qo'shildi`);
  };

  return (
    <Layout bottomPadding="pb-36 md:pb-12">
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 flex flex-col gap-6">
        {/* Sarlavha, qidiruv va saralash */}
        <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">Menyu</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Yangi va issiq milliy taomlarni tanlang
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            <label className="w-full sm:w-72">
              <span className="sr-only">Taom qidirish</span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined absolute left-3.5 text-light-on-surface-variant text-xl pointer-events-none"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Taom qidirish..."
                  className="w-full pl-11 pr-4 py-3 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md shadow-sm focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change"
                />
              </div>
            </label>

            <label className="sm:w-44">
              <span className="sr-only">Narx bo&apos;yicha saralash</span>
              <select
                value={ordering}
                onChange={(e) => {
                  setOrdering(e.target.value);
                  setPage(1);
                }}
                aria-label="Saralash"
                className="w-full px-4 py-3 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md shadow-sm focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
              >
                <option value="">Saralash: Standart</option>
                <option value="price">Narx: Arzonroq</option>
                <option value="-price">Narx: Qimmatroq</option>
              </select>
            </label>
          </div>
        </section>

        {/* Kategoriya chiplari */}
        <section aria-label="Kategoriyalar" class="-mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => handleCategorySelect('')}
              className={`shrink-0 px-4 py-2 rounded-full font-label text-label-lg cursor-pointer transition-colors duration-state-change ${
                selectedCategory === ''
                  ? 'bg-charcoal text-light-on-secondary'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
              }`}
            >
              Hammasi
            </button>

            {categories.map((cat, idx) => {
              const value = cat.id !== undefined ? String(cat.id) : cat.name;
              const isActive = selectedCategory === value;
              const disabledFilter = cat.id === undefined;

              return (
                <button
                  key={cat.id ?? `${cat.name}-${idx}`}
                  type="button"
                  disabled={disabledFilter}
                  title={disabledFilter ? "Backendda kategoriya ID si yo'q" : undefined}
                  onClick={() => handleCategorySelect(value)}
                  className={`shrink-0 px-4 py-2 rounded-full font-label text-label-lg cursor-pointer transition-colors duration-state-change disabled:opacity-60 disabled:cursor-default ${
                    isActive
                      ? 'bg-charcoal text-light-on-secondary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </section>

        {/* Taomlar ro'yxati */}
        <section aria-label="Taomlar ro'yxati" className="flex flex-col gap-6">
          {loading ? (
            <SkeletonCardGrid count={8} />
          ) : error ? (
            <ErrorState message={error} onRetry={fetchDishes} />
          ) : dishes.length === 0 ? (
            <EmptyState
              icon="restaurant_menu"
              title="Taomlar topilmadi"
              description="Qidiruv so'rovini o'zgartirib ko'ring yoki boshqa kategoriyani tanlang."
              action={
                (selectedCategory || debouncedSearch) && (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setSelectedCategory('');
                      setSearchInput('');
                      setDebouncedSearch('');
                      setPage(1);
                    }}
                  >
                    Filtrlarni tozalash
                  </Button>
                )
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
                {dishes.map((dish) => {
                  const catId = dish.category ?? dish.Category;
                  return (
                    <DishCard
                      key={dish.id}
                      dish={dish}
                      categoryName={categoryMap[catId]}
                      imageUrl={getDishImageUrl(dish, imageMap)}
                      onAdd={handleAddDish}
                      onSelect={setActiveDish}
                    />
                  );
                })}
              </div>
              <Pagination page={page} totalCount={totalDishes} onPageChange={setPage} />
            </>
          )}
        </section>
      </main>

      {/* Suzuvchi savat tugmasi */}
      {totalCount > 0 && (
        <Link
          to="/cart"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-40 inline-flex items-center gap-3 px-5 py-3.5 rounded-full bg-warm-orange text-on-warm-orange shadow-lg hover:bg-warm-orange-hover transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-xl" aria-hidden="true">
            shopping_bag
          </span>
          <span className="font-label text-label-lg tabular-nums">{totalCount} ta taom</span>
          <span aria-hidden="true">·</span>
          <span className="font-title text-title-md tabular-nums">{formatPrice(totalPrice)}</span>
        </Link>
      )}

      {/* Taom tafsilotlari modali */}
      <Modal
        isOpen={Boolean(activeDish)}
        onClose={() => setActiveDish(null)}
        title={activeDish?.name}
      >
        {activeDish && (
          <div className="flex flex-col gap-4">
            <DishVisual
              dish={activeDish}
              imageUrl={getDishImageUrl(activeDish, imageMap)}
              className="w-full h-48 rounded-md"
              emojiSize="text-6xl"
            />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant">
                  Kategoriya
                </p>
                <p className="font-body text-body-lg text-light-on-surface">
                  {categoryMap[activeDish.category ?? activeDish.Category] || 'Milliy taom'}
                </p>
              </div>
              <div className="text-right">
                <p className="font-label text-label-sm text-light-on-surface-variant">Narxi</p>
                <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {formatPrice(activeDish.price)}
                </p>
              </div>
            </div>
            <Button
              onClick={() => {
                handleAddDish(activeDish);
                setActiveDish(null);
              }}
              className="w-full"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                add_shopping_cart
              </span>
              <span>Savatga qo&apos;shish</span>
            </Button>
          </div>
        )}
      </Modal>
    </Layout>
  );
}
