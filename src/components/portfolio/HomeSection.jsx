import SkeletonImage from './SkeletonImage';

export default function HomeSection() {
  return (
    <section id="home-section">
      <div className="image-container">
        <SkeletonImage
          className="img-hero"
          wrapperClassName="hero-img-wrap"
          src="/photos/new.jpg"
          alt="Sachin Patel - Portfolio Hero Image"
          loading="eager"
          animateOnScroll={false}
        />
        <div className="overlay">
          <h2>Welcome!</h2>
          <h1
            className="hero-name"
            style={{
              fontSize: '45px',
              margin: '10px 0',
              color: '#ffffff',
              textShadow: '2px 2px 4px rgba(0,0,0,0.6)',
            }}
          >
            I&apos;m Sachin Patel
          </h1>
          <p>Software Developer &amp; Electronics Engineer</p>
          <a target="_blank" rel="noreferrer" href="/res/cv.pdf">
            <button type="button">Download Resume or CV.</button>
          </a>
        </div>
      </div>
    </section>
  );
}
