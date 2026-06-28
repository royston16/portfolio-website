import { useCallback, useEffect, useState } from "react";

const OPERATORS = new Set(["+", "-", "*", "/"]);

const formatResult = (value) => {
  if (!Number.isFinite(value)) {
    throw new Error("Invalid result");
  }

  const rounded = Number.parseFloat(value.toPrecision(12));
  return Object.is(rounded, -0) ? "0" : rounded.toString();
};

const tokenizeExpression = (expression) => {
  const tokens = [];
  let number = "";

  for (const char of expression.replace(/\s/g, "")) {
    if (/\d/.test(char) || char === ".") {
      number += char;
      continue;
    }

    if (!OPERATORS.has(char)) {
      throw new Error("Unsupported character");
    }

    const previousToken = tokens[tokens.length - 1];
    if (char === "-" && number === "" && (tokens.length === 0 || OPERATORS.has(previousToken))) {
      number = "-";
      continue;
    }

    if (number === "" || number === "-" || number === ".") {
      throw new Error("Invalid expression");
    }

    tokens.push(Number(number), char);
    number = "";
  }

  if (number === "" || number === "-" || number === ".") {
    throw new Error("Invalid expression");
  }

  tokens.push(Number(number));
  return tokens;
};

const evaluateExpression = (expression) => {
  const tokens = tokenizeExpression(expression);
  const collapsed = [];

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];

    if (token === "*" || token === "/") {
      const left = collapsed.pop();
      const right = tokens[index + 1];

      if (typeof left !== "number" || typeof right !== "number") {
        throw new Error("Invalid expression");
      }

      if (token === "/" && right === 0) {
        throw new Error("Cannot divide by zero");
      }

      collapsed.push(token === "*" ? left * right : left / right);
      index += 1;
      continue;
    }

    collapsed.push(token);
  }

  let result = collapsed[0];
  for (let index = 1; index < collapsed.length; index += 2) {
    const operator = collapsed[index];
    const right = collapsed[index + 1];

    if (typeof result !== "number" || typeof right !== "number") {
      throw new Error("Invalid expression");
    }

    result = operator === "+" ? result + right : result - right;
  }

  return formatResult(result);
};

const Calculator = ({ isActive = false }) => {
  const [display, setDisplay] = useState("0");
  const [equation, setEquation] = useState("");

  const handleInput = useCallback((value) => {
    setDisplay((currentDisplay) => {
      const current = currentDisplay === "Error" ? "0" : currentDisplay;
      const lastCharacter = current.at(-1);
      const isOperator = OPERATORS.has(value);

      if (/^\d$/.test(value)) {
        return current === "0" ? value : current + value;
      }

      if (value === ".") {
        const currentSegment = current.split(/[+\-*/]/).at(-1);
        return currentSegment?.includes(".") ? current : `${current}.`;
      }

      if (isOperator) {
        if (OPERATORS.has(lastCharacter)) {
          if (value === "-" && lastCharacter !== "-") {
            return current + value;
          }

          return current.slice(0, -1) + value;
        }

        return current + value;
      }

      return current;
    });
  }, []);

  const calculate = useCallback(() => {
    try {
      const current = display === "Error" ? "0" : display;
      const result = evaluateExpression(current);
      setDisplay(result);
      setEquation(current + " = " + result);
    } catch {
      setDisplay("Error");
      setEquation("");
    }
  }, [display]);

  const clear = useCallback(() => {
    setDisplay("0");
    setEquation("");
  }, []);

  const handlePercent = useCallback(() => {
    try {
      const current = display === "Error" ? "0" : display;
      setDisplay(evaluateExpression(`${current}/100`));
    } catch {
      setDisplay("Error");
    }
  }, [display]);

  const handleSign = useCallback(() => {
    setDisplay((currentDisplay) => {
      if (currentDisplay === "Error") return "0";
      if (currentDisplay === "0") return currentDisplay;
      return currentDisplay.startsWith("-") ? currentDisplay.slice(1) : `-${currentDisplay}`;
    });
  }, []);

  useEffect(() => {
    if (!isActive) return;

    const handleKeyDown = (event) => {
      if (event.defaultPrevented) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      ) {
        return;
      }

      const key = event.key;
      if (/^\d$/.test(key)) {
        event.preventDefault();
        handleInput(key);
        return;
      }

      switch (key) {
        case ".":
          event.preventDefault();
          handleInput(".");
          break;
        case "+":
        case "-":
        case "*":
        case "/":
          event.preventDefault();
          handleInput(key);
          break;
        case "%":
          event.preventDefault();
          handlePercent();
          break;
        case "Enter":
        case "=":
          event.preventDefault();
          calculate();
          break;
        case "Escape":
        case "c":
        case "C":
          event.preventDefault();
          clear();
          break;
        case "F9":
        case "s":
        case "S":
          event.preventDefault();
          handleSign();
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isActive, handleInput, handlePercent, calculate, clear, handleSign]);

  return (
    <div className="calculator">
      <div className="calculator-display">
        <div className="calculator-equation">{equation}</div>
        <div>{display}</div>
      </div>
      <div className="calculator-buttons">
        <button className="calc-btn special" onClick={clear}>AC</button>
        <button className="calc-btn special" onClick={handleSign}>±</button>
        <button className="calc-btn special" onClick={handlePercent}>%</button>
        <button className="calc-btn operator" onClick={() => handleInput("/")}>÷</button>

        <button className="calc-btn" onClick={() => handleInput("7")}>7</button>
        <button className="calc-btn" onClick={() => handleInput("8")}>8</button>
        <button className="calc-btn" onClick={() => handleInput("9")}>9</button>
        <button className="calc-btn operator" onClick={() => handleInput("*")}>×</button>

        <button className="calc-btn" onClick={() => handleInput("4")}>4</button>
        <button className="calc-btn" onClick={() => handleInput("5")}>5</button>
        <button className="calc-btn" onClick={() => handleInput("6")}>6</button>
        <button className="calc-btn operator" onClick={() => handleInput("-")}>−</button>

        <button className="calc-btn" onClick={() => handleInput("1")}>1</button>
        <button className="calc-btn" onClick={() => handleInput("2")}>2</button>
        <button className="calc-btn" onClick={() => handleInput("3")}>3</button>
        <button className="calc-btn operator" onClick={() => handleInput("+")}>+</button>

        <button className="calc-btn zero" onClick={() => handleInput("0")}>0</button>
        <button className="calc-btn" onClick={() => handleInput(".")}>.</button>
        <button className="calc-btn operator" onClick={calculate}>=</button>
      </div>
    </div>
  );
};


export default Calculator;
