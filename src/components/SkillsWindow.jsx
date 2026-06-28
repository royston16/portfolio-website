import skills from "../data/skills";

const SkillsWindowContent = () => (
  <div className="skills-window">
    <div className="skills-header">
      <div>
        <div className="skills-title">Skills</div>
        <div className="skills-subtitle">Practical tools I use to ship web, mobile, and backend systems.</div>
      </div>
      <div className="skills-pill">Production focused</div>
    </div>
    <div className="skills-summary">
      <div>
        <span>Frontend</span>
        <strong>React interfaces with clear, responsive workflows.</strong>
      </div>
      <div>
        <span>Backend</span>
        <strong>Python, Java, databases, APIs, and distributed systems.</strong>
      </div>
      <div>
        <span>Delivery</span>
        <strong>Docker, Git, observability, testing, and cloud tooling.</strong>
      </div>
    </div>
    <div className="skills-grid">
      {Object.entries(skills).map(([category, items]) => (
        <div key={category} className="skills-card">
          <div className="skills-card-title">{category}</div>
          <div className="skills-tags">
            {items.map((skill) => (
              <span key={skill} className="skills-tag">
                {skill}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default SkillsWindowContent;
