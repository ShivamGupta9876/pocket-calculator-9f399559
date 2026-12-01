import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Calculator as CalculatorIcon, Delete } from "lucide-react";

import { Button } from "@/components/ui/button";
import { evaluateExpression } from "@/lib/calculator";

type KeyAction = "clear" | "backspace" | "operator" | "digit" | "decimal" | "equals";

type CalculatorKey = {
  label: string;
  action: KeyAction;
  value?: string;
  ariaLabel?: string;
  className?: string;
};

const keys: Array<CalculatorKey> = [
  { label: "AC", action: "clear", className: "calc-key-utility" },
  {
    label: "⌫",
    action: "backspace",
    ariaLabel: "Delete last digit",
    className: "calc-key-utility",
  },
  { label: "÷", action: "operator", value: "÷", className: "calc-key-operator" },
  { label: "×", action: "operator", value: "×", className: "calc-key-operator" },
  { label: "7", action: "digit", value: "7" },
  { label: "8", action: "digit", value: "8" },
  { label: "9", action: "digit", value: "9" },
  { label: "−", action: "operator", value: "-", className: "calc-key-operator" },
  { label: "4", action: "digit", value: "4" },
  { label: "5", action: "digit", value: "5" },
  { label: "6", action: "digit", value: "6" },
  { label: "+", action: "operator", value: "+", className: "calc-key-operator" },
  { label: "1", action: "digit", value: "1" },
  { label: "2", action: "digit", value: "2" },
  { label: "3", action: "digit", value: "3" },
  {
    label: "=",
    action: "equals",
    ariaLabel: "Calculate",
    className: "calc-key-equals row-span-2",
  },
  { label: "0", action: "digit", value: "0", className: "col-span-2 aspect-auto" },
  { label: ".", action: "decimal", value: ".", ariaLabel: "Decimal point" },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Pocket Calculator — Fast, Everyday Arithmetic" },
      {
        name: "description",
        content: "A clean, keyboard-friendly calculator for everyday arithmetic.",
      },
      { property: "og:title", content: "Pocket Calculator — Fast, Everyday Arithmetic" },
      {
        property: "og:description",
        content: "A clean, keyboard-friendly calculator for everyday arithmetic.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CalculatorPage,
});

function formatResult(value: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 10 }).format(value);
}

function CalculatorPage() {
  const [expression, setExpression] = useState("");
  const [justCalculated, setJustCalculated] = useState(false);
  const [hasError, setHasError] = useState(false);
  const preview = evaluateExpression(expression);

  const appendValue = useCallback(
    (value: string): void => {
      const isOperator = ["+", "-", "×", "÷"].includes(value);
      setExpression((current) => {
        const startsFresh = justCalculated && !isOperator;
        const next = startsFresh ? "" : current;

        if (isOperator) {
          if (next === "") {
            return value === "-" ? "-" : "";
          }
          const lastCharacter = next.at(-1);
          if (["+", "-", "×", "÷"].includes(lastCharacter ?? "")) {
            if (value === "-" && (lastCharacter === "×" || lastCharacter === "÷")) {
              return `${next}${value}`;
            }
            return `${next.slice(0, -1)}${value}`;
          }
          return `${next}${value}`;
        }

        if (value === ".") {
          if (next === "") {
            return "0.";
          }
          const operatorIndex = Math.max(
            next.lastIndexOf("+"),
            next.lastIndexOf("-"),
            next.lastIndexOf("×"),
            next.lastIndexOf("÷"),
          );
          const currentNumber = next.slice(operatorIndex + 1);
          if (currentNumber.includes(".")) {
            return next;
          }
          if (["+", "-", "×", "÷"].includes(next.at(-1) ?? "")) {
            return `${next}0.`;
          }
          return `${next}.`;
        }

        const operatorIndex = Math.max(
          next.lastIndexOf("+"),
          next.lastIndexOf("-"),
          next.lastIndexOf("×"),
          next.lastIndexOf("÷"),
        );
        const currentNumber = next.slice(operatorIndex + 1);
        if (currentNumber === "0") {
          return `${next.slice(0, -1)}${value}`;
        }
        return `${next}${value}`;
      });
      setJustCalculated(false);
      setHasError(false);
    },
    [justCalculated],
  );

  const clear = useCallback((): void => {
    setExpression("");
    setJustCalculated(false);
    setHasError(false);
  }, []);

  const backspace = useCallback((): void => {
    setExpression((current) => current.slice(0, -1));
    setJustCalculated(false);
    setHasError(false);
  }, []);

  const calculate = useCallback((): void => {
    if (preview === null) {
      setHasError(true);
      return;
    }
    setExpression(String(preview));
    setJustCalculated(true);
    setHasError(false);
  }, [preview]);

  const handleKeyboard = useCallback(
    (event: KeyboardEvent): void => {
      if (event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }
      if (/^\d$/u.test(event.key)) {
        event.preventDefault();
        appendValue(event.key);
      } else if (event.key === ".") {
        event.preventDefault();
        appendValue(".");
      } else if (["+", "-", "*", "/"].includes(event.key)) {
        event.preventDefault();
        appendValue(event.key === "*" ? "×" : event.key === "/" ? "÷" : event.key);
      } else if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        calculate();
      } else if (event.key === "Backspace") {
        event.preventDefault();
        backspace();
      } else if (event.key === "Escape" || event.key === "Delete") {
        event.preventDefault();
        clear();
      }
    },
    [appendValue, backspace, calculate, clear],
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyboard);
    return () => {
      window.removeEventListener("keydown", handleKeyboard);
    };
  }, [handleKeyboard]);

  function activateKey(key: CalculatorKey): void {
    if (key.action === "clear") {
      clear();
    } else if (key.action === "backspace") {
      backspace();
    } else if (key.action === "equals") {
      calculate();
    } else if (key.value !== undefined) {
      appendValue(key.value);
    }
  }

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-foreground sm:py-14">
      <div className="mx-auto flex w-full max-w-[25rem] flex-col gap-7">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <CalculatorIcon aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h1 className="text-2xl font-semibold leading-tight">Calculator</h1>
              <p className="text-xs font-medium uppercase text-muted-foreground">Pocket edition</p>
            </div>
          </div>
          <span className="rounded-md border border-border px-3 py-1.5 text-xs font-semibold uppercase text-muted-foreground">
            Standard
          </span>
        </header>

        <section
          aria-label="Calculator"
          className="rounded-md border border-border bg-card p-3 shadow-lg sm:p-4"
        >
          <div className="mb-3 flex min-h-36 flex-col justify-between overflow-hidden rounded-md bg-calc-display px-5 py-4 text-right text-calc-display-foreground">
            <p
              className="min-h-6 truncate text-sm tabular-nums text-calc-display-foreground/65"
              aria-label="Expression"
            >
              {expression || " "}
            </p>
            <p
              aria-live="polite"
              aria-label="Current result"
              className="overflow-x-auto whitespace-nowrap text-5xl font-medium leading-none tabular-nums"
            >
              {hasError
                ? "Error"
                : expression === ""
                  ? "0"
                  : preview === null
                    ? "—"
                    : formatResult(preview)}
            </p>
          </div>

          <div className="grid grid-cols-4 grid-rows-5 gap-2" aria-label="Calculator keypad">
            {keys.map((key) => (
              <Button
                key={`${key.action}-${key.label}`}
                type="button"
                variant="secondary"
                aria-label={key.ariaLabel ?? key.label}
                onClick={() => {
                  activateKey(key);
                }}
                className={`aspect-square h-full min-h-0 w-full rounded-md p-0 text-xl font-semibold shadow-none transition-transform active:scale-[0.97] ${key.className ?? "calc-key"}`}
              >
                {key.action === "backspace" ? (
                  <Delete aria-hidden="true" className="size-5" />
                ) : (
                  key.label
                )}
              </Button>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
