import { useEffect, useRef, useState } from "react";
import Unit01Hero, { SYSTEM_PROMPT } from "../UNIT-01.jsx";

export async function requestLocalReply(payload) {
  const response = await fetch("/api/unit-01", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Local UNIT-01 request failed with ${response.status}`);
  }

  const data = await response.json();
  return data.reply;
}

const stageStyle = {
  height: "100dvh",
  padding: 0,
  boxSizing: "border-box",
  overflow: "hidden",
  background:
    "radial-gradient(circle at 50% 0%, rgba(130,245,230,0.12), transparent 28%), radial-gradient(circle at 20% 20%, rgba(122,160,255,0.12), transparent 24%), #07101a",
  color: "#eef6ff",
  fontFamily: "'Courier New', monospace",
};

const AGENTS = [
  {
    id: "unit-01",
    name: "UNIT-01",
    role: "Orchestrator",
    initialSpeech: "I run point. Ask me where to start and I will route you.",
    placeholder: "Ask the orchestrator...",
    systemPrompt: `${SYSTEM_PROMPT}

You are the orchestrator version of UNIT-01.
Focus on triage, routing, and giving people the best next question to ask.
Speak like a sharp front-desk animatronic guide with dry charm.`,
    avatar: {
      variant: "orb",
      accent: "#82f5e6",
      accentSoft: "rgba(130,245,230,0.18)",
      secondaryGlow: "rgba(129,154,214,0.22)",
      roleText: "#93d8d0",
      buttonBg: "#82f5e6",
      buttonText: "#09141f",
      irisOuter: "#6beed9",
      irisInner: "#36d7bd",
      headGlow: "rgba(107, 238, 217, 0.34)",
      bodyFill: "#d4fff6",
      bodyStroke: "#6fb7ad",
      bodyHighlightFill: "rgba(255,255,255,0.28)",
      headRx: 68,
      headRy: 76,
    },
  },
  {
    id: "unit-02",
    name: "UNIT-02",
    role: "Researcher",
    initialSpeech: "I collect signals. Ask me about Hartley's projects, systems, or technical background.",
    placeholder: "Ask the researcher...",
    systemPrompt: `${SYSTEM_PROMPT}

You are the researcher version of UNIT-01.
Focus on context, project details, technical decisions, and why Hartley's work is interesting.
Stay concise, curious, and specific.`,
    avatar: {
      variant: "tall",
      accent: "#8ab8ff",
      accentSoft: "rgba(138,184,255,0.18)",
      secondaryGlow: "rgba(150,130,245,0.18)",
      roleText: "#a9bbf4",
      panelBorder: "#4f6ea8",
      inputBorder: "#4f6ea8",
      buttonBg: "#8ab8ff",
      buttonText: "#0d1730",
      finStroke: "#8ea9cf",
      headStroke: "#7e99c1",
      irisOuter: "#8ab8ff",
      irisInner: "#628cff",
      headGlow: "rgba(138, 184, 255, 0.34)",
      bodyFill: "#e7f0ff",
      bodyStroke: "#7594c3",
      bodyHighlightFill: "rgba(255,255,255,0.24)",
      eyeTilt: 2,
      headRx: 66,
      headRy: 78,
      eyeRx: 22,
    },
  },
  {
    id: "unit-03",
    name: "UNIT-03",
    role: "Builder",
    initialSpeech: "I think in mechanisms. Ask me how something would be built or shipped.",
    placeholder: "Ask the builder...",
    systemPrompt: `${SYSTEM_PROMPT}

You are the builder version of UNIT-01.
Focus on implementation, architecture, shipping strategy, and pragmatic execution.
Keep answers short but grounded in how real systems get built.`,
    avatar: {
      variant: "heavy",
      accent: "#ffb38a",
      accentSoft: "rgba(255,179,138,0.18)",
      secondaryGlow: "rgba(255,120,160,0.16)",
      roleText: "#f0b39d",
      panelBorder: "#8b655c",
      inputBorder: "#8b655c",
      buttonBg: "#ffb38a",
      buttonText: "#25120f",
      finFill: "#fff1e8",
      finStroke: "#bc978c",
      headFill: "#fff8f4",
      headStroke: "#b79489",
      irisOuter: "#ffb38a",
      irisInner: "#ff8c6c",
      headGlow: "rgba(255, 179, 138, 0.34)",
      bodyFill: "#fff0e7",
      bodyStroke: "#b58f81",
      bodyHighlightFill: "rgba(255,255,255,0.2)",
      eyeTilt: 3,
      headCy: 92,
      headRx: 72,
      headRy: 78,
      eyeRy: 28,
    },
  },
];

const RELAY_TARGETS = {
  "unit-01": { forward: "unit-02", back: "unit-03" },
  "unit-02": { forward: "unit-03", back: "unit-01" },
  "unit-03": { forward: "unit-01", back: "unit-02" },
};

const ROOM_LAYOUT = {
  "unit-01": {
    left: "8%",
    top: "42%",
    width: "27%",
    anchorX: 22,
    anchorY: 64,
    animation: "room-float-left 7.2s ease-in-out infinite",
  },
  "unit-02": {
    left: "36.5%",
    top: "10%",
    width: "27%",
    anchorX: 50,
    anchorY: 30,
    animation: "room-float-top 8.2s ease-in-out infinite",
  },
  "unit-03": {
    left: "65%",
    top: "41%",
    width: "27%",
    anchorX: 78,
    anchorY: 63,
    animation: "room-float-right 6.8s ease-in-out infinite",
  },
};

const roomShellStyle = {
  width: "100%",
  height: "100dvh",
  margin: "0 auto",
  borderRadius: 0,
  overflow: "hidden",
  background:
    "radial-gradient(circle at 50% 50%, rgba(130,245,230,0.08), transparent 24%), linear-gradient(180deg, rgba(16, 24, 39, 0.98), rgba(7, 13, 23, 0.98))",
  display: "flex",
  flexDirection: "column",
};

const roomHudStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  gap: "12px",
  padding: "12px 14px 8px",
  position: "relative",
  zIndex: 3,
};

const roomLabelStyle = {
  color: "#8cf5e5",
  textTransform: "uppercase",
  letterSpacing: "0.14em",
  fontSize: "10px",
};

const roomContentStyle = {
  position: "relative",
  flex: 1,
  minHeight: 0,
  overflow: "hidden",
};

const breakerPanelStyle = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  padding: "8px 11px",
  borderRadius: "14px",
  border: "1px solid rgba(125, 162, 204, 0.28)",
  background: "rgba(13, 20, 32, 0.82)",
  boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.02)",
};

const openFloorStyle = {
  position: "absolute",
  inset: 0,
  overflow: "hidden",
};

const networkLayerStyle = {
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
  pointerEvents: "none",
};

const floorGlowStyle = {
  position: "relative",
  width: "100%",
  height: "100%",
  background:
    "radial-gradient(circle at 50% 68%, rgba(130,245,230,0.08), transparent 20%), radial-gradient(circle at 50% 88%, rgba(138,184,255,0.08), transparent 28%)",
};

const floorDeckStyle = {
  position: "absolute",
  inset: "72px 0 84px",
  overflow: "hidden",
};

const floorMetaStyle = {
  position: "absolute",
  left: "50%",
  top: "18%",
  transform: "translateX(-50%)",
  display: "grid",
  gap: "6px",
  justifyItems: "center",
  textAlign: "center",
  pointerEvents: "none",
};

const liveFeedRailStyle = {
  position: "absolute",
  left: "18px",
  right: "18px",
  bottom: "14px",
  zIndex: 4,
  display: "grid",
  gap: "8px",
};

const liveFeedStripStyle = {
  display: "grid",
  gridTemplateColumns: "160px minmax(0, 1fr)",
  alignItems: "stretch",
  gap: "10px",
};

const liveFeedLabelStyle = {
  borderRadius: "18px",
  border: "1px solid rgba(125, 162, 204, 0.22)",
  background: "rgba(10, 16, 27, 0.8)",
  padding: "12px 14px",
  display: "grid",
  alignContent: "center",
};

const liveFeedListStyle = {
  borderRadius: "18px",
  overflow: "hidden",
  border: "1px solid rgba(125, 162, 204, 0.2)",
  background: "rgba(10, 16, 27, 0.7)",
  display: "flex",
  gap: "8px",
  alignItems: "center",
  padding: "10px 12px",
};

const composerDockStyle = {
  display: "grid",
  gridTemplateColumns: "220px minmax(0, 1fr) auto",
  gap: "10px",
  alignItems: "center",
  borderRadius: "18px",
  border: "1px solid rgba(125, 162, 204, 0.22)",
  background: "rgba(10, 16, 27, 0.84)",
  padding: "10px 12px",
};

const targetRailStyle = {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
};

const sharedInputStyle = {
  width: "100%",
  minWidth: 0,
  background: "#101a29",
  border: "1px solid rgba(125, 162, 204, 0.26)",
  borderRadius: "12px",
  padding: "10px 12px",
  color: "#edf5ff",
  fontSize: "12px",
  fontFamily: "'Courier New', monospace",
  outline: "none",
  boxSizing: "border-box",
};

const sharedButtonStyle = {
  border: "none",
  borderRadius: "12px",
  padding: "10px 14px",
  fontSize: "12px",
  fontWeight: "bold",
  fontFamily: "'Courier New', monospace",
  cursor: "pointer",
};

const agentPodStyle = {
  position: "absolute",
  minWidth: 0,
  zIndex: 2,
};

const agentHaloStyle = {
  position: "absolute",
  inset: "32px 14px 22px",
  borderRadius: "999px",
  background: "radial-gradient(circle at 50% 50%, rgba(130,245,230,0.12), transparent 66%)",
  filter: "blur(12px)",
  pointerEvents: "none",
};

const agentStateBadgeStyle = {
  position: "absolute",
  right: "12px",
  top: "4px",
  zIndex: 3,
  padding: "6px 10px",
  borderRadius: "999px",
  border: "1px solid rgba(125, 162, 204, 0.22)",
  background: "rgba(9, 15, 25, 0.82)",
  fontSize: "10px",
  textTransform: "uppercase",
  letterSpacing: "0.1em",
  color: "#b6c9df",
};

const RELAY_LIMIT = 6;
const BREAKER_COOLDOWN_MS = 4000;
const RELAY_WINDOW_MS = 6000;

function PulseOverlay({ activeRelay }) {
  if (!activeRelay) return null;

  const fromAgent = AGENTS.find((agent) => agent.name === activeRelay.from);
  const toAgent = AGENTS.find((agent) => agent.name === activeRelay.to);
  const from = fromAgent ? ROOM_LAYOUT[fromAgent.id] : null;
  const to = toAgent ? ROOM_LAYOUT[toAgent.id] : null;

  if (!from || !to) return null;

  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" style={networkLayerStyle}>
      <defs>
        <linearGradient id="relay-active-line" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(130,245,230,0.18)" />
          <stop offset="100%" stopColor="rgba(255,179,138,0.24)" />
        </linearGradient>
      </defs>
      <line
        x1={from.anchorX}
        y1={from.anchorY}
        x2={to.anchorX}
        y2={to.anchorY}
        stroke="url(#relay-active-line)"
        strokeWidth="0.8"
      />
      <circle r="1.4" fill="#82f5e6">
        <animateMotion dur="0.9s" repeatCount="1" path={`M ${from.anchorX} ${from.anchorY} L ${to.anchorX} ${to.anchorY}`} />
      </circle>
    </svg>
  );
}

export default function App() {
  const [agentStates, setAgentStates] = useState(
    Object.fromEntries(AGENTS.map((agent) => [agent.id, "idle"]))
  );
  const [selectedAgentId, setSelectedAgentId] = useState("unit-01");
  const [sharedInput, setSharedInput] = useState("");
  const [relayLog, setRelayLog] = useState([
    "room online :: agents can relay across the control bus",
  ]);
  const [activeRelay, setActiveRelay] = useState(null);
  const [breakerOpen, setBreakerOpen] = useState(false);
  const [relayCount, setRelayCount] = useState(0);
  const messageLengthsRef = useRef(Object.fromEntries(AGENTS.map((agent) => [agent.id, 0])));
  const relayTimesRef = useRef([]);
  const timersRef = useRef([]);
  const agentRefs = useRef(Object.fromEntries(AGENTS.map((agent) => [agent.id, null])));

  useEffect(() => {
    return () => {
      timersRef.current.forEach((timer) => clearTimeout(timer));
    };
  }, []);

  function appendRelayLog(entry) {
    setRelayLog((current) => [entry, ...current].slice(0, 8));
  }

  function emitRelay(from, to, label) {
    const now = Date.now();
    relayTimesRef.current = relayTimesRef.current.filter(
      (timestamp) => now - timestamp < RELAY_WINDOW_MS
    );
    setRelayCount(relayTimesRef.current.length);

    if (breakerOpen) {
      appendRelayLog(`breaker open :: blocked ${from} -> ${to}`);
      return false;
    }

    if (relayTimesRef.current.length >= RELAY_LIMIT) {
      setBreakerOpen(true);
      appendRelayLog("breaker open :: relay chatter exceeded safe threshold");
      const timer = setTimeout(() => {
        relayTimesRef.current = [];
        setRelayCount(0);
        setBreakerOpen(false);
        appendRelayLog("breaker reset :: room bus closed cleanly");
      }, BREAKER_COOLDOWN_MS);
      timersRef.current.push(timer);
      return false;
    }

    relayTimesRef.current.push(now);
    setRelayCount(relayTimesRef.current.length);
    setActiveRelay({ from, to, label, at: now });
    appendRelayLog(`${from} -> ${to} :: ${label}`);

    const pulseTimer = setTimeout(() => {
      setActiveRelay((current) => {
        if (current?.at !== now) return current;
        return null;
      });
    }, 900);
    timersRef.current.push(pulseTimer);
    return true;
  }

  function handleMessagesChange(agentId, agentName, messages) {
    const previousLength = messageLengthsRef.current[agentId] || 0;
    if (messages.length <= previousLength) {
      messageLengthsRef.current[agentId] = messages.length;
      return;
    }

    messageLengthsRef.current[agentId] = messages.length;
    const latest = messages[messages.length - 1];
    if (!latest) return;

    const targets = RELAY_TARGETS[agentId];
    if (!targets) return;

    if (latest.role === "user") {
      emitRelay(agentName, AGENTS.find((agent) => agent.id === targets.forward)?.name, "incoming question");
    }

    if (latest.role === "assistant") {
      const forwardTimer = setTimeout(() => {
        emitRelay(agentName, AGENTS.find((agent) => agent.id === targets.forward)?.name, "analysis packet");
      }, 220);
      const backTimer = setTimeout(() => {
        emitRelay(
          AGENTS.find((agent) => agent.id === targets.back)?.name,
          agentName,
          "ack / receipt"
        );
      }, 820);
      timersRef.current.push(forwardTimer, backTimer);
    }
  }

  const selectedAgent = AGENTS.find((agent) => agent.id === selectedAgentId) || AGENTS[0];

  async function submitSharedPrompt() {
    if (!sharedInput.trim()) return;
    const targetRef = agentRefs.current[selectedAgentId];
    if (!targetRef?.submitPrompt) return;

    const sent = await targetRef.submitPrompt(sharedInput);
    if (sent) {
      setSharedInput("");
    }
  }

  return (
    <main style={stageStyle}>
      <style>{`
        html, body, #root {
          margin: 0;
          height: 100%;
          overflow: hidden;
        }

        body {
          background: #07101a;
        }

        @keyframes room-bus-entry {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes room-float-left {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(-1deg); }
          50% { transform: translate3d(0, -14px, 0) rotate(1deg); }
        }

        @keyframes room-float-top {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(0.6deg); }
          50% { transform: translate3d(0, -18px, 0) rotate(-0.8deg); }
        }

        @keyframes room-float-right {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(1deg); }
          50% { transform: translate3d(0, -12px, 0) rotate(-1deg); }
        }
      `}</style>
      <section style={roomShellStyle}>
        <div style={roomHudStyle}>
          <div>
            <div style={roomLabelStyle}>Open Floor Network</div>
            <div style={{ color: "#d8e7f8", fontSize: "13px" }}>
              The agents share one floor, drift in place, and expose their relays as they hand work around.
            </div>
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "flex-end" }}>
            <div style={breakerPanelStyle}>
              <div style={{ ...roomLabelStyle, marginBottom: 0 }}>Circuit Breaker</div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "8px 12px",
                  borderRadius: "999px",
                  background: breakerOpen ? "rgba(255, 95, 95, 0.14)" : "rgba(130, 245, 230, 0.12)",
                  color: breakerOpen ? "#ffb6b6" : "#9af6e8",
                  border: breakerOpen
                    ? "1px solid rgba(255, 120, 120, 0.34)"
                    : "1px solid rgba(130, 245, 230, 0.28)",
                  fontSize: "12px",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                }}
              >
                <span>{breakerOpen ? "Open" : "Closed"}</span>
                <span style={{ color: "#d8e6f8" }}>{relayCount}/{RELAY_LIMIT}</span>
              </div>
            </div>

            <div style={breakerPanelStyle}>
              <div style={{ ...roomLabelStyle, marginBottom: 0 }}>Live Link</div>
              <div style={{ color: "#d8e6f8", fontSize: "12px" }}>
                {activeRelay ? `${activeRelay.from} -> ${activeRelay.to}` : "all nodes listening"}
              </div>
            </div>
          </div>
        </div>

        <div style={roomContentStyle}>
          <div style={openFloorStyle}>
            <div style={floorGlowStyle} />

            <div style={floorMetaStyle}>
              <div style={roomLabelStyle}>Shared Bus Spine</div>
              <div style={{ color: "#d9e8f8", fontSize: "12px", maxWidth: "340px", lineHeight: 1.5 }}>
                Watch the packets jump between roles while each agent keeps its own conversation live.
              </div>
            </div>

            <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" style={networkLayerStyle}>
              <line x1="22" y1="64" x2="50" y2="30" stroke="rgba(138,184,255,0.2)" strokeWidth="0.45" />
              <line x1="50" y1="30" x2="78" y2="63" stroke="rgba(138,184,255,0.2)" strokeWidth="0.45" />
              <line x1="22" y1="64" x2="78" y2="63" stroke="rgba(138,184,255,0.14)" strokeWidth="0.35" />
              <circle cx="50" cy="48" r="4.1" fill="rgba(130,245,230,0.06)" stroke="rgba(130,245,230,0.26)" strokeWidth="0.45" />
              <circle cx="50" cy="48" r="1.1" fill="#82f5e6" />
              {AGENTS.map((agent) => {
                const layout = ROOM_LAYOUT[agent.id];
                const engaged =
                  activeRelay && (activeRelay.from === agent.name || activeRelay.to === agent.name);
                return (
                  <g key={agent.id}>
                    <circle
                      cx={layout.anchorX}
                      cy={layout.anchorY}
                      r="2.3"
                      fill={engaged ? agent.avatar.accentSoft : "rgba(125, 162, 204, 0.12)"}
                      stroke={engaged ? agent.avatar.accent : "rgba(125, 162, 204, 0.28)"}
                      strokeWidth="0.45"
                    />
                    <circle
                      cx={layout.anchorX}
                      cy={layout.anchorY}
                      r="0.85"
                      fill={engaged ? agent.avatar.accent : "rgba(201, 220, 241, 0.7)"}
                    />
                  </g>
                );
              })}
            </svg>

            <PulseOverlay activeRelay={activeRelay} />

            <div style={floorDeckStyle}>
              {AGENTS.map((agent) => {
                const layout = ROOM_LAYOUT[agent.id];
                const engaged =
                  activeRelay && (activeRelay.from === agent.name || activeRelay.to === agent.name);

                return (
                  <div
                    key={agent.id}
                    style={{
                      ...agentPodStyle,
                      left: layout.left,
                      top: layout.top,
                      width: layout.width,
                      animation: `${layout.animation}, room-bus-entry 0.35s ease-out forwards`,
                    }}
                  >
                    <div
                      style={{
                        ...agentHaloStyle,
                        background: `radial-gradient(circle at 50% 50%, ${engaged ? agent.avatar.accentSoft : "rgba(130,245,230,0.08)"}, transparent 66%)`,
                      }}
                    />

                    <div
                      style={{
                        ...agentStateBadgeStyle,
                        color: engaged ? agent.avatar.accent : agent.avatar.roleText,
                        border: `1px solid ${engaged ? agent.avatar.accent : "rgba(125, 162, 204, 0.22)"}`,
                        boxShadow: engaged ? `0 0 16px ${agent.avatar.accentSoft}` : "none",
                      }}
                    >
                      {agentStates[agent.id] || "idle"}
                    </div>

                    <Unit01Hero
                      ref={(node) => {
                        agentRefs.current[agent.id] = node;
                      }}
                      requestReply={requestLocalReply}
                      name={agent.name}
                      role={agent.role}
                      initialSpeech={agent.initialSpeech}
                      placeholder={agent.placeholder}
                      systemPrompt={agent.systemPrompt}
                      size="compact"
                      embedded
                      showComposer={false}
                      avatar={agent.avatar}
                      onStateChange={(state) =>
                        setAgentStates((current) => ({ ...current, [agent.id]: state }))
                      }
                      onMessagesChange={(messages) =>
                        handleMessagesChange(agent.id, agent.name, messages)
                      }
                    />
                  </div>
                );
              })}
            </div>

            <div style={liveFeedRailStyle}>
              <div style={liveFeedStripStyle}>
                <div style={liveFeedLabelStyle}>
                  <div style={roomLabelStyle}>Room Bus Live Feed</div>
                  <div style={{ color: "#dce8f6", fontSize: "12px", lineHeight: 1.45 }}>
                    Visible handoffs. No hidden orchestration.
                  </div>
                </div>

                <div style={liveFeedListStyle}>
                  {relayLog.slice(0, 4).map((entry, index) => (
                    <div
                      key={`${entry}-${index}`}
                      style={{
                        minWidth: 0,
                        padding: "8px 10px",
                        borderRadius: "14px",
                        border: "1px solid rgba(125, 162, 204, 0.18)",
                        background: index === 0 ? "rgba(130,245,230,0.08)" : "rgba(255,255,255,0.03)",
                        color: "#dce7f5",
                        fontSize: "11px",
                        lineHeight: 1.4,
                      }}
                    >
                      {entry}
                    </div>
                  ))}
                </div>
              </div>

              <div style={composerDockStyle}>
                <div>
                  <div style={roomLabelStyle}>User Console</div>
                  <div style={targetRailStyle}>
                    {AGENTS.map((agent) => {
                      const active = agent.id === selectedAgentId;
                      return (
                        <button
                          key={agent.id}
                          type="button"
                          onClick={() => setSelectedAgentId(agent.id)}
                          style={{
                            ...sharedButtonStyle,
                            padding: "7px 10px",
                            background: active ? agent.avatar.accent : "rgba(255,255,255,0.04)",
                            color: active ? "#08111c" : "#d7e5f6",
                            border: active
                              ? "1px solid transparent"
                              : "1px solid rgba(125, 162, 204, 0.18)",
                          }}
                        >
                          {agent.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <input
                  type="text"
                  value={sharedInput}
                  onChange={(event) => setSharedInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      submitSharedPrompt();
                    }
                  }}
                  placeholder={selectedAgent?.placeholder || "Send a prompt..."}
                  style={{
                    ...sharedInputStyle,
                    boxShadow: `inset 0 0 0 1px ${selectedAgent?.avatar.accentSoft || "rgba(130,245,230,0.12)"}`,
                  }}
                />

                <button
                  type="button"
                  onClick={submitSharedPrompt}
                  style={{
                    ...sharedButtonStyle,
                    background: selectedAgent?.avatar.buttonBg || "#82f5e6",
                    color: selectedAgent?.avatar.buttonText || "#09141f",
                    opacity: sharedInput.trim() ? 1 : 0.6,
                  }}
                >
                  SEND TO {selectedAgent?.name || "UNIT-01"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
