(function (root) {
  "use strict";
  function legalMoves(tokens, dice) {
    if (!Array.isArray(tokens) || !Number.isInteger(dice) || dice < 1 || dice > 6) return [];
    var moves = [];
    tokens.forEach(function (progress, index) {
      if (!Number.isInteger(progress)) return;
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
  function captureCandidates(tokens, starts, activePlayers, movingPlayer, progress, safeSquares) {
    if (!Array.isArray(tokens) || !Array.isArray(starts) || !Array.isArray(activePlayers) ||
        !Number.isInteger(movingPlayer) || !Number.isInteger(progress) || progress < 0 || progress > 50 ||
        typeof starts[movingPlayer] !== "number") return [];
    var landing = landingSquare(starts[movingPlayer], progress);
    if (isSafeSquare(landing, safeSquares)) return [];
    var victims = [];
    activePlayers.forEach(function (player) {
      if (player === movingPlayer || !Array.isArray(tokens[player]) || typeof starts[player] !== "number") return;
      tokens[player].forEach(function (piece, tokenIndex) {
        if (Number.isInteger(piece) && piece >= 0 && piece <= 50 && landingSquare(starts[player], piece) === landing) {
          victims.push({ player: player, token: tokenIndex });
        }
      });
    });
    return victims;
  }
  var api = {
    legalMoves: legalMoves,
    landingSquare: landingSquare,
    isSafeSquare: isSafeSquare,
    captureCandidates: captureCandidates
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.LudoRules = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
