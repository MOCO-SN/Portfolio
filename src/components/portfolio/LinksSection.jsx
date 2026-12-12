import { Link } from 'react-router-dom';

export default function LinksSection() {
  return (
    <section id="links-section">
      <h3>
        Links
        <hr />
      </h3>

      <div className="links-main">
        <a href="https://software.mocosn.in/">
          <button className="button-85" type="button">
            Software&apos;s
          </button>
        </a>
        <a href="https://linktree.mocosn.in/">
          <button className="button-85" type="button">
            Link Tree
          </button>
        </a>
        <Link to="/login">
          <button className="button-85" type="button">
            Love
          </button>
        </Link>
        <Link to="/error">
          <button className="button-85" type="button">
            Family Picture
          </button>
        </Link>
      </div>

      <hr className="link-media-hr" />

      <div className="link-media">
        <a href="https://github.com/MOCO-SN" target="_blank" rel="noreferrer">
          <ion-icon name="logo-github" />
        </a>
        <a href="https://twitter.com/" target="_blank" rel="noreferrer">
          <ion-icon name="logo-twitter" />
        </a>
        <a
          href="https://www.linkedin.com/in/sachin-patel-b5106a295"
          target="_blank"
          rel="noreferrer"
        >
          <ion-icon name="logo-linkedin" />
        </a>
        <a
          href="https://www.instagram.com/_sachin_2006_01/"
          target="_blank"
          rel="noreferrer"
        >
          <ion-icon name="logo-instagram" />
        </a>
      </div>

      <hr />

      <p className="links-text">
        <u>
          This Website is Made by Sachin Patel.
          <br />
          This Website is Made for show only Personal Profile.
          <br />
          This profile is not a private.
        </u>
      </p>
    </section>
  );
}
