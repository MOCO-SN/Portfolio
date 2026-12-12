import SkeletonImage from './SkeletonImage';

export default function AboutSection() {
  return (
    <section id="about-section">
      <h3>
        About
        <hr />
      </h3>
      <div className="main">
        <SkeletonImage
          loading="eager"
          src="/photos/img_1.jpg"
          alt="Sachin Patel - Software Developer Profile"
          wrapperClassName="about-img-wrap"
        />
        <h4>I&apos;m Sachin Patel</h4>
        <div className="text-wrapper">
          <div>I&apos;m working as </div>
          <div className="change-text">
            a Developer, Gamer &amp; Creator
          </div>
        </div>
      </div>
    </section>
  );
}
