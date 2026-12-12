import { useEffect, useState } from 'react';
import SkeletonImage from './SkeletonImage';

const NAV_ITEMS = [
  { href: '#home-section', label: 'Home' },
  { href: '#about-section', label: 'About' },
  { href: '#education-section', label: 'Education' },
  { href: '#certifications-section', label: 'Certifications' },
  { href: '#supported-section', label: 'Supported' },
  { href: '#projects-section', label: 'Projects' },
  { href: '#photos-section', label: 'Photos' },
  { href: '#blog-section', label: 'Blog' },
  { href: '#links-section', label: 'Links' },
];

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState('#home-section');

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : 'auto';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isMenuOpen]);

  const toggleMenu = () => setIsMenuOpen((prev) => !prev);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <>
      <div className="topnav">
        <div className="logo">
          <img
            src="/topnav-logo.png"
            alt="Mocosn Logo"
            className="topnav-logo-img"
            loading="eager"
          />
        </div>
        <div className="menu">
          <button type="button" onClick={toggleMenu} aria-label="Toggle Menu">
            <ion-icon name="menu-outline" />
          </button>
        </div>
      </div>

      <div className="nav">
        <div className="sidenav">
          <div className="logo_side">
            <SkeletonImage
              src="/faviconold.png"
              alt="Sachin Logo"
              loading="eager"
              animateOnScroll={false}
              wrapperClassName="logo-side-img-wrap"
            />
          </div>
          <ul>
            {NAV_ITEMS.map((item) => (
              <li
                key={item.href}
                className={`list${activeHref === item.href ? ' active' : ''}`}
                onClick={() => setActiveHref(item.href)}
              >
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div
        id="mySidenav"
        className="phone_nav"
        style={{ width: isMenuOpen ? '250px' : '0px' }}
      >
        <a
          href="#close"
          className="closebtn"
          onClick={(e) => {
            e.preventDefault();
            closeMenu();
          }}
        >
          &times;
        </a>
        {NAV_ITEMS.map((item) => (
          <a
            key={item.href}
            className="phone_navi"
            href={item.href}
            onClick={() => {
              setActiveHref(item.href);
              closeMenu();
            }}
          >
            {item.label}
          </a>
        ))}
      </div>
    </>
  );
}
