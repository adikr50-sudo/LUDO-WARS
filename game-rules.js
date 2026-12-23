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
    if (!Number.isInteger(start) || start < 0 || start > 51 ||
        !Number.isInteger(progress) || progress < 0 || progress > 50) return NaN;
    return (start + progress) % 52;
  }
  function isSafeSquare(square, safeSquares) {
    return Array.isArray(safeSquares) && safeSquares.indexOf(square) !== -1;
  }
  function captureCandidates(tokens, starts, activePlayers, movingPlayer, progress, safeSquares) {
    if (!Array.isArray(tokens) || !Array.isArray(starts) || !Array.isArray(activePlayers) ||
        !Number.isInteger(movingPlayer) || !Number.isInteger(progress) || progress < 0 || progress > 50 ||
        movingPlayer < 0 || movingPlayer >= tokens.length ||
        !Number.isInteger(starts[movingPlayer]) || starts[movingPlayer] < 0 || starts[movingPlayer] > 51 ||
        !Array.isArray(tokens[movingPlayer])) return [];
    var landing = landingSquare(starts[movingPlayer], progress);
    if (!Number.isInteger(landing)) return [];
    if (isSafeSquare(landing, safeSquares)) return [];
    var victims = [];
    var seenPlayers = Object.create(null);
    activePlayers.forEach(function (player) {
      if (!Number.isInteger(player) || player < 0 || player >= tokens.length ||
          player === movingPlayer || seenPlayers[player] || !Array.isArray(tokens[player]) ||
          !Number.isInteger(starts[player]) || starts[player] < 0 || starts[player] > 51) return;
      seenPlayers[player] = true;
      tokens[player].forEach(function (piece, tokenIndex) {
        if (Number.isInteger(piece) && piece >= 0 && piece <= 50 && landingSquare(starts[player], piece) === landing) {
          victims.push({ player: player, token: tokenIndex });
        }
      });
    });
    return victims;
  }
  function activePlayers(count) {
    if (count === 2) return [0, 2];
    if (count === 4) return [0, 1, 2, 3];
    return [];
  }
  function hasWon(tokens) {
    return Array.isArray(tokens) && tokens.length === 4 && tokens.every(function (p) { return p === 56; });
  }
  function shouldLoseTurnForThreeSixes(sixes) { return Number.isInteger(sixes) && sixes >= 3; }
  function shouldRetainTurn(dice, captured, finished) { return dice === 6 || captured === true || finished === true; }
  var api = {
    legalMoves: legalMoves,
    activePlayers: activePlayers,
    hasWon: hasWon,
    shouldLoseTurnForThreeSixes: shouldLoseTurnForThreeSixes,
    shouldRetainTurn: shouldRetainTurn,
    landingSquare: landingSquare,
    isSafeSquare: isSafeSquare,
    captureCandidates: captureCandidates
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.LudoRules = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
