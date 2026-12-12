import { Link } from 'react-router-dom';
import { projects } from '../../data/projects';

export default function ProjectsSection() {
  return (
    <section id="projects-section">
      <h3>
        Projects
        <hr />
      </h3>
      <div className="project-container">
        <div id="projectList" className="project-list">
          {projects.map((project) => {
            const isInternal = project.demoLink.startsWith('/');
            return (
              <div className="project-card" key={project.id}>
                <h4>{project.title}</h4>
                <p>{project.description}</p>
                <div className="project-tech-stack">
                  {project.techStack.slice(0, 3).map((tech) => (
                    <span className="tech-tag" key={tech}>
                      {tech}
                    </span>
                  ))}
                  {project.techStack.length > 3 && (
                    <span className="tech-tag">
                      +{project.techStack.length - 3}
                    </span>
                  )}
                </div>
                <div className="project-buttons">
                  {isInternal ? (
                    <Link to={project.demoLink} className="demo-btn">
                      Live Demo
                    </Link>
                  ) : (
                    <a
                      href={project.demoLink}
                      target="_blank"
                      rel="noreferrer"
                      className="demo-btn"
                    >
                      Live Demo
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
