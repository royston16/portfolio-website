import projects from "../data/projects";

const ProjectsWindowContent = () => (
  <div className="projects-content">
    <div className="projects-header">
      <div>
        <div className="projects-title">Selected Work</div>
        <div className="projects-subtitle">Search, mobile, and distributed systems projects.</div>
      </div>
      <span className="projects-count">{projects.length} projects</span>
    </div>
    {projects.map((project) => (
      <div key={project.title} className="project-card">
        <div className="project-card-header">
          <div>
            <div className="project-type">{project.type}</div>
            <div className="project-title">{project.title}</div>
          </div>
          <a
            href={project.github}
            className="github-link project-github"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${project.title} on GitHub`}
          >
            <img src="/github.png" alt="" aria-hidden="true" decoding="async" />
            GitHub
          </a>
        </div>
        <p className="project-description">{project.description}</p>
        <div className="project-tags" aria-label={`${project.title} technologies`}>
          {project.stack.map((item) => (
            <span key={item} className="project-tag">
              {item}
            </span>
          ))}
        </div>
        <ul className="project-highlights">
          {project.highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      </div>
    ))}
  </div>
);

export default ProjectsWindowContent;
