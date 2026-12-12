import {
  educationTimeline,
  handsOnTools,
  programmingLanguages,
} from '../../data/skills';
import SkeletonImage from './SkeletonImage';

function SkillGrid({ items, id }) {
  return (
    <div className="tools-card-grid" id={id}>
      {items.map((item) => (
        <div className="tool-card" key={item.name}>
          <SkeletonImage
            className="tool-card-icon"
            wrapperClassName="tool-card-icon-wrap"
            src={item.icon}
            alt={item.alt}
            loading="lazy"
          />
          <div className="tool-card-name">{item.name}</div>
          <div className="tool-card-category">{item.category}</div>
          <div className="tool-card-progress-wrap">
            <div
              className="tool-card-progress-bar"
              style={{ width: `${item.pct}%` }}
            />
            <span className="tool-card-pct">{item.pct}%</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function EducationSkillsSection() {
  return (
    <section id="education-section">
      <h3>
        Education
        <hr />
      </h3>
      <div className="edu-main">
        <div className="card-section" id="feels">
          <div className="card-content">
            <div className="card-Subtitle">Time-Line</div>
            <div className="card-timeline">
              {educationTimeline.map((item) => (
                <div className="card-item" data-year={item.year} key={`${item.year}-${item.title}`}>
                  <div className="card-item-title">
                    {item.title}
                    {item.sup && <sup>{item.sup}</sup>}
                    {item.titleSuffix || ''}
                    <span />
                  </div>
                  <div className="card-item-desc">
                    {item.desc}
                    {item.link && (
                      <>
                        <br />
                        <a href={item.link} target="_blank" rel="noreferrer">
                          <u>View</u>
                        </a>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <h3>
        Skills
        <hr />
      </h3>
      <div className="lang">
        <h5>
          <i className="fas fa-code" /> Programming Languages
        </h5>
        <SkillGrid items={programmingLanguages} id="realLang" />
      </div>

      <div className="tools">
        <h5>
          <i className="fas fa-tools" /> Hand&apos;s on Tool
        </h5>
        <SkillGrid items={handsOnTools} id="realTools" />
      </div>
    </section>
  );
}
