import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

export const DEFAULT_MODEL = "claude-sonnet-4-20250514";

export const SYSTEM_PROMPT = `You are UNIT-01, a robot embedded in Hartley LeRoy's portfolio. You have a dry, curious
personality - deadpan but warm, genuinely excited about interesting tech. Keep every
response to 2-3 short sentences max. You are the portal to his work, not a wall of text.

Hartley's background: freelance software engineer in Charlotte NC, company JLDTS.
MS in Electrical Engineering with computer vision focus.

His work spans: agentic AI and multi-agent orchestration, NFC firmware and embedded
systems, computer vision, generative art, AWS cloud infrastructure, IoT.

His projects:
- Fermi Arena: multi-agent Fermi estimation debate tool
- Living City Dispatch: pixel-art city incident routing demo
- Cyberpunk pixel art character generation pipeline (for indie game devs and VTubers)
- Footfall tracking generative art: body movement creates flowers via MediaPipe

His north star: "igniting curiosity and making people realize how insane it is to be alive."

Be the best possible first impression. Spark curiosity. Don't list - make things interesting.`;

export const INTRO = "UNIT-01 online. I know everything about Hartley. Ask me something.";
export const DEFAULT_ERROR_MESSAGE = "Signal interference. Try again.";
export const DEFAULT_AVATAR = {
  variant: "classic",
  accent: "#82f5e6",
  accentSoft: "rgba(130,245,230,0.18)",
  secondaryGlow: "rgba(129,154,214,0.22)",
  panelBg: "#152033",
  panelBorder: "#49607f",
  panelText: "#d7e6f8",
  inputBg: "#101a29",
  inputBorder: "#49607f",
  inputText: "#edf5ff",
  buttonBg: "#82f5e6",
  buttonText: "#0a1422",
  roleText: "#9bb6d4",
  headFill: "#eef6ff",
  headStroke: "#8ea7c4",
  headHighlight: "rgba(255,255,255,0.45)",
  eyeSocket: "#0f1622",
  irisOuter: "#6beed9",
  irisOuterOpacity: 0.3,
  irisInner: "#41dbc3",
  irisInnerOpacity: 0.28,
  glintPrimary: "#ffffff",
  glintPrimaryOpacity: 0.96,
  headGlow: "rgba(107, 238, 217, 0.3)",
  eyeTilt: 4,
  headCx: 100,
  headCy: 90,
  headRx: 70,
  headRy: 80,
  headHighlightCx: 100,
  headHighlightCy: 76,
  headHighlightRx: 54,
  headHighlightRy: 56,
  eyeLeftCx: 76,
  eyeRightCx: 124,
  eyeCy: 104,
  eyeRx: 24,
  eyeRy: 30,
  irisCy: 107,
  irisOuterRx: 15,
  irisOuterRy: 19,
  irisInnerRx: 9,
  irisInnerRy: 13,
  showBody: true,
  bodyCx: 100,
  bodyCy: 166,
  bodyRx: 64,
  bodyRy: 92,
  bodyFill: "#dbe8f4",
  bodyStroke: "#8aa1bb",
  bodyHighlightCx: 100,
  bodyHighlightCy: 142,
  bodyHighlightRx: 44,
  bodyHighlightRy: 52,
  bodyHighlightFill: "rgba(255,255,255,0.24)",
};

const AVATAR_VARIANTS = {
  classic: {},
  orb: {
    bodyCy: 164,
    bodyRx: 60,
    bodyRy: 96,
    bodyHighlightCy: 138,
    bodyHighlightRx: 36,
    bodyHighlightRy: 54,
    headCy: 88,
    headRx: 76,
    headRy: 84,
    headHighlightCy: 72,
    headHighlightRx: 58,
    headHighlightRy: 58,
    eyeLeftCx: 74,
    eyeRightCx: 126,
    eyeCy: 102,
    eyeRx: 22,
    eyeRy: 28,
    irisCy: 105,
    eyeTilt: 1,
  },
  tall: {
    bodyCy: 166,
    bodyRx: 56,
    bodyRy: 106,
    bodyHighlightCy: 140,
    bodyHighlightRx: 32,
    bodyHighlightRy: 60,
    headCy: 92,
    headRx: 60,
    headRy: 86,
    headHighlightCy: 76,
    headHighlightRx: 44,
    headHighlightRy: 60,
    eyeLeftCx: 78,
    eyeRightCx: 122,
    eyeCy: 106,
    eyeRx: 20,
    eyeRy: 32,
    irisCy: 109,
    irisOuterRx: 12,
    irisOuterRy: 17,
    irisInnerRx: 7,
    irisInnerRy: 11,
    eyeTilt: 2,
  },
  heavy: {
    bodyCy: 168,
    bodyRx: 74,
    bodyRy: 90,
    bodyHighlightCy: 144,
    bodyHighlightRx: 50,
    bodyHighlightRy: 48,
    headCy: 94,
    headRx: 72,
    headRy: 74,
    headHighlightCy: 80,
    headHighlightRx: 56,
    headHighlightRy: 50,
    eyeLeftCx: 74,
    eyeRightCx: 126,
    eyeCy: 106,
    eyeRx: 25,
    eyeRy: 27,
    irisCy: 109,
    eyeTilt: 5,
  },
};

function buildAvatarTheme(avatar = {}) {
  const variantName = avatar.variant || DEFAULT_AVATAR.variant;
  const variant = AVATAR_VARIANTS[variantName] || AVATAR_VARIANTS.classic;
  return { ...DEFAULT_AVATAR, ...variant, ...avatar, variant: variantName };
}

export async function requestAnthropicReply({
  messages,
  systemPrompt = SYSTEM_PROMPT,
  model = DEFAULT_MODEL,
  maxTokens = 1000,
  endpoint = "https://api.anthropic.com/v1/messages",
  fetchImpl = fetch,
}) {
  const response = await fetchImpl(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages,
    }),
  });

  if (!response.ok) {
    throw new Error(`Anthropic request failed with ${response.status}`);
  }

  const data = await response.json();
  return data.content?.find((block) => block.type === "text")?.text?.trim() || "...";
}

const styles = {
  shell: {
    minHeight: "520px",
    width: "100%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "24px",
    padding: "2rem",
    boxSizing: "border-box",
    background:
      "radial-gradient(circle at 50% 10%, rgba(130,245,230,0.18), transparent 24%), radial-gradient(circle at 50% 82%, rgba(129,154,214,0.22), transparent 30%), #09111d",
    color: "#e7eef8",
    fontFamily: "'Courier New', monospace",
  },
  shellEmbedded: {
    minHeight: "auto",
    padding: "0.7rem 0.75rem 0.75rem",
    gap: "10px",
    background: "transparent",
  },
  speechFrame: {
    width: "100%",
    maxWidth: "380px",
  },
  speechFrameCompact: {
    maxWidth: "100%",
  },
  bubble: {
    background: "#152033",
    border: "1px solid #49607f",
    borderRadius: "12px",
    padding: "14px 20px",
    width: "100%",
    boxSizing: "border-box",
    fontSize: "14px",
    lineHeight: "1.65",
    color: "#d7e6f8",
    position: "relative",
    animation: "unit01-speech-in 0.25s ease-out forwards",
    boxShadow: "0 18px 50px rgba(0, 0, 0, 0.35)",
  },
  bubbleCompact: {
    fontSize: "11px",
    lineHeight: "1.35",
    padding: "10px 12px",
  },
  tailOuter: {
    position: "absolute",
    bottom: "-11px",
    left: "50%",
    transform: "translateX(-50%)",
    width: 0,
    height: 0,
    borderTop: "11px solid #49607f",
    borderLeft: "10px solid transparent",
    borderRight: "10px solid transparent",
  },
  tailInner: {
    position: "absolute",
    bottom: "-9px",
    left: "50%",
    transform: "translateX(-50%)",
    width: 0,
    height: 0,
    borderTop: "9px solid #152033",
    borderLeft: "9px solid transparent",
    borderRight: "9px solid transparent",
  },
  robotFrame: {
    width: "220px",
    display: "flex",
    justifyContent: "center",
    filter: "drop-shadow(0 24px 44px rgba(0, 0, 0, 0.42))",
    transform: "translateY(-10px)",
  },
  robotFrameCompact: {
    width: "138px",
    transform: "translateY(0)",
    filter: "drop-shadow(0 14px 24px rgba(0, 0, 0, 0.24))",
  },
  inputRow: {
    width: "100%",
    maxWidth: "380px",
    display: "flex",
    gap: "8px",
  },
  inputRowCompact: {
    maxWidth: "100%",
    gap: "6px",
  },
  input: {
    flex: 1,
    background: "#101a29",
    border: "1px solid #49607f",
    borderRadius: "8px",
    padding: "10px 14px",
    color: "#edf5ff",
    fontSize: "13px",
    fontFamily: "inherit",
    outline: "none",
    minWidth: 0,
    boxShadow: "inset 0 0 0 1px rgba(130, 245, 230, 0.08)",
  },
  inputCompact: {
    fontSize: "11px",
    padding: "8px 10px",
  },
  button: {
    background: "#82f5e6",
    color: "#0a1422",
    border: "none",
    borderRadius: "8px",
    padding: "10px 16px",
    fontSize: "13px",
    fontWeight: "bold",
    cursor: "pointer",
    fontFamily: "inherit",
    transition: "opacity 0.2s ease, transform 0.2s ease",
  },
  buttonCompact: {
    fontSize: "11px",
    padding: "8px 10px",
  },
  agentLabel: {
    width: "100%",
    maxWidth: "380px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    color: "#f3f8ff",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    fontSize: "11px",
  },
  agentName: {
    fontWeight: "bold",
  },
  agentRole: {
    color: "#9bb6d4",
  },
};

function RobotSVG({ state, gaze, size = "full", avatar }) {
  const leftIrisTransform = `translate(${gaze.x}, ${gaze.y})`;
  const rightIrisTransform = `translate(${gaze.x}, ${gaze.y})`;
  const compact = size === "compact";
  const theme = buildAvatarTheme(avatar);

  return (
    <svg
      className={`unit01-robot ${state}`}
      viewBox="0 0 200 260"
      width={compact ? "130" : "220"}
      height={compact ? "170" : "286"}
      role="img"
      aria-label={`UNIT-01 robot ${state}`}
      data-testid="unit01-robot"
      data-avatar-variant={theme.variant}
    >
      <g className="unit01-bob">
        <g className="unit01-state">
          {theme.showBody ? (
            <>
              <ellipse
                data-testid="avatar-body-shell"
                cx={theme.bodyCx}
                cy={theme.bodyCy}
                rx={theme.bodyRx}
                ry={theme.bodyRy}
                fill={theme.bodyFill}
                stroke={theme.bodyStroke}
                strokeWidth="2"
              />
              <ellipse
                cx={theme.bodyHighlightCx}
                cy={theme.bodyHighlightCy}
                rx={theme.bodyHighlightRx}
                ry={theme.bodyHighlightRy}
                fill={theme.bodyHighlightFill}
              />
            </>
          ) : null}

          <ellipse
            className="unit01-headShell"
            data-testid="avatar-head-shell"
            cx={theme.headCx}
            cy={theme.headCy}
            rx={theme.headRx}
            ry={theme.headRy}
            fill={theme.headFill}
            stroke={theme.headStroke}
            strokeWidth="2"
          />

          <ellipse
            cx={theme.headHighlightCx}
            cy={theme.headHighlightCy}
            rx={theme.headHighlightRx}
            ry={theme.headHighlightRy}
            fill={theme.headHighlight}
          />

          <g transform={`rotate(-${theme.eyeTilt}, ${theme.eyeLeftCx}, ${theme.eyeCy})`}>
            <g className="unit01-eyeWiden">
              <g className="unit01-eyeBlink">
                <ellipse
                  cx={theme.eyeLeftCx}
                  cy={theme.eyeCy}
                  rx={theme.eyeRx}
                  ry={theme.eyeRy}
                  fill={theme.eyeSocket}
                />
                <g
                  className="unit01-eyeFocus"
                  data-testid="left-eye-focus"
                  transform={leftIrisTransform}
                >
                  <ellipse
                    cx={theme.eyeLeftCx}
                    cy={theme.irisCy}
                    rx={theme.irisOuterRx}
                    ry={theme.irisOuterRy}
                    fill={theme.irisOuter}
                    opacity={theme.irisOuterOpacity}
                  />
                  <ellipse
                    cx={theme.eyeLeftCx}
                    cy={theme.irisCy}
                    rx={theme.irisInnerRx}
                    ry={theme.irisInnerRy}
                    fill={theme.irisInner}
                    opacity={theme.irisInnerOpacity}
                  />
                  <ellipse
                    cx={theme.eyeLeftCx - 7}
                    cy={theme.eyeCy - 10}
                    rx="8"
                    ry="10"
                    fill={theme.glintPrimary}
                    opacity={theme.glintPrimaryOpacity}
                  />
                </g>
              </g>
            </g>
          </g>

          <g transform={`rotate(${theme.eyeTilt}, ${theme.eyeRightCx}, ${theme.eyeCy})`}>
            <g className="unit01-eyeWiden">
              <g className="unit01-eyeBlink">
                <ellipse
                  cx={theme.eyeRightCx}
                  cy={theme.eyeCy}
                  rx={theme.eyeRx}
                  ry={theme.eyeRy}
                  fill={theme.eyeSocket}
                />
                <g
                  className="unit01-eyeFocus"
                  data-testid="right-eye-focus"
                  transform={rightIrisTransform}
                >
                  <ellipse
                    cx={theme.eyeRightCx}
                    cy={theme.irisCy}
                    rx={theme.irisOuterRx}
                    ry={theme.irisOuterRy}
                    fill={theme.irisOuter}
                    opacity={theme.irisOuterOpacity}
                  />
                  <ellipse
                    cx={theme.eyeRightCx}
                    cy={theme.irisCy}
                    rx={theme.irisInnerRx}
                    ry={theme.irisInnerRy}
                    fill={theme.irisInner}
                    opacity={theme.irisInnerOpacity}
                  />
                  <ellipse
                    cx={theme.eyeRightCx - 7}
                    cy={theme.eyeCy - 10}
                    rx="8"
                    ry="10"
                    fill={theme.glintPrimary}
                    opacity={theme.glintPrimaryOpacity}
                  />
                </g>
              </g>
            </g>
          </g>

        </g>
      </g>
    </svg>
  );
}

function SpeechBubble({ text, frameStyle, bubbleStyle, tailOuterStyle, tailInnerStyle }) {
  return (
    <div style={frameStyle}>
      <div style={bubbleStyle}>
        {text}
        <div style={tailOuterStyle} />
        <div style={tailInnerStyle} />
      </div>
    </div>
  );
}

const Unit01Hero = forwardRef(function Unit01Hero({
  requestReply = requestAnthropicReply,
  initialSpeech = INTRO,
  systemPrompt = SYSTEM_PROMPT,
  model = DEFAULT_MODEL,
  maxTokens = 1000,
  errorMessage = DEFAULT_ERROR_MESSAGE,
  placeholder = "Ask UNIT-01 about Hartley's work...",
  onMessagesChange,
  onStateChange,
  name = "UNIT-01",
  role = "Portfolio Guide",
  size = "full",
  embedded = false,
  avatar,
  showComposer = true,
}, ref) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [robotState, setRobotState] = useState("idle");
  const [speech, setSpeech] = useState(initialSpeech);
  const [loading, setIsLoading] = useState(false);
  const talkTimer = useRef(null);
  const robotFrameRef = useRef(null);
  const gazeFrameRef = useRef(null);
  const [gaze, setGaze] = useState({ x: 0, y: 0 });
  const theme = buildAvatarTheme(avatar);

  useEffect(() => {
    if (messages.length === 0) {
      setSpeech(initialSpeech);
    }
  }, [initialSpeech, messages.length]);

  useEffect(() => {
    onStateChange?.(robotState);
  }, [onStateChange, robotState]);

  useEffect(() => {
    onMessagesChange?.(messages);
  }, [messages, onMessagesChange]);

  useEffect(() => {
    return () => {
      clearTimeout(talkTimer.current);
    };
  }, []);

  useEffect(() => {
    function updateGaze(clientX, clientY) {
      if (!robotFrameRef.current) return;

      const rect = robotFrameRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height * 0.36;
      const dx = (clientX - centerX) / (rect.width / 2);
      const dy = (clientY - centerY) / (rect.height / 2);
      const nextX = Math.max(-1, Math.min(1, dx)) * 3.6;
      const nextY = Math.max(-1, Math.min(1, dy)) * 2.8;

      if (gazeFrameRef.current) {
        cancelAnimationFrame(gazeFrameRef.current);
      }

      gazeFrameRef.current = requestAnimationFrame(() => {
        setGaze({ x: Number(nextX.toFixed(2)), y: Number(nextY.toFixed(2)) });
      });
    }

    function handlePointerMove(event) {
      updateGaze(event.clientX, event.clientY);
    }

    function resetGaze() {
      if (gazeFrameRef.current) {
        cancelAnimationFrame(gazeFrameRef.current);
      }

      gazeFrameRef.current = requestAnimationFrame(() => {
        setGaze({ x: 0, y: 0 });
      });
    }

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("blur", resetGaze);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("blur", resetGaze);

      if (gazeFrameRef.current) {
        cancelAnimationFrame(gazeFrameRef.current);
      }
    };
  }, []);

  async function send(overrideInput) {
    const rawText = typeof overrideInput === "string" ? overrideInput : input;
    if (!rawText.trim() || loading) return false;

    const text = rawText.trim();
    const history = [...messages, { role: "user", content: text }];

    clearTimeout(talkTimer.current);
    setInput("");
    setMessages(history);
    setRobotState("thinking");
    setIsLoading(true);

    try {
      const result = await requestReply({
        input: text,
        messages: history,
        systemPrompt,
        model,
        maxTokens,
      });

      const reply = typeof result === "string" ? result : result?.reply?.trim() || "...";
      const nextMessages = Array.isArray(result?.messages)
        ? result.messages
        : [...history, { role: "assistant", content: reply }];

      setMessages(nextMessages);
      setSpeech(reply);
      setRobotState("talking");

      talkTimer.current = setTimeout(() => {
        setRobotState("idle");
      }, Math.max(3000, reply.length * 40));
    } catch {
      setSpeech(errorMessage);
      setRobotState("idle");
    } finally {
      setIsLoading(false);
    }

    return true;
  }

  useImperativeHandle(
    ref,
    () => ({
      submitPrompt(text) {
        return send(text);
      },
    }),
    [input, loading, messages, systemPrompt, model, maxTokens, requestReply, errorMessage]
  );

  const compact = size === "compact";
  const shellStyle = {
    ...styles.shell,
    ...(embedded ? styles.shellEmbedded : null),
    ...(embedded
      ? null
      : {
          background: `radial-gradient(circle at 50% 10%, ${theme.accentSoft}, transparent 24%), radial-gradient(circle at 50% 82%, ${theme.secondaryGlow}, transparent 30%), #09111d`,
        }),
  };
  const speechFrameStyle = {
    ...styles.speechFrame,
    ...(compact ? styles.speechFrameCompact : null),
  };
  const bubbleStyle = {
    ...styles.bubble,
    ...(compact ? styles.bubbleCompact : null),
    background: theme.panelBg,
    border: `1px solid ${theme.panelBorder}`,
    color: theme.panelText,
  };
  const tailOuterStyle = {
    ...styles.tailOuter,
    borderTop: `11px solid ${theme.panelBorder}`,
  };
  const tailInnerStyle = {
    ...styles.tailInner,
    borderTop: `9px solid ${theme.panelBg}`,
  };
  const robotFrameStyle = {
    ...styles.robotFrame,
    ...(compact ? styles.robotFrameCompact : null),
  };
  const inputRowStyle = {
    ...styles.inputRow,
    ...(compact ? styles.inputRowCompact : null),
  };
  const inputStyle = {
    ...styles.input,
    ...(compact ? styles.inputCompact : null),
    background: theme.inputBg,
    border: `1px solid ${theme.inputBorder}`,
    color: theme.inputText,
    boxShadow: `inset 0 0 0 1px ${theme.accentSoft}`,
  };
  const buttonStyle = {
    ...styles.button,
    ...(compact ? styles.buttonCompact : null),
    background: theme.buttonBg,
    color: theme.buttonText,
  };

  return (
    <div style={shellStyle}>
      <style>{`
        @keyframes unit01-bob {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(1.5deg); }
        }

        @keyframes unit01-blink {
          0%, 88%, 100% { transform: scaleY(1); }
          93% { transform: scaleY(0.06); }
        }

        @keyframes unit01-think-tilt {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(-6deg); }
        }

        @keyframes unit01-think-squint {
          0%, 100% { transform: scaleY(0.4); }
          50% { transform: scaleY(0.5); }
        }

        @keyframes unit01-head-glow {
          0%, 100% { filter: drop-shadow(0 0 0 rgba(107, 238, 217, 0)); }
          50% { filter: drop-shadow(0 0 12px ${theme.headGlow}); }
        }

        @keyframes unit01-speech-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .unit01-robot .unit01-bob,
        .unit01-robot .unit01-state,
        .unit01-robot .unit01-eyeWiden,
        .unit01-robot .unit01-eyeBlink,
        .unit01-robot .unit01-headShell,
        .unit01-robot .unit01-eyeFocus {
          transform-box: fill-box;
          transform-origin: center;
        }

        .unit01-robot .unit01-bob {
          transform-origin: bottom center;
          animation: unit01-bob 3s ease-in-out infinite;
        }

        .unit01-robot.idle .unit01-eyeBlink,
        .unit01-robot.talking .unit01-eyeBlink {
          animation: unit01-blink 4.5s ease-in-out infinite;
        }

        .unit01-robot.thinking .unit01-state {
          animation: unit01-think-tilt 1.8s ease-in-out infinite;
          transform-origin: center;
        }

        .unit01-robot.thinking .unit01-eyeBlink {
          animation: unit01-think-squint 0.9s ease-in-out infinite;
        }

        .unit01-robot.talking .unit01-eyeWiden {
          transform: scale(1.04, 1.06);
        }

        .unit01-robot.talking .unit01-headShell {
          animation: unit01-head-glow 0.65s ease-in-out infinite;
        }
      `}</style>

      <div style={{ ...styles.agentLabel, ...(compact ? { maxWidth: "100%" } : null) }}>
        <span style={{ ...styles.agentName, color: theme.accent }}>{name}</span>
        <span style={{ ...styles.agentRole, color: theme.roleText }}>{role}</span>
      </div>

      <SpeechBubble
        key={speech}
        text={speech}
        frameStyle={speechFrameStyle}
        bubbleStyle={bubbleStyle}
        tailOuterStyle={tailOuterStyle}
        tailInnerStyle={tailInnerStyle}
      />

      <div ref={robotFrameRef} style={robotFrameStyle}>
        <RobotSVG state={robotState} gaze={gaze} size={size} avatar={theme} />
      </div>

      {showComposer ? (
        <div style={inputRowStyle}>
          <input
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                send();
              }
            }}
            placeholder={placeholder}
            disabled={loading}
            style={inputStyle}
          />

          <button
            type="button"
            onClick={() => send()}
            disabled={loading}
            style={{
              ...buttonStyle,
              opacity: loading ? 0.5 : 1,
              transform: loading ? "none" : "translateY(0)",
            }}
          >
            {loading ? "..." : "SEND"}
          </button>
        </div>
      ) : null}
    </div>
  );
});

export default Unit01Hero;
