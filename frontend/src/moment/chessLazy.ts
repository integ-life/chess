// The lazy chunk of the end-of-game moment: scene, engine and synth recipes.
// Imported with import() when the game reaches move 10 or someone is in check, so it is ready at the end.
export { buildChessScene, type ChessSceneInput } from './chessScene'
export { registerMomentSfx, sfxCue } from './sfxRecipes'
