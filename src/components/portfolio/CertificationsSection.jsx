import { badgeImages, pdfCertificates } from '../../data/certifications';
import SkeletonImage from './SkeletonImage';

export default function CertificationsSection() {
  return (
    <section id="certifications-section">
      <h3>
        Badges &amp; Certifications
        <hr />
      </h3>
      <div className="image-certificate">
        {badgeImages.map((badge) => (
          <SkeletonImage
            key={badge.src}
            loading="lazy"
            className="imgs"
            wrapperClassName="cert-img-wrap"
            src={badge.src}
            alt={badge.alt}
          />
        ))}
      </div>
      <div className="image-certificate-object">
        {pdfCertificates.map((pdf) => (
          <object key={pdf} data={pdf} type="application/pdf" />
        ))}
      </div>
    </section>
  );
}
