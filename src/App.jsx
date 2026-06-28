import { Suspense, lazy, useEffect, useRef, useState } from "react";
import "./App.css";
import DraggableIcon from "./components/DraggableIcon";
import NotesWidget from "./components/NotesWidget";
import Dock from "./components/Dock";
import DraggableWindow from "./components/DraggableWindow";
import LockScreen from "./components/LockScreen";
import Spotlight from "./components/Spotlight";

const Calculator = lazy(() => import("./components/Calculator"));
const ContactWindowContent = lazy(() => import("./components/ContactWindow"));
const ProjectsWindowContent = lazy(() => import("./components/ProjectsWindow"));
const SkillsWindowContent = lazy(() => import("./components/SkillsWindow"));
const TerminalWindow = lazy(() => import("./components/TerminalWindow"));

function App() {
  const [selectedIcon, setSelectedIcon] = useState(null);
  const [openWindows, setOpenWindows] = useState([]);
  const [activeWindowId, setActiveWindowId] = useState(null);
  const [isLocked, setIsLocked] = useState(true);
  const [isSpotlightOpen, setIsSpotlightOpen] = useState(false);
  const [launchingApp, setLaunchingApp] = useState(null);
  const [toast, setToast] = useState(null);
  const [time, setTime] = useState(new Date());
  const desktopRef = useRef(null);
  const launchTimeoutRef = useRef(null);
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(max-width: 768px), (pointer: coarse)").matches;
  });
  const windowSizes = {
    resume: { width: 740, height: 680 },
    projects: { width: 760, height: 560 },
    skills: { width: 720, height: 540 },
    contact: { width: 420, height: 320 },
    calculator: { width: 340, height: 520 },
    terminal: { width: 720, height: 480 },
  };
  const dockAppIds = ["terminal", "contact", "calculator"];
  const windowLabels = {
    resume: "Resume",
    projects: "Projects",
    skills: "Skills",
    contact: "Contact",
    calculator: "Calculator",
    terminal: "Terminal",
  };
  const mobileQuickActions = [
    { id: "projects", label: "Projects", detail: "Selected work", img: "/folder.png" },
    { id: "resume", label: "Resume", detail: "PDF viewer", img: "/file.png" },
    { id: "skills", label: "Skills", detail: "Tech stack", img: "/folder.png" },
    { id: "contact", label: "Contact", detail: "Email and links", img: "/mail.png" },
  ];

  const getWindowPosition = (type, index) => {
    const fallback = { x: 140 + index * 24, y: 100 + index * 24 };
    if (typeof window === "undefined") return fallback;

    const padding = 24;
    const { width, height } = windowSizes[type] || { width: 520, height: 420 };
    const xBase = Math.max(padding, (window.innerWidth - width) / 2);
    const yBase = Math.max(60, (window.innerHeight - height) / 2);
    const maxX = Math.max(padding, window.innerWidth - width - padding);
    const maxY = Math.max(60, window.innerHeight - height - padding);
    const offset = index * 24;
    return {
      x: Math.min(xBase + offset, maxX),
      y: Math.min(yBase + offset, maxY),
    };
  };

  // Desktop icons
  const icons = [
    { id: "resume", label: "Resume", img: "/file.png", position: { x: 24, y: 120 } },
    { id: "skills", label: "Skills", img: "/folder.png", position: { x: 24, y: 240 } },
    { id: "projects", label: "Projects", img: "/folder.png", position: { x: 24, y: 360 } },
    { id: "terminal", label: "Terminal", img: "/terminal.png", position: { x: 24, y: 480 } },
    { id: "contact", label: "Contact", img: "/mail.png", position: { x: 24, y: 600 } },
  ];

  useEffect(() => {
    // Update time every second
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (isLocked) return;

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsSpotlightOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLocked]);

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    return () => {
      if (launchTimeoutRef.current) {
        window.clearTimeout(launchTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(max-width: 768px), (pointer: coarse)");
    const handleChange = () => setIsMobile(mediaQuery.matches);
    handleChange();

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }
    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  const showToast = (title, detail) => {
    setToast({ id: `${title}-${Date.now()}`, title, detail });
  };

  const triggerLaunchFeedback = (type) => {
    if (!dockAppIds.includes(type)) return;

    if (launchTimeoutRef.current) {
      window.clearTimeout(launchTimeoutRef.current);
    }

    setLaunchingApp(type);
    launchTimeoutRef.current = window.setTimeout(() => setLaunchingApp(null), 720);
  };

  const handleDesktopPointerMove = (event) => {
    if (isMobile || !desktopRef.current) return;

    const rect = desktopRef.current.getBoundingClientRect();
    desktopRef.current.style.setProperty("--pointer-x", `${event.clientX - rect.left}px`);
    desktopRef.current.style.setProperty("--pointer-y", `${event.clientY - rect.top}px`);
  };

  const handleUnlock = () => {
    setIsLocked(false);
    if (!isMobile) {
      showToast("Welcome back", "Portfolio ready");
    }
  };

  // Double-click to open new window
  const handleIconDoubleClick = (type) => {
    setOpenWindows((prev) => {
      const existingIndex = prev.findIndex((window) => window.type === type);
      if (existingIndex !== -1) {
        const next = [...prev];
        const existing = {
          ...next[existingIndex],
          isMinimized: false,
        };
        next.splice(existingIndex, 1);
        next.push(existing);
        setActiveWindowId(existing.id);
        return next;
      }

      const newWindow = {
        id: `${type}-${Date.now()}`,
        type,
        position: getWindowPosition(type, prev.length),
        isMinimized: false,
        isMaximized: false,
      };
      setActiveWindowId(newWindow.id);
      return [...prev, newWindow];
    });
  };

  const handleOpenWindow = (type, source = "desktop") => {
    triggerLaunchFeedback(type);
    handleIconDoubleClick(type);

    if (source === "spotlight") {
      showToast(windowLabels[type] || "Window", "Opened from Spotlight");
    }
  };

  // Close a window
  const handleCloseWindow = (windowId) => {
    setOpenWindows((prev) => prev.filter((w) => w.id !== windowId));
    setActiveWindowId((prev) => (prev === windowId ? null : prev));
  };

  const handleMinimizeWindow = (windowId) => {
    setOpenWindows((prev) =>
      prev.map((window) =>
        window.id === windowId ? { ...window, isMinimized: true } : window
      )
    );
    setActiveWindowId((prev) => (prev === windowId ? null : prev));
  };

  const handleToggleMaximize = (windowId) => {
    setOpenWindows((prev) =>
      prev.map((window) =>
        window.id === windowId ? { ...window, isMaximized: !window.isMaximized } : window
      )
    );
    setActiveWindowId(windowId);
  };

  const handleFocusWindow = (windowId) => {
    setOpenWindows((prev) => {
      const index = prev.findIndex((window) => window.id === windowId);
      if (index === -1) return prev;
      const next = [...prev];
      const [focused] = next.splice(index, 1);
      next.push(focused);
      return next;
    });
    setActiveWindowId(windowId);
  };

  return (
    <>
      <div
        ref={desktopRef}
        className={`desktop ${isLocked ? "is-locked" : "is-live"}`}
        onPointerMove={handleDesktopPointerMove}
        onPointerDown={() => {
          setSelectedIcon(null);
          setActiveWindowId(null);
        }}
      >
        <div className="desktop-ambient" aria-hidden="true">
          <span className="ambient-line ambient-line-one" />
          <span className="ambient-line ambient-line-two" />
        </div>

        {/* TOP BAR */}
        <div className="top-bar">
          <div className="menu-left">
            <span className="apple-logo"></span>
            <span className="menu-item">Finder</span>
            <span className="menu-item">File</span>
            <span className="menu-item">Edit</span>
            <span className="menu-item">View</span>
          </div>
          <div className="menu-right">
            <button
              type="button"
              className="spotlight-trigger"
              onClick={() => setIsSpotlightOpen(true)}
              onPointerDown={(event) => event.stopPropagation()}
              aria-label="Open Spotlight launcher"
              title="Spotlight"
            >
              <span className="spotlight-lens" aria-hidden="true" />
            </button>
            <img
              src="/toolbar.png"
              alt=""
              aria-hidden="true"
              className="toolbar"
              draggable="false"
              decoding="async"
            />
            <span className="menu-item-time">
              {time.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })}{" "}
              {time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
        </div>

        <div className="desktop-content">
          {isMobile && !isLocked && (
            <section
              className="mobile-command-center"
              aria-label="Quick actions"
              onPointerDown={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="mobile-search-card"
                onClick={() => setIsSpotlightOpen(true)}
                aria-label="Search portfolio"
              >
                <span className="mobile-search-icon" aria-hidden="true" />
                <span>
                  <strong>Search portfolio</strong>
                  <small>Projects, skills, resume, contact</small>
                </span>
              </button>

              <div className="mobile-quick-grid">
                {mobileQuickActions.map((action) => (
                  <button
                    key={action.id}
                    type="button"
                    className="mobile-quick-action"
                    onClick={() => handleOpenWindow(action.id, "mobile")}
                  >
                    <img src={action.img} alt="" aria-hidden="true" decoding="async" />
                    <span>
                      <strong>{action.label}</strong>
                      <small>{action.detail}</small>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          <div className="desktop-notes">
            <NotesWidget isMobile={isMobile} />
          </div>

          <div className="desktop-icons">
            {icons.map((icon, index) => (
              <DraggableIcon
                key={icon.id}
                icon={icon}
                selected={selectedIcon === icon.id}
                onClick={() => setSelectedIcon(icon.id)}
                onDoubleClick={() => handleOpenWindow(icon.id)}
                style={{
                  left: icon.position.x,
                  top: icon.position.y,
                  "--icon-index": index,
                }}
                isMobile={isMobile}
              />
            ))}
          </div>
        </div>

        {/* WINDOWS */}
        {openWindows.map((window) => {
          const windowType = window.type;
          let content;

          switch (windowType) {
            case "calculator":
              content = <Calculator isActive={activeWindowId === window.id} />;
              break;
            case "resume":
              content = <iframe src="/resume.pdf" className="pdf-viewer" title="Resume" />;
              break;
            case "contact":
              content = <ContactWindowContent />;
              break;
            case "skills":
              content = <SkillsWindowContent />;
              break;
            case "projects":
              content = <ProjectsWindowContent />;
              break;
            case "terminal":
              content = (
                <TerminalWindow
                  onOpenWindow={(type) => handleOpenWindow(type, "terminal")}
                  isActive={activeWindowId === window.id}
                  isMobile={isMobile}
                />
              );
              break;
            default:
              content = <div className="window-loading">Content not found.</div>;
          }

          return (
            <DraggableWindow
              key={window.id}
              title={windowType.charAt(0).toUpperCase() + windowType.slice(1)}
              windowType={windowType}
              content={
                <Suspense fallback={<div className="window-loading">Loading...</div>}>
                  {content}
                </Suspense>
              }
              onClose={() => handleCloseWindow(window.id)}
              onFocus={() => handleFocusWindow(window.id)}
              onMinimize={() => handleMinimizeWindow(window.id)}
              onMaximize={() => handleToggleMaximize(window.id)}
              isActive={activeWindowId === window.id}
              isMaximized={window.isMaximized}
              isMinimized={window.isMinimized}
              defaultPosition={window.position}
              isMobile={isMobile}
            />
          );
        })}

        {/* DOCK */}
        <Dock
          onOpenContact={() => handleOpenWindow("contact")}
          onOpenCalculator={() => handleOpenWindow("calculator")}
          onOpenTerminal={() => handleOpenWindow("terminal")}
          openApps={openWindows.map((window) => window.type)}
          launchingApp={launchingApp}
        />
        {/* ICON ATTRIBUTION */}
        <div className="icon-attribution">
          <a target="_blank" rel="noopener noreferrer" href="https://icons8.com/">
            All Icons
          </a>{" "}
          by{" "}
          <a target="_blank" rel="noopener noreferrer" href="https://icons8.com">
            Icons8
          </a>
        </div>
      </div>
      <Spotlight
        isOpen={isSpotlightOpen}
        onClose={() => setIsSpotlightOpen(false)}
        onOpenWindow={(type) => handleOpenWindow(type, "spotlight")}
        onNotify={showToast}
      />
      {toast && (
        <div className="system-toast" role="status" aria-live="polite">
          <strong>{toast.title}</strong>
          <span>{toast.detail}</span>
        </div>
      )}
      {isLocked && <LockScreen time={time} onUnlock={handleUnlock} />}
    </>
  );
}

export default App;
