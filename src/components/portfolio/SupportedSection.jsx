import { familyData } from '../../data/skills';
import SkeletonImage from './SkeletonImage';

export default function SupportedSection() {
  return (
    <section id="supported-section">
      <h3>
        Supported
        <hr />
      </h3>
      <div className="main-container">
        <div className="image-supported">
          <div className="wrapper-supported" id="familyWrapper">
            {familyData.map((member, idx) => (
              <div className="supported-card" key={`${member.name}-${idx}`}>
                <SkeletonImage
                  src={member.src}
                  alt={member.name}
                  className="img-supported"
                  wrapperClassName="supported-img-wrap"
                  loading="lazy"
                />
                <div className="details">
                  <h4>{member.title}</h4>
                  <p>{member.name}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
