import Link from "next/link";
import './Brands.scss';

const Brands = () => {
    return (
        <section className="brands">
            <div className="container brands__container">
                <div className="brands__header">
                    <h2>Официальный дистрибьютор брендов</h2>
                </div>

                <div className="brands__wrapper">
                    <div className="brands__wrapper-inner">
                        <div className="brands__item">
                            <img src="/images/brands/betafpv.png" />
                        </div>
                        <div className="brands__item">
                            <img src="/images/brands/gerpc.png" />
                        </div>
                    </div>
                </div>
            </div >
        </section >
    );
}

export default Brands;