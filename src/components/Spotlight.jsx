import { useEffect, useMemo, useRef, useState } from "react";

const COMMANDS = [
  {
    id: "projects",
    label: "Projects",
    detail: "Selected work",
    icon: "/folder.png",
    type: "window",
    target: "projects",
    keywords: ["work", "portfolio", "apps"],
  },
  {
    id: "skills",
    label: "Skills",
    detail: "Languages, frameworks, and tools",
    icon: "/folder.png",
    type: "window",
    target: "skills",
    keywords: ["tech", "stack", "tools"],
  },
  {
    id: "resume",
    label: "Resume",
    detail: "PDF viewer",
    icon: "/file.png",
    type: "window",
    target: "resume",
    keywords: ["cv", "experience"],
  },
  {
    id: "terminal",
    label: "Terminal",
    detail: "Interactive command line",
    icon: "/terminal.png",
    type: "window",
    target: "terminal",
    keywords: ["shell", "commands"],
  },
  {
    id: "contact",
    label: "Contact",
    detail: "Phone, email, and profiles",
    icon: "/mail.png",
    type: "window",
    target: "contact",
    keywords: ["email", "phone"],
  },
  {
    id: "github",
    label: "GitHub",
    detail: "royston16",
    icon: "/github.png",
    type: "external",
    href: "https://github.com/royston16",
    keywords: ["code", "repo"],
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    detail: "Royston Fernandes",
    icon: "/linkedin.png",
    type: "external",
    href: "https://linkedin.com/in/royston-fernandes160900/",
    keywords: ["profile", "work"],
  },
  {
    id: "email",
    label: "Email",
    detail: "royston.fernandes1609@gmail.com",
    icon: "/mail.png",
    type: "link",
    href: "mailto:royston.fernandes1609@gmail.com",
    keywords: ["contact", "message"],
  },
];

const normalize = (value) => value.trim().toLowerCase();

const Spotlight = ({ isOpen, onClose, onOpenWindow, onNotify }) => {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  const filteredCommands = useMemo(() => {
    const term = normalize(query);
    if (!term) return COMMANDS;

    return COMMANDS.filter((command) => {
      const haystack = [command.label, command.detail, ...(command.keywords || [])]
        .join(" ")
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;

    setQuery("");
    setSelectedIndex(0);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex((current) =>
      filteredCommands.length === 0 ? 0 : Math.min(current, filteredCommands.length - 1)
    );
  }, [filteredCommands.length]);

  if (!isOpen) return null;

  const runCommand = (command) => {
    if (!command) return;

    if (command.type === "window") {
      onOpenWindow(command.target);
    } else if (command.type === "external") {
      window.open(command.href, "_blank", "noopener,noreferrer");
      onNotify(command.label, "Opened in a new tab");
    } else {
      window.location.href = command.href;
      onNotify(command.label, "Opening");
    }

    onClose();
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelectedIndex((current) =>
        filteredCommands.length === 0 ? 0 : (current + 1) % filteredCommands.length
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelectedIndex((current) =>
        filteredCommands.length === 0
          ? 0
          : (current - 1 + filteredCommands.length) % filteredCommands.length
      );
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      runCommand(filteredCommands[selectedIndex]);
    }
  };

  return (
    <div className="spotlight-shell" onPointerDown={onClose}>
      <div
        className="spotlight-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Spotlight"
        onPointerDown={(event) => event.stopPropagation()}
      >
        <div className="spotlight-search">
          <span className="spotlight-search-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search"
            aria-label="Search portfolio"
            autoComplete="off"
            spellCheck={false}
          />
          <kbd>Esc</kbd>
        </div>

        <div className="spotlight-results" role="listbox" aria-label="Portfolio actions">
          {filteredCommands.length > 0 ? (
            filteredCommands.map((command, index) => (
              <button
                key={command.id}
                type="button"
                className={`spotlight-result ${index === selectedIndex ? "is-selected" : ""}`}
                onClick={() => runCommand(command)}
                onMouseEnter={() => setSelectedIndex(index)}
                role="option"
                aria-selected={index === selectedIndex}
              >
                <img src={command.icon} alt="" aria-hidden="true" decoding="async" />
                <span>
                  <strong>{command.label}</strong>
                  <small>{command.detail}</small>
                </span>
              </button>
            ))
          ) : (
            <div className="spotlight-empty">No results</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Spotlight;
