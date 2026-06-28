const projects = [
  {
    title: "ASU CourseFinder",
    type: "Full-stack search app",
    description:
      "A natural-language course search tool that helps ASU students find classes using conversational filters instead of rigid forms.",
    stack: ["React", "Flask", "Elasticsearch", "Python", "OpenAI API"],
    highlights: [
      "Converted plain-English queries into structured course filters.",
      "Returned schedules, prerequisites, seat availability, and fuzzy matches.",
      "Separated the React interface from a Python search API for cleaner scaling.",
    ],
    github: "https://github.com/royston16/ASU-Natural-Language-Course-Query",
  },
  {
    title: "Tic-Tac-Toe",
    type: "Android game",
    description:
      "A Kotlin Android game with single-player, local multiplayer, Bluetooth multiplayer, and persistent match statistics.",
    stack: ["Kotlin", "Android", "Bluetooth APIs", "SQLite"],
    highlights: [
      "Built wireless two-player gameplay with Bluetooth connectivity.",
      "Persisted game statistics locally with SQLite.",
      "Split game, Bluetooth, and stats concerns into maintainable activities.",
    ],
    github: "https://github.com/royston16/android-tic-tac-toe",
  },
  {
    title: "Nomadic Health Solutions",
    type: "Distributed healthcare platform",
    description:
      "A transaction management system for healthcare data, focused on consistency, security, fault tolerance, and observability.",
    stack: ["Python", "Django", "PostgreSQL", "Docker", "Grafana", "Prometheus"],
    highlights: [
      "Used horizontal sharding and two-phase commit for distributed writes.",
      "Added failover planning, RBAC, SSL/TLS, and column-level encryption.",
      "Instrumented database and system health with Grafana and Prometheus.",
    ],
    github: "https://github.com/royston16",
  },
  {
    title: "Health Monitoring Context Monitor",
    type: "Context-aware Android app",
    description:
      "A Kotlin health monitor that estimates heart and respiratory rates from simulated sensor data and tracks symptoms over time.",
    stack: ["Kotlin", "Android", "SQLite", "Sensor data"],
    highlights: [
      "Processed video and accelerometer datasets for vital-sign estimates.",
      "Stored measurements and symptom logs in a custom SQLite database.",
      "Designed a simple workflow for repeated health check-ins.",
    ],
    github: "https://github.com/royston16",
  },
];

export default projects;
  
