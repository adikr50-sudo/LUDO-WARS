(function (root) {
  "use strict";
  function legalMoves(tokens, dice) {
    if (!Array.isArray(tokens) || !Number.isInteger(dice) || dice < 1 || dice > 6) return [];
    var moves = [];
    tokens.forEach(function (progress, index) {
      if (progress === -1 ? dice === 6 : progress >= 0 && progress < 56 && progress + dice <= 56) moves.push(index);
    });
    return moves;
  }
  function landingSquare(start, progress) {
    return (start + progress) % 52;
  }
  function isSafeSquare(square, safeSquares) {
    return Array.isArray(safeSquares) && safeSquares.indexOf(square) !== -1;
  }
  var api = { legalMoves: legalMoves, landingSquare: landingSquare, isSafeSquare: isSafeSquare };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.LudoRules = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
