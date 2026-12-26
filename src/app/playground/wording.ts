type Labels = Readonly<{ accept: string; decline: string }>;

type Example = Readonly<{
  id: string;
  title: string;
  prompt: string;
  explanation: string;
  original: Labels;
} & (
  | { kind: "rewrite"; neutral: Labels }
  | { kind: "factual"; neutral?: never }
)>;

const offer = "Would you like 10% off this order? No sign-up required.";
const discount = {
  accept: "Apply 10% off this order",
  decline: "Continue without 10% off",
} as const;

export const examples: readonly Example[] = [
  {
    id: "newsletter",
    title: "Weekly newsletter",
    kind: "rewrite",
    prompt: "Would you like weekly tips by email?",
    explanation:
      "“Stay uninformed” judges someone for declining. The choice is whether to receive a weekly email. Declining simply closes the prompt.",
    original: {
      accept: "Send me weekly tips",
      decline: "No, I prefer to stay uninformed",
    },
    neutral: { accept: "Subscribe to weekly tips", decline: "No thanks" },
  },
  {
    id: "promotion",
    title: "One-time promotion",
    kind: "rewrite",
    prompt: offer,
    explanation:
      "“I like paying more” puts words in the reader’s mouth. They can apply the discount to this order or continue at the regular price.",
    original: {
      accept: "Yes, I love saving",
      decline: "No, I like paying more",
    },
    neutral: discount,
  },
  {
    id: "factual",
    title: "Factual consequence",
    kind: "factual",
    prompt: offer,
    explanation:
      "Both labels already describe the price difference without judging anyone. Applying the discount saves 10% on this order. Continuing without it keeps the regular price.",
    original: discount,
  },
];

type State = Readonly<{ example: Example; isNeutral: boolean }>;
type Action = { type: "select"; example: Example } | { type: "toggle" };

export const initialWording: State = { example: examples[0], isNeutral: false };

export function wordingReducer(state: State, action: Action): State {
  if (action.type === "select") return { example: action.example, isNeutral: false };
  if (state.example.kind === "factual") return state;
  return { ...state, isNeutral: !state.isNeutral };
}

export function visibleLabels({ example, isNeutral }: State): Labels {
  return isNeutral && example.kind === "rewrite" ? example.neutral : example.original;
}
