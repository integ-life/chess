import { create } from 'zustand'
import type { Move, Position } from '../chess/types'
import { START_FEN, fromFEN } from '../chess/fen'
import { gameStatus } from '../chess/movegen'
import { isLegal, makeMove } from '../chess/position'
import { moveFromICCS, moveToICCS } from '../chess/notation'
import type { Exploration } from '../api/client'
import { getExploration, saveExploration } from '../offline/repo'
import type { QipuRecord } from '../qipu/format'
import { qipuToVariationTree } from '../qipu/format'

export interface VariationNode {
  id: string
  move: string | null // UCI (stored form; shown as SAN); null at the root
  note: string
  children: VariationNode[] // children[0] 为主线
}

export interface VariationTree {
  rootFen: string
  root: VariationNode
  currentNodeId?: string
}

export function newTree(rootFen: string): VariationTree {
  return { rootFen, root: { id: crypto.randomUUID(), move: null, note: '', children: [] } }
}

// 根到目标节点的路径（含两端）；找不到返回 null
export function findPath(root: VariationNode, id: string): VariationNode[] | null {
  if (root.id === id) return [root]
  for (const child of root.children) {
    const sub = findPath(child, id)
    if (sub) return [root, ...sub]
  }
  return null
}

function findParent(root: VariationNode, id: string): VariationNode | null {
  for (const child of root.children) {
    if (child.id === id) return root
    const found = findParent(child, id)
    if (found) return found
  }
  return null
}

function mainlineLeafId(root: VariationNode): string {
  let node = root
  while (node.children.length > 0) {
    node = node.children[0]
  }
  return node.id
}

export function appendLineToNode(
  tree: VariationTree,
  nodeId: string,
  moves: string[],
): { tree: VariationTree; currentNodeId: string; changed: boolean } | null {
  const path = findPath(tree.root, nodeId)
  if (!path) return null
  let node = path[path.length - 1]
  let changed = false

  for (const move of moves) {
    const existing = node.children.find((child) => child.move === move)
    if (existing) {
      node = existing
      continue
    }
    const child: VariationNode = { id: crypto.randomUUID(), move, note: '', children: [] }
    node.children.push(child)
    node = child
    changed = true
  }

  return { tree: { ...tree }, currentNodeId: node.id, changed }
}

export function resumeNodeId(tree: VariationTree): string {
  return tree.currentNodeId && findPath(tree.root, tree.currentNodeId)
    ? tree.currentNodeId
    : mainlineLeafId(tree.root)
}

/**
 * Throws if the tree cannot be shown: a root FEN that does not parse or has no kings, or a move that is
 * not UCI or not legal where it stands. Used before a tree reaches the page, so a bad library record or
 * a hand-edited ?fen= becomes an error message instead of a crash during render.
 */
export function checkTree(tree: VariationTree): void {
  const root = fromFEN(tree.rootFen)
  gameStatus(root) // throws when a king is missing
  const walk = (node: VariationNode, pos: Position) => {
    for (const child of node.children) {
      if (!child.move) throw new Error('variation without a move')
      const m = moveFromICCS(child.move)
      if (!isLegal(pos, m)) throw new Error(`illegal move ${child.move}`)
      walk(child, makeMove(pos, m))
    }
  }
  walk(tree.root, root)
}

// 沿路径重放得到局面
export function positionAt(tree: VariationTree, nodeId: string): Position {
  const path = findPath(tree.root, nodeId) ?? [tree.root]
  let pos = fromFEN(tree.rootFen)
  for (const node of path) {
    if (node.move) pos = makeMove(pos, moveFromICCS(node.move))
  }
  return pos
}

/** Why the requested analysis could not be opened; the page shows a localized message. */
export type ExploreLoadError = 'not-found' | 'unreadable' | 'message'

interface ExploreState {
  id: string
  title: string
  gameId: string | null
  tree: VariationTree
  currentNodeId: string
  dirty: boolean
  loading: boolean
  saving: boolean
  /** save error (raw message) */
  error: string | null
  /** set when the requested analysis, game position or library record could not be opened */
  loadError: ExploreLoadError | null
  loadErrorDetail: string | null
  createdAt: number
  persisted: boolean
  fresh: (rootFen?: string, gameId?: string | null) => void
  loadQipu: (qipu: QipuRecord) => void
  /** reset to an empty board and show `message` as the error (e.g. an unknown library study id) */
  failLoad: (message: string) => void
  load: (id: string) => Promise<void>
  setTitle: (t: string) => void
  playMove: (m: Move) => void
  goto: (nodeId: string) => void
  gotoParent: () => void
  setNote: (nodeId: string, note: string) => void
  promote: (nodeId: string) => void
  deleteSubtree: (nodeId: string) => void
  /** `defaultTitle`: the localized "Untitled analysis" saved when the title is empty */
  save: (defaultTitle?: string) => Promise<void>
}

// Every fresh/loadQipu/load bumps this, so a slow load that finishes after the user moved on is dropped.
let loadSeq = 0

function blankState(rootFen: string, gameId: string | null) {
  const tree = newTree(rootFen)
  return {
    id: crypto.randomUUID(),
    title: '',
    gameId,
    tree,
    currentNodeId: tree.root.id,
    dirty: false,
    loading: false,
    saving: false,
    error: null,
    loadError: null,
    loadErrorDetail: null,
    createdAt: Date.now(),
    persisted: false,
  }
}

const detail = (err: unknown) => (err instanceof Error ? err.message : String(err))

export const useExploreStore = create<ExploreState>((set, get) => ({
  ...blankState(START_FEN, null),

  fresh: (rootFen = START_FEN, gameId = null) => {
    loadSeq++
    try {
      checkTree(newTree(rootFen))
      set(blankState(rootFen, gameId))
    } catch (err) {
      set({ ...blankState(START_FEN, null), loadError: 'unreadable', loadErrorDetail: detail(err) })
    }
  },

  loadQipu: (qipu) => {
    loadSeq++
    try {
      const tree = qipuToVariationTree(qipu)
      checkTree(tree)
      set({ ...blankState(tree.rootFen, null), title: qipu.title, tree, currentNodeId: tree.root.id, dirty: true })
    } catch (err) {
      // never keep the previous analysis on screen: Save would write it under the new title
      set({ ...blankState(START_FEN, null), loadError: 'unreadable', loadErrorDetail: detail(err) })
    }
  },

  failLoad: (message) => {
    loadSeq++
    set({ ...blankState(START_FEN, null), loadError: 'message', loadErrorDetail: message })
  },

  load: async (id) => {
    const seq = ++loadSeq
    set({ loading: true, error: null, loadError: null, loadErrorDetail: null })
    try {
      const e = await getExploration(id)
      if (seq !== loadSeq) return
      if (!e) {
        set({ ...blankState(START_FEN, null), loadError: 'not-found' })
        return
      }
      const tree = e.tree as VariationTree
      checkTree(tree)
      set({
        ...blankState(tree.rootFen, e.gameId ?? null),
        id: e.id,
        title: e.title,
        tree,
        currentNodeId: resumeNodeId(tree),
        createdAt: e.createdAt,
        persisted: true,
      })
    } catch (err) {
      if (seq !== loadSeq) return
      set({ ...blankState(START_FEN, null), loadError: 'unreadable', loadErrorDetail: detail(err) })
    }
  },

  setTitle: (title) => set({ title, dirty: true }),

  playMove: (m) => {
    const { tree, currentNodeId, dirty } = get()
    const path = findPath(tree.root, currentNodeId)
    if (!path) return
    const node = path[path.length - 1]
    const iccs = moveToICCS(m)
    const existing = node.children.find((c) => c.move === iccs)
    if (existing) {
      set({ currentNodeId: existing.id, dirty: dirty || tree.currentNodeId !== existing.id })
      return
    }
    const child: VariationNode = { id: crypto.randomUUID(), move: iccs, note: '', children: [] }
    node.children.push(child)
    set({ tree: { ...tree }, currentNodeId: child.id, dirty: true })
  },

  goto: (nodeId) => {
    const { currentNodeId } = get()
    if (nodeId !== currentNodeId) set({ currentNodeId: nodeId, dirty: true })
  },

  gotoParent: () => {
    const { tree, currentNodeId } = get()
    const parent = findParent(tree.root, currentNodeId)
    if (parent) set({ currentNodeId: parent.id, dirty: true })
  },

  setNote: (nodeId, note) => {
    const { tree } = get()
    const path = findPath(tree.root, nodeId)
    if (!path) return
    path[path.length - 1].note = note
    set({ tree: { ...tree }, dirty: true })
  },

  promote: (nodeId) => {
    const { tree } = get()
    const parent = findParent(tree.root, nodeId)
    if (!parent) return
    const idx = parent.children.findIndex((c) => c.id === nodeId)
    if (idx > 0) {
      const [node] = parent.children.splice(idx, 1)
      parent.children.unshift(node)
      set({ tree: { ...tree }, dirty: true })
    }
  },

  deleteSubtree: (nodeId) => {
    const { tree, currentNodeId } = get()
    const parent = findParent(tree.root, nodeId)
    if (!parent) return
    parent.children = parent.children.filter((c) => c.id !== nodeId)
    const stillThere = findPath(tree.root, currentNodeId)
    set({
      tree: { ...tree },
      currentNodeId: stillThere ? currentNodeId : parent.id,
      dirty: true,
    })
  },

  save: async (defaultTitle = 'Untitled analysis') => {
    const s = get()
    set({ saving: true, error: null })
    try {
      const payload: Exploration = {
        id: s.id,
        title: s.title.trim() || defaultTitle,
        rootFen: s.tree.rootFen,
        gameId: s.gameId ?? undefined,
        tree: { ...s.tree, currentNodeId: s.currentNodeId },
        createdAt: s.createdAt,
        updatedAt: Date.now(),
        deleted: false,
      }
      await saveExploration(payload)
      set({
        saving: false,
        dirty: false,
        title: payload.title,
        tree: payload.tree as VariationTree,
        persisted: true,
      })
    } catch (err) {
      set({ saving: false, error: err instanceof Error ? err.message : String(err) })
    }
  },
}))
