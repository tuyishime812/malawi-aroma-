import Link from "next/link";

export default function Footer() {
  return (
    <footer>
      <div className="fg">
        <div>
          <b className="fl">Aroma Malawi Perfumes</b>
          <p>Fine fragrances, blended in Malawi. Inspired by the lake, the land, and the warmth of home.</p>
        </div>
        <div>
          <b>Shop</b>
          <Link href="/#catalogue">Women</Link>
          <Link href="/#catalogue">Men</Link>
          <Link href="/#catalogue">Unisex</Link>
        </div>
        <div>
          <b>Support</b>
          <span>Delivery information</span>
          <span>Returns</span>
          <span>Contact us</span>
        </div>
        <div>
          <b>Visit</b>
          <span>Lilongwe, Malawi</span>
          <span>Mon to Sat, 8am to 5pm</span>
          <span>+265 991 000 000</span>
        </div>
      </div>
      <p className="cp">© 2026 Aroma Malawi Perfumes. All rights reserved.</p>
    </footer>
  );
}
