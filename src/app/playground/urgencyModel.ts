type State = Readonly<{ elapsed: number; misleadingEnd: number }>;
type Action = "advance" | "refresh" | "reset";

const windowMinutes = 10;
export const initialUrgency: State = { elapsed: 0, misleadingEnd: windowMinutes };

export function urgencyReducer(state: State, action: Action): State {
  switch (action) {
    case "advance":
      return { ...state, elapsed: state.elapsed + 5 };
    case "refresh":
      return { ...state, misleadingEnd: state.elapsed + windowMinutes };
    case "reset":
      return initialUrgency;
  }
}

function clockAt(elapsed: number) {
  const sinceMidnight = 12 * 60 + elapsed;
  const hours = Math.floor(sinceMidnight / 60);
  const day = Math.floor(hours / 24) + 1;
  const time = [hours % 24, sinceMidnight % 60]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
  return day === 1 ? time : `Day ${day}, ${time}`;
}

export function urgencySnapshot(state: State) {
  function offer(end: number) {
    const minutes = Math.max(0, end - state.elapsed);
    return { minutes, available: minutes > 0, deadline: clockAt(end) };
  }
  return {
    clock: clockAt(state.elapsed),
    misleading: offer(state.misleadingEnd),
    fixed: offer(windowMinutes),
  };
}
