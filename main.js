$(function () {

  const INITIAL_DISPLAY = "0";
  const DOUBLE_ZERO = "00";
  const CLEAR_COMMAND = "AC";
  const DOT_MARK = ".";
  const OPERATORS = ["+","-","*","/"];
  const MINUS = "-";
  const OP_OR_DOT = [...OPERATORS, DOT_MARK];
  const PRECISION_SIGNIFICANT_DIGITS = 12;

  const $display = $(".display");
  const $pad = $(".calculator table");

  function render(text) {
    $display.val(text && text.length ? text : INITIAL_DISPLAY);
  }

  function lastOpIndex(s) {
    return OPERATORS.reduce(
      (maxIdx, op) => Math.max(maxIdx, s.lastIndexOf(op)),
      -1
    );
  }

  function currentNumberBlock(s) {
    return s.slice(lastOpIndex(s) + 1);
  }

  function lastChar(s) {
    return s.slice(-1);
  }

  function isIncompleteExpr(s) {
    const lc = lastChar(s);
    return s === "" || s === MINUS || lc === DOT_MARK || OPERATORS.includes(lc);
  }

  function hasOperator(s) {
    return OPERATORS.some(op => s.includes(op));
  }

  render(INITIAL_DISPLAY);

  $pad.on("click", "input[type=button]", function () {
    const $button = $(this);
    const buttonValue = $(this).val();
    const currentText = $display.val();
    const expr = (currentText === INITIAL_DISPLAY ? "" : currentText);

    const isNumberButton = $button.hasClass("btn-number");
    const isDotButton = $button.hasClass("btn-dot");
    const isOperatorButton = $button.hasClass("btn-operator");
    const isEqualButton = $button.hasClass("btn-equal");
    const isClearButton = buttonValue === CLEAR_COMMAND;

    if (isClearButton) {
      render(INITIAL_DISPLAY);
      return;
    }

    if (isDotButton) {
      const block = currentNumberBlock(expr);
      if (block.includes(DOT_MARK)) return;
      const withLeadingZero = (block === "");
      render(expr + (withLeadingZero ? ("0" + DOT_MARK) : DOT_MARK));
      return;
    }

    if (isOperatorButton) {
      const lc = lastChar(expr);
      const opToAppend = $button.data("op");

      if (expr === "") {
        if (opToAppend === MINUS) render(MINUS);
        return;
      }

      if (OP_OR_DOT.includes(lc)) return;

      render(expr + opToAppend);
      return;
    }

    if (isEqualButton) {
      if (!hasOperator(expr) || isIncompleteExpr(expr)) return;

      const result = Function(`"use strict"; return (${expr});`)();
      const pretty = +Number(result).toPrecision(PRECISION_SIGNIFICANT_DIGITS);
      render(String(pretty));
      return;
    }

    if (isNumberButton) {
      const v = $button.data("value");
      const block = currentNumberBlock(expr);

      if (block === "" && v === DOUBLE_ZERO) return;

      if (block === "0") return;

      render(expr + String(v));
      return;
    }
  });

  $display.on("keydown input", (e) => {e.preventDefault(); return false; });
});
