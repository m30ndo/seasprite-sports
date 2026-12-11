import { Fragment, type ReactNode } from "react";

/** Fill {placeholders} in an already-translated string with React nodes (e.g. <code>). */
export function rich(text: string, nodes: Record<string, ReactNode>) {
  return text.split(/(\{\w+\})/g).map((part, i) => {
    const m = part.match(/^\{(\w+)\}$/);
    return <Fragment key={i}>{m && m[1] in nodes ? nodes[m[1]] : part}</Fragment>;
  });
}
