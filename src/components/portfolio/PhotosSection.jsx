import { useEffect, useState } from 'react';
import { photos } from '../../data/photos';
import SkeletonImage from './SkeletonImage';

export default function PhotosSection() {
  const [modalSrc, setModalSrc] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setModalSrc('');
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <section id="photos-section">
      <h3>
        Photos
        <hr />
      </h3>
      <div className="image-grid" id="imageGrid">
        {photos.map((imgData) => (
          <div className="image-item" key={imgData.src}>
            <SkeletonImage
              src={imgData.src}
              alt={imgData.alt}
              className="img"
              wrapperClassName="photo-img-wrap"
              loading="lazy"
              onClick={() => setModalSrc(imgData.src)}
            />
            <div className="image-info">{imgData.alt}</div>
          </div>
        ))}
      </div>

      <div
        id="imageModal"
        className="modal"
        style={{ display: modalSrc ? 'flex' : 'none' }}
        onClick={(e) => {
          if (e.target === e.currentTarget || e.target.classList.contains('close')) {
            setModalSrc('');
          }
        }}
      >
        <span className="close" onClick={() => setModalSrc('')}>
          &times;
        </span>
        {modalSrc && (
          <SkeletonImage
            className="modal-content"
            wrapperClassName="modal-img-wrap"
            src={modalSrc}
            alt="Preview"
            loading="eager"
            animateOnScroll={false}
          />
        )}
      </div>
    </section>
  );
}
