'use client';

import Link from 'next/link';
import './Header.scss';
import CartIcon from './CartItem';
import AccountIcon from './AccountIcon';
import { useFavoriteStore } from '../../stores/favoriteStore';
import SearchLine from './SearchLine';
import { useProductsList } from '../../lib/ProductsListController';
import MobileMenu from './MobileMenu';
import { useAuth } from '../../lib/useAuth';
import { useState, useEffect } from 'react';

const Header = () => {
    const { isAuthenticated, isHydrated } = useAuth();

    const [favoriteCount, setFavoriteCount] = useState(0);

    useEffect(() => {
        const count = useFavoriteStore.getFavoriteCount();
        setFavoriteCount(count);

        const handleUpdate = () => {
            setFavoriteCount(useFavoriteStore.getFavoriteCount());
        };

        window.addEventListener('favoritesChanged', handleUpdate);
        return () => window.removeEventListener('favoritesChanged', handleUpdate);
    }, []);

    const hasFavorites = favoriteCount > 0;

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

    // const hasFavorites = isHydrated && curIds.length > 0;

    // Закрываем меню при клике на ссылку
    const handleMenuClose = () => {
        setMobileMenuOpen(false);
    };

    const handleSearchToggle = (e) => {
        e?.preventDefault();
        setMobileSearchOpen((prev) => {
            const next = !prev;
            if (next) setMobileMenuOpen(false);
            return next;
        });
    };

    const handleSearchClose = () => {
        setMobileSearchOpen(false);
    };

    return (

        <header className="header">
            <div className="header__upper">
                <div className="container header__container">
                    <nav className="header__about-links">
                        <Link className="header__links-item" href="/o-magazine/">О магазине</Link>
                        <Link className="header__links-item" href="/proizvodstvo/">Производство</Link>
                        <Link className="header__links-item" href="/oplata-i-dostavka/">Доставка и оплата</Link>
                        <Link className="header__links-item" href="/garantiya-i-vozvrat/">Гарантия и возврат</Link>
                        <Link className="header__links-item" href="/contacts/">Контакты</Link>
                        <Link className="header__links-item" href="/news/">Новости</Link>
                    </nav>
                    <div className="header__contacts_info">
                        <div><span className="header__adress-links">Пн-Пт: 9.00 - 21.00, Cб: 11.00 - 16.00, Вс: выходной</span></div>
                        {/* <div><span className="header__adress-links">Адрес: Москва, пр-т. Мира, 102, стр. 31</span></div> */}
                    </div>
                </div>
            </div>
            <div className="header__main">
                <div className="container header__container">
                    <div className="header__logo">
                        <Link href="/">
                            <img src="/icons-header/logo_light.svg" className="header__image-logo" alt="beastfpv.ru - логотип" />
                        </Link>
                    </div>
                    <div className="header__main-menu">
                        <div className="menu-container">
                            <button className="header__catalog-button">
                                <span className="header__button-name">Каталог</span>
                                <img className="icon-menu" src="/icons-header/burger-black.svg" />
                                <img className="icon-cross" src="/icons-header/cross-black.svg" />
                            </button>
                            <nav className="header__main-menu-nav">
                                <div className="header__links-item-nav rel-menu">
                                    <Link href={`/category/fpv/`}>FPV-дроны</Link>
                                    <div className="header__links-submenu">
                                        <Link className="header__links-item-submenu" href="/category/fpv/7-inch/">7 дюймов</Link>
                                        <Link className="header__links-item-submenu" href="/category/fpv/9-inch/">9 дюймов</Link>
                                        <Link className="header__links-item-submenu" href="/category/fpv/10-inch/">10 дюймов</Link>
                                        <Link className="header__links-item-submenu" href="/category/fpv/13-inch/">13 дюймов</Link>
                                        <Link className="header__links-item-submenu" href="/category/fpv/15-inch/">15 дюймов</Link>
                                        <Link className="header__links-item-submenu" href="/category/fpv/fpv-drony-perehvatchiki/">Дроны-перехватчики</Link>
                                    </div>
                                </div>
                                <Link className="header__links-item-nav" href="/category/komplektuyushchie/reaktivnye-dvigateli-dlya-dronov/">Реактивные двигатели</Link>
                                <div className="header__links-item-nav rel-menu">
                                    <Link href="/category/komplektuyushchie/">Комплектующие</Link>
                                    <div className="header__links-submenu" style={{ right: -240 }}>
                                        <Link className="header__links-item-submenu" href="/category/komplektuyushchie/kamery-dlya-fpv-dronov/">Камеры</Link>
                                        <Link className="header__links-item-submenu" href="/category/komplektuyushchie/videoperedatchiki-dlya-fpv-dronov/">Видеопередатчики</Link>
                                        <Link className="header__links-item-submenu" href="/category/komplektuyushchie/kontrollery-poleta-dlya-fpv/">Контроллеры полёта</Link>
                                        <Link className="header__links-item-submenu" href="/category/komplektuyushchie/motory-dlya-fpv-dronov/">Моторы</Link>
                                        <Link className="header__links-item-submenu" href="/category/komplektuyushchie/propellery-dlya-fpv-dronov/">Пропеллеры</Link>
                                        <Link className="header__links-item-submenu" href="/category/komplektuyushchie/ramy-dlya-fpv-dronov/">Рамы</Link>
                                        <Link className="header__links-item-submenu" href="/category/komplektuyushchie/priemniki-dlya-fpv/">Приёмники</Link>
                                        <Link className="header__links-item-submenu" href="/category/komplektuyushchie/antenny-dlya-fpv-dronov/">Антенны</Link>
                                        <Link className="header__links-item-submenu" href="/category/komplektuyushchie/mikrokompyutery/">Микрокомпьютеры</Link>
                                        <Link className="header__links-item-submenu" href="/category/komplektuyushchie/reaktivnye-dvigateli-dlya-dronov/">Реактивные двигатели</Link>
                                    </div>
                                </div>
                                <div className="header__links-item-nav rel-menu">
                                    <Link href="/category/apparatura-fpv/">Аппаратура</Link>
                                    <div className="header__links-submenu" style={{ right: -240 }}>
                                        <Link className="header__links-item-submenu" href="/category/apparatura-fpv/pulty-upravleniya-fpv-dronami/">Пульты управления</Link>
                                        <Link className="header__links-item-submenu" href="/category/apparatura-fpv/ochki-dlya-fpv-dronov/">FPV-очки</Link>
                                        <Link className="header__links-item-submenu" href="/category/apparatura-fpv/fpv-monitory/">FPV-мониторы</Link>
                                        <Link className="header__links-item-submenu" href="/category/apparatura-fpv/videopriemniki-dlya-fpv-dronov/">Видеоприёмники</Link>
                                        <Link className="header__links-item-submenu" href="/category/apparatura-fpv/moduli-dlya-fpv-dronov/">Модули-передатчики</Link>
                                        <Link className="header__links-item-submenu" href="/category/apparatura-fpv/retranslyatory-dlya-fpv-dronov/">Ретрансляторы</Link>
                                        <Link className="header__links-item-submenu" href="/category/apparatura-fpv/usiliteli-signala-dlya-fpv-dronov/">Усилители сигнала</Link>
                                        <Link className="header__links-item-submenu" href="/category/apparatura-fpv/optovolokno-dlya-dronov/">Оптоволокно</Link>
                                        <Link className="header__links-item-submenu" href="/category/apparatura-fpv/obnarujiteli-fpv-dronov/">Обнаружители FPV-дронов</Link>
                                        <Link className="header__links-item-submenu" href="/category/apparatura-fpv/podaviteli-fpv-dronov/">Подавители FPV-дронов</Link>
                                    </div>
                                </div>
                                <div className="header__links-item-nav rel-menu">
                                    <Link href="/category/pitanie-i-obsluzhivanie-fpv/">Питание и обслуживание</Link>
                                    <div className="header__links-submenu" style={{ right: -240 }}>
                                        <Link className="header__links-item-submenu" href="/category/pitanie-i-obsluzhivanie-fpv/akkumulyatory/">Аккумуляторы</Link>
                                        <Link className="header__links-item-submenu" href="/category/pitanie-i-obsluzhivanie-fpv/zaryadnye-ustrojstva-dlya-fpv-dronov/">Зарядные устройства</Link>
                                        <Link className="header__links-item-submenu" href="/category/pitanie-i-obsluzhivanie-fpv/nabory-instrumentov-dlya-fpv/">Наборы инструментов</Link>
                                        <Link className="header__links-item-submenu" href="/category/pitanie-i-obsluzhivanie-fpv/prochie-tovary-dlya-fpv/">Прочие товары для FPV</Link>
                                    </div>
                                </div>
                                <Link className="header__links-item-nav" href="/category/popular/">Хиты продаж</Link>
                                <Link className="header__links-item-nav" href="/category/new/">Новинки</Link>
                            </nav>
                        </div>
                    </div>

                    <SearchLine />

                    <div className="header__contacts-info">
                        <Link className="icon-action" href="mailto:order@beastfpv.ru"><img src="/icons-header/mail-new.png" alt={"mail"} /></Link>
                        <Link className='icon-action' href="tel:+74954878782"><img src="/icons-header/phone.png" alt={"phone"} /></Link>
                        <Link href="tel:+74954878782">+7 (495) 487-87-82</Link>
                    </div>
                    <div className="header__profile">
                        {/* ✅ ИСПРАВЛЕНО: используем hasFavorites из favoriteIds */}
                        <Link
                            className='icon-action header__mobile-invisible'
                            href="/favorite/"
                        >
                            <img
                                src={hasFavorites ? "/icons-header/heart-red.svg" : "/icons-header/heart.svg"}
                                alt="favorite"
                            />
                        </Link>
                        <button
                            className='icon-action header__mobile-visible header__search-toggle'
                            type="button"
                            onClick={handleSearchToggle}
                            aria-label="Открыть поиск"
                        >
                            <img src="/icons-header/search-mobile.svg" alt={"search-icon"} />
                        </button>
                        <CartIcon />
                        <Link
                            className='icon-action menu-mobile-icon header__mobile-visible'
                            href=""
                            onClick={(e) => {
                                e.preventDefault();
                                setMobileMenuOpen((prev) => {
                                    const next = !prev;
                                    if (next) setMobileSearchOpen(false);
                                    return next;
                                });
                            }}
                        >
                            <img src="/icons-header/menu-mobile.svg" alt={"menu"} />
                        </Link>
                        <AccountIcon />
                    </div>
                </div>
            </div>

            {mobileSearchOpen && (
                <div className="mobile-search__overlay" onClick={handleSearchClose} />
            )}
            <div className={`mobile-search ${mobileSearchOpen ? 'mobile-search--open' : ''}`}>
                <div className="mobile-search__header">
                    <button
                        className="mobile-search__close"
                        type="button"
                        onClick={handleSearchClose}
                        aria-label="Закрыть поиск"
                    >
                        <img
                            className="icon-cross-mobile"
                            src="/icons-header/cross-black.svg"
                            alt="close"
                        />
                    </button>
                </div>
                <div className="mobile-search__content">
                    <SearchLine isMobile onClose={handleSearchClose} isOpen={mobileSearchOpen} />
                </div>
            </div>

            <MobileMenu isOpen={mobileMenuOpen} onClose={handleMenuClose} />
        </header>
    );
};

export default Header;
