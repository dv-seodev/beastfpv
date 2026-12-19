import './page.scss';
import { Suspense } from 'react';
import CategoryPageClient from "./CategoryPageClient";
import YoastJsonLd from "../../../components/YoastJsonLd";
import { buildMetadataFromYoast } from "../../../lib/yoastMetadata";

export const dynamic = 'force-static';
export const dynamicParams = false;
export const revalidate = false;

const GRAPHQL_URL = process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT || process.env.NEXT_PUBLIC_GRAPHQL_URL;
const PAGE_SIZE = 18;
const CATEGORY_PRODUCTS_LIMIT = 200;

const CATEGORY_QUERY = `
    query GetCategoryPage($slugId: ID!, $slugStr: String!, $first: Int!) {
        productCategory(id: $slugId, idType: SLUG) {
            id
            name
            slug
            description
            link
            count
            children(first: 100) {
                nodes {
                    id
                    databaseId
                    name
                    slug
                    link
                    image {
                        sourceUrl
                    }
                }
            }
        }
        products(first: $first, where: { category: $slugStr }) {
            nodes {
                id
                databaseId
                name
                description
                slug
                ... on SimpleProduct {
                    price
                    regularPrice
                    salePrice
                    stockQuantity
                    stockStatus
                }
                ... on VariableProduct {
                    price
                    regularPrice
                    salePrice
                }
                ... on ExternalProduct {
                    price
                    regularPrice
                    salePrice
                }
                ... on GroupProduct {
                    price
                    regularPrice
                    salePrice
                }
                image {
                    sourceUrl
                }
            }
        }
    }
`;

const CATEGORY_SEO_QUERY = `
    query CategorySeo($slugId: ID!) {
        productCategory(id: $slugId, idType: SLUG) {
            id
            name
            slug
            seo {
                title
                metaDesc
                canonical
                fullHead
            }
        }
    }
`;

const CATEGORIES_QUERY = `
    query GetProductCategories($after: String) {
        productCategories(first: 100, after: $after, where: { hideEmpty: false }) {
            nodes {
                id
                databaseId
                name
                slug
                parent {
                    node {
                        id
                        databaseId
                        name
                        slug
                    }
                }
            }
            pageInfo {
                hasNextPage
                endCursor
            }
        }
    }
`;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchGraphQL(query, variables, fetchOptions = {}) {
    if (!GRAPHQL_URL) {
        throw new Error('Missing GraphQL endpoint. Set NEXT_PUBLIC_GRAPHQL_URL.');
    }

    const maxAttempts = fetchOptions.retries ?? 2;
    let lastError = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
            const response = await fetch(GRAPHQL_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ query, variables }),
                // Fetch fresh data at build time. The rendered page stays static.
                cache: 'no-store',
                ...fetchOptions,
            });

            if (!response.ok) {
                throw new Error(`GraphQL request failed: ${response.status}`);
            }

            const json = await response.json();

            if (json.errors && json.errors.length > 0) {
                const message = json.errors[0]?.message || 'GraphQL error';
                throw new Error(message);
            }

            if (!json.data) {
                throw new Error('GraphQL response is missing data');
            }

            return json.data;
        } catch (err) {
            lastError = err;
            if (attempt < maxAttempts) {
                await sleep(300 * attempt);
                continue;
            }
        }
    }

    throw lastError;
}

const isExcludedCategory = (cat) => {
    return cat?.name === 'Misc' || cat?.name === 'Uncategorized';
};

const buildCategoryTree = (rawCategories) => {
    const bySlug = new Map();
    const childrenByParent = new Map();

    rawCategories.forEach((cat) => {
        if (!cat?.slug || isExcludedCategory(cat)) return;
        bySlug.set(cat.slug, cat);

        const parentSlug = cat.parent?.node?.slug;
        if (parentSlug) {
            if (!childrenByParent.has(parentSlug)) {
                childrenByParent.set(parentSlug, []);
            }
            childrenByParent.get(parentSlug).push(cat);
        }
    });

    const topLevel = rawCategories.filter(
        (cat) => cat?.slug && !cat.parent?.node && !isExcludedCategory(cat)
    );

    return topLevel.map((category) => {
        const subcategories = (childrenByParent.get(category.slug) || []).map((child) => ({
            id: child.databaseId,
            name: child.name,
            slug: child.slug,
            href: `/category/${category.slug}/${child.slug}`,
        }));

        return {
            id: category.databaseId,
            name: category.name,
            slug: category.slug,
            href: `/category/${category.slug}`,
            subcategories,
        };
    });
};

const buildSlugPath = (cat, bySlug) => {
    const path = [];
    const visited = new Set();
    let current = cat;

    while (current && current.slug && !visited.has(current.slug)) {
        visited.add(current.slug);
        path.unshift(current.slug);

        const parentSlug = current.parent?.node?.slug;
        current = parentSlug ? bySlug.get(parentSlug) : null;
    }

    return path;
};

async function fetchAllCategoriesRaw() {
    const all = [];
    let hasNextPage = true;
    let after = null;

    const cursors = new Set();
    while (hasNextPage) {
        const data = await fetchGraphQL(CATEGORIES_QUERY, { after });
        const connection = data?.productCategories;
        if (!Array.isArray(connection?.nodes) || !connection.pageInfo) {
            throw new Error('GraphQL categories response is incomplete');
        }
        const nodes = connection.nodes;
        const pageInfo = connection?.pageInfo;

        all.push(...nodes);

        hasNextPage = Boolean(pageInfo?.hasNextPage);
        after = pageInfo?.endCursor || null;

        if (hasNextPage && (!after || cursors.has(after))) {
            throw new Error('Invalid category pagination cursor');
        }
        if (after) cursors.add(after);
    }

    return all;
}

async function fetchCategories() {
    const raw = await fetchAllCategoriesRaw();
    return buildCategoryTree(raw);
}

async function fetchCategoryData(slug) {
    const data = await fetchGraphQL(CATEGORY_QUERY, {
        slugId: slug,
        slugStr: slug,
        first: CATEGORY_PRODUCTS_LIMIT,
    });

    const category = data?.productCategory || null;
    const allProducts = data?.products?.nodes || [];
    const totalCount = category?.count || allProducts.length;

    return category
        ? {
            category,
            allProducts,
            totalCount,
        }
        : null;
}

async function fetchCategorySeo(slug) {
    if (!slug) return null;

    try {
        const data = await fetchGraphQL(CATEGORY_SEO_QUERY, { slugId: slug });
        return data?.productCategory?.seo || null;
    } catch (_) {
        return null;
    }
}

export async function generateStaticParams() {
    const raw = await fetchAllCategoriesRaw();
    const filtered = raw.filter((cat) => cat?.slug && !isExcludedCategory(cat));
    const bySlug = new Map(filtered.map((cat) => [cat.slug, cat]));

    const params = [{ slug: [] }];

    filtered.forEach((cat) => {
        const path = buildSlugPath(cat, bySlug);
        if (path.length > 0) {
            params.push({ slug: path });
        }
    });

    return params;
}

export async function generateMetadata({ params }) {
    const resolvedParams = await params;
    const slugArray = resolvedParams?.slug || [];
    const currentSlug = slugArray.length > 0 ? slugArray[slugArray.length - 1] : null;
    const fallbackPath = slugArray.length > 0
        ? `/category/${slugArray.join('/')}/`
        : '/category/';

    if (!currentSlug) {
        return buildMetadataFromYoast(null, {
            fallbackTitle: 'Каталог - beastfpv.ru',
            fallbackDescription: 'Каталог - beastfpv.ru',
            fallbackPath,
            defaultType: 'website',
        });
    }

    try {
        const seo = await fetchCategorySeo(currentSlug);

        return buildMetadataFromYoast(seo, {
            fallbackTitle: 'Категория - beastfpv.ru',
            fallbackDescription: 'Категория - beastfpv.ru',
            fallbackPath,
            defaultType: 'website',
        });
    } catch (_) {
        return buildMetadataFromYoast(null, {
            fallbackTitle: 'Категория - beastfpv.ru',
            fallbackDescription: 'Категория - beastfpv.ru',
            fallbackPath,
            defaultType: 'website',
        });
    }
}

export default async function Page({ params }) {
    const resolvedParams = await params;
    const slugArray = resolvedParams?.slug || [];
    const currentSlug = slugArray.length > 0 ? slugArray[slugArray.length - 1] : null;

    const [categories, data, categorySeo] = await Promise.all([
        fetchCategories(),
        currentSlug ? fetchCategoryData(currentSlug) : null,
        currentSlug ? fetchCategorySeo(currentSlug) : null,
    ]);

    return (
        <>
            <YoastJsonLd fullHead={categorySeo?.fullHead} />
            <Suspense fallback={null}>
                <CategoryPageClient
                    data={data}
                    categories={categories}
                    pageSize={PAGE_SIZE}
                />
            </Suspense>
        </>
    );
}
