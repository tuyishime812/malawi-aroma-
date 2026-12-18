import Link from "next/link";

export default function Footer({ settings = {} }) {
  const brand = settings.brandName || "Aroma Malawi Perfumes";
  return (
    <footer>
      <div className="fg">
        <div>
          <b className="fl">{brand}</b>
          <p>{settings.tagline || "Fine fragrances, blended in Malawi."} Inspired by the lake, the land, and the warmth of home.</p>
        </div>
        <div>
          <b>Shop</b>
          <Link href="/#catalogue">Women</Link>
          <Link href="/#catalogue">Men</Link>
          <Link href="/#catalogue">Unisex</Link>
        </div>
        <div>
          <b>Support</b>
          <span>{settings.deliveryText || "We deliver across Malawi"}</span>
          <span>{settings.paymentText || "Airtel Money, TNM Mpamba, card or cash on delivery"}</span>
          <span>Contact us</span>
        </div>
        <div>
          <b>Visit</b>
          <span>{settings.location || "Lilongwe, Malawi"}</span>
          <span>{settings.hours || "Mon to Sat, 8am to 5pm"}</span>
          <span>{settings.phone || "+265 991 000 000"}</span>
        </div>
      </div>
      <p className="cp">© 2026 {brand}. All rights reserved.</p>
    </footer>
  );
}
