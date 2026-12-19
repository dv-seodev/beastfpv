'use client';

import Breadcrumbs from "./Breadcrumbs";
import FAQ from "./FAQ";
import Filter from "./Filter";
import Filter_mobile from "./Filter-mobile";
import Products from "./Products";
import Link from "next/link";
import { useBreadcrumbs } from "../../../lib/useBreadcrumbs";
import { useSearchParams, useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import LoadMore from "../../news/LoadMore";

const CategoryPageClient = ({ data, categories, pageSize }) => {
    const params = useParams();
    const searchParams = useSearchParams();
    const router = useRouter();

    const slugArray = params.slug || [];
    const currentSlug =
        slugArray.length > 0 ? slugArray[slugArray.length - 1] : null;

    const currentPage = Number(searchParams.get('page') || '1');

    const breadcrumbPath = useBreadcrumbs(data?.category, categories);

    // локальный флаг "показать все товары"
    const [showAll, setShowAll] = useState(false);
    const [isFilterOpen, setIsFilterOpen] = useState(false); // состояние мобильного фильтра

    if (!currentSlug) return <div>Выберите категорию</div>;
    if (!data) return <div>Категория не найдена</div>;

    const totalCount = data.totalCount;
    const allProducts = data.allProducts;

    // Сначала сортируем весь список
    const sortedAllProducts = [...allProducts].sort((a, b) => {
        const getPriority = (product) => {
            switch (product.stockStatus) {
                case 'IN_STOCK':
                    return 0;
                case 'ON_BACKORDER':
                    return 1;
                case 'OUT_OF_STOCK':
                default:
                    return 2;
            }
        };

        return getPriority(a) - getPriority(b);
    });

    const totalPages = Math.ceil(totalCount / pageSize);

    // Пагинация уже по отсортированному массиву
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const pageProducts = sortedAllProducts.slice(startIndex, endIndex);

    // Что рендерим
    const productsToRender = showAll ? sortedAllProducts : pageProducts;

    // показывать ли блок LoadMore (кнопка + пагинация)
    const shouldShowLoadMoreBlock =
        totalCount > pageSize && !showAll;

    const handleChangePage = (page) => {
        if (showAll) return; // в режиме "все товары" перелистывание страниц не нужно
        if (page < 1 || page > totalPages || page === currentPage) return;

        if (page === 1) {
            router.push(`/category/${slugArray.join('/')}`);
        } else {
            router.push(`/category/${slugArray.join('/')}?page=${page}`);
        }
    };

    const handleShowAll = () => {
        // просто включаем режим "все товары", URL не меняем
        setShowAll(true);
    };

    const handleOpenFilter = () => {
        setIsFilterOpen(true);
    };

    const handleCloseFilter = () => {
        setIsFilterOpen(false);
    };

    return (
        <div className="category-page">
            <Filter_mobile
                categories={categories}
                isOpen={isFilterOpen}
                onClose={handleCloseFilter}
            />
            <div className="container category-page__container">
                <Breadcrumbs categoryPath={breadcrumbPath} />
                <div className="category-page__wrapper">
                    <button
                        type="button"
                        className="filter-mob"
                        onClick={handleOpenFilter}
                    >
                        <img src="/images/filter-mobile.svg" alt="Filter" />
                        <span>Фильтр</span>
                    </button>

                    {/* ПЕРЕДАЁМ КАТЕГОРИИ В ФИЛЬТР */}
                    <Filter categories={categories} />

                    <Products
                        categoryName={data.category?.name}
                        products={productsToRender}
                        subcategories={data.category?.children?.nodes || []}
                    />
                </div>

                {shouldShowLoadMoreBlock && (
                    <LoadMore
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onChangePage={handleChangePage}
                        onShowAll={handleShowAll}
                    />
                )}
            </div>
            <FAQ />
        </div>
    );
};

export default CategoryPageClient;
