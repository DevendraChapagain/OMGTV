"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  DrawAndGuessEvent,
  DrawStroke,
  GameEventPayload,
  GameKind,
  RockPaperScissorsEvent,
  RpsChoice,
  TicTacToeEvent,
  WouldYouRatherEvent,
} from "@omgtv/shared/types";

import type { AppSocket, ChatMatch } from "@/hooks/use-random-chat";
import { drawWordForRound, nextDrawWord } from "@/lib/games";

export type GameRole = "host" | "guest";
export type TttCell = "X" | "O" | null;
type Sender = "self" | "peer";

export type AnyGameEvent =
  | TicTacToeEvent
  | RockPaperScissorsEvent
  | DrawAndGuessEvent
  | WouldYouRatherEvent;

export interface TttState {
  board: TttCell[];
  turn: GameRole;
  wins: Record<GameRole, number>;
  round: number;
}

export interface RpsRoundResult {
  round: number;
  host: RpsChoice;
  guest: RpsChoice;
  winner: GameRole | "tie";
}

export interface RpsState {
  round: number;
  picks: Record<GameRole, RpsChoice | null>;
  score: Record<GameRole, number>;
  history: RpsRoundResult[];
  matchOver: boolean;
}

export interface DrawGuess {
  id: string;
  from: GameRole;
  text: string;
}

export interface DrawState {
  round: number;
  drawer: GameRole;
  strokes: DrawStroke[];
  guesses: DrawGuess[];
  scores: Record<GameRole, number>;
  roundEnd: { word: string; winner: GameRole | null } | null;
  word: string | null;
}

export interface WyrState {
  index: number;
  votes: Record<GameRole, 0 | 1 | null>;
  agree: number;
  rounds: number;
}

export interface GamesState {
  matchKey: string;
  incoming: GameKind | null;
  outgoing: GameKind | null;
  active: GameKind | null;
  role: GameRole | null;
  notice: string | null;
  ttt: TttState;
  rps: RpsState;
  draw: DrawState;
  wyr: WyrState;
}

const MAX_DRAW_STROKES = 3_000;

function other(role: GameRole): GameRole {
  return role === "host" ? "guest" : "host";
}

function emptyState(matchKey = ""): GamesState {
  return {
    matchKey,
    incoming: null,
    outgoing: null,
    active: null,
    role: null,
    notice: null,
    ttt: {
      board: Array<TttCell>(9).fill(null),
      turn: "host",
      wins: { host: 0, guest: 0 },
      round: 0,
    },
    rps: {
      round: 1,
      picks: { host: null, guest: null },
      score: { host: 0, guest: 0 },
      history: [],
      matchOver: false,
    },
    draw: {
      round: 1,
      drawer: "host",
      strokes: [],
      guesses: [],
      scores: { host: 0, guest: 0 },
      roundEnd: null,
      word: null,
    },
    wyr: {
      index: 0,
      votes: { host: null, guest: null },
      agree: 0,
      rounds: 0,
    },
  };
}

export function tttWinner(board: TttCell[]): GameRole | null {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (const [a, b, c] of lines) {
    if (a === undefined || b === undefined || c === undefined) continue;
    const value = board[a];
    if (value && value === board[b] && value === board[c]) {
      return value === "X" ? "host" : "guest";
    }
  }
  return null;
}

function rpsBeats(a: RpsChoice, b: RpsChoice): boolean {
  return (
    (a === "rock" && b === "scissors") ||
    (a === "scissors" && b === "paper") ||
    (a === "paper" && b === "rock")
  );
}

function reduce(
  state: GamesState,
  payload: GameEventPayload,
  from: Sender,
): GamesState {
  const event = payload.event;

  if (event.type === "invite") {
    if (from === "self") {
      if (state.active || state.outgoing) return state;
      return { ...state, outgoing: payload.game, notice: null };
    }
    if (state.active) return state;
    return { ...state, incoming: payload.game, notice: null };
  }

  if (event.type === "accept") {
    if (from === "peer") {
      if (state.outgoing !== payload.game) return state;
      const accepted: GamesState = {
        ...state,
        active: payload.game,
        role: "host",
        outgoing: null,
        incoming: null,
        notice: null,
        ttt: { ...emptyState(state.matchKey).ttt },
        rps: { ...emptyState(state.matchKey).rps },
        draw: { ...emptyState(state.matchKey).draw },
        wyr: { ...emptyState(state.matchKey).wyr },
      };
      return {
        ...accepted,
        draw: {
          ...accepted.draw,
          word: drawWordForRound(1, "host"),
        },
      };
    }
    if (state.incoming !== payload.game) return state;
    const accepted: GamesState = {
      ...state,
      active: payload.game,
      role: "guest",
      outgoing: null,
      incoming: null,
      notice: null,
      ttt: { ...emptyState(state.matchKey).ttt },
      rps: { ...emptyState(state.matchKey).rps },
      draw: { ...emptyState(state.matchKey).draw },
      wyr: { ...emptyState(state.matchKey).wyr },
    };
    return {
      ...accepted,
      draw: {
        ...accepted.draw,
        word: null,
      },
    };
  }

  if (event.type === "decline") {
    if (from === "self") {
      if (state.incoming) return { ...state, incoming: null };
      return { ...state, outgoing: null };
    }
    return {
      ...state,
      outgoing: null,
      notice: state.outgoing ? "Your invite was declined." : state.notice,
    };
  }

  if (event.type === "leave") {
    if (state.active !== payload.game) return state;
    return {
      ...emptyState(state.matchKey),
      notice: from === "peer" ? "Your partner left the game." : null,
    };
  }

  if (state.active !== payload.game || !state.role) return state;

  const sender: GameRole = from === "self" ? state.role : other(state.role);

  switch (payload.game) {
    case "tic-tac-toe": {
      const ttt = state.ttt;
      const move = event as TicTacToeEvent;
      if (move.type === "move") {
        if (ttt.turn !== sender || ttt.board[move.cell]) return state;
        const board = [...ttt.board];
        board[move.cell] = sender === "host" ? "X" : "O";
        const winner = tttWinner(board);
        const wins = { ...ttt.wins };
        if (winner) wins[winner] += 1;
        const finished = winner !== null || board.every(Boolean);
        return {
          ...state,
          ttt: {
            ...ttt,
            board,
            wins,
            turn: finished ? sender : other(sender),
          },
        };
      }
      if (move.type === "restart") {
        const round = ttt.round + 1;
        return {
          ...state,
          ttt: {
            ...ttt,
            round,
            board: Array<TttCell>(9).fill(null),
            turn: round % 2 === 0 ? "host" : "guest",
          },
        };
      }
      return state;
    }

    case "rock-paper-scissors": {
      const rps = state.rps;
      const action = event as RockPaperScissorsEvent;

      if (action.type === "pick") {
        if (rps.matchOver || action.round !== rps.round || rps.picks[sender]) {
          return state;
        }
        const picks = { ...rps.picks, [sender]: action.choice };
        if (!picks.host || !picks.guest) {
          return { ...state, rps: { ...rps, picks } };
        }
        const winner: GameRole | "tie" =
          picks.host === picks.guest
            ? "tie"
            : rpsBeats(picks.host, picks.guest)
              ? "host"
              : "guest";
        const score = { ...rps.score };
        if (winner !== "tie") score[winner] += 1;
        const matchOver = winner !== "tie" && score[winner] >= 3;
        return {
          ...state,
          rps: {
            ...rps,
            picks,
            score,
            matchOver,
            history: [
              ...rps.history,
              { round: rps.round, host: picks.host, guest: picks.guest, winner },
            ],
          },
        };
      }

      if (action.type === "next-round") {
        if (rps.matchOver || action.round !== rps.round) return state;
        return {
          ...state,
          rps: {
            ...rps,
            round: rps.round + 1,
            picks: { host: null, guest: null },
          },
        };
      }

      if (action.type === "rematch") {
        return {
          ...state,
          rps: {
            ...emptyState(state.matchKey).rps,
          },
        };
      }
      return state;
    }

    case "draw-and-guess": {
      const draw = state.draw;
      const action = event as DrawAndGuessEvent;

      if (action.type === "stroke") {
        if (sender !== draw.drawer) return state;
        return {
          ...state,
          draw: {
            ...draw,
            strokes: [...draw.strokes, action.stroke].slice(-MAX_DRAW_STROKES),
          },
        };
      }

      if (action.type === "clear") {
        if (sender !== draw.drawer) return state;
        return { ...state, draw: { ...draw, strokes: [] } };
      }

      if (action.type === "guess") {
        if (sender === draw.drawer) return state;
        return {
          ...state,
          draw: {
            ...draw,
            guesses: [
              ...draw.guesses,
              { id: action.id, from: sender, text: action.text },
            ].slice(-40),
          },
        };
      }

      if (action.type === "round-end") {
        if (sender !== draw.drawer) return state;
        const winner =
          action.winner === "guesser" ? other(draw.drawer) : null;
        const scores = { ...draw.scores };
        if (winner) scores[winner] += 1;
        return {
          ...state,
          draw: {
            ...draw,
            scores,
            roundEnd: { word: action.word, winner },
          },
        };
      }

      if (action.type === "next-round") {
        if (action.round !== draw.round) return state;
        const round = draw.round + 1;
        const drawer = other(draw.drawer);
        return {
          ...state,
          draw: {
            ...draw,
            round,
            drawer,
            strokes: [],
            guesses: [],
            roundEnd: null,
            word:
              state.role === drawer ? drawWordForRound(round, drawer) : null,
          },
        };
      }
      return state;
    }

    case "would-you-rather": {
      const wyr = state.wyr;
      const action = event as WouldYouRatherEvent;

      if (action.type === "vote") {
        if (action.index !== wyr.index) return state;
        if (wyr.votes.host !== null && wyr.votes.guest !== null) return state;
        const votes = { ...wyr.votes, [sender]: action.option };
        if (votes.host !== null && votes.guest !== null) {
          return {
            ...state,
            wyr: {
              ...wyr,
              votes,
              rounds: wyr.rounds + 1,
              agree: wyr.agree + (votes.host === votes.guest ? 1 : 0),
            },
          };
        }
        return { ...state, wyr: { ...wyr, votes } };
      }

      if (action.type === "next") {
        if (action.from !== wyr.index) return state;
        return {
          ...state,
          wyr: {
            ...wyr,
            index: wyr.index + 1,
            votes: { host: null, guest: null },
          },
        };
      }
      return state;
    }
  }
}

export interface UseGamesResult {
  state: GamesState;
  invite: (game: GameKind) => void;
  accept: () => void;
  decline: () => void;
  leave: () => void;
  send: (event: AnyGameEvent) => void;
  changeWord: () => void;
  clearNotice: () => void;
}

export function useGames({
  socket,
  match,
}: {
  socket: AppSocket | null;
  match: ChatMatch | null;
}): UseGamesResult {
  const matchKey = match
    ? `${match.mode}:${match.peer.alias}:${match.initiator ? "1" : "0"}`
    : "";

  const [state, setState] = useState<GamesState>(emptyState);
  const stateRef = useRef(state);

  // Game state belongs to one match. When the match changes, the previous
  // state is discarded on the next read instead of via a reset effect.
  const baseState = useCallback((): GamesState => {
    const current = stateRef.current;
    return current.matchKey === matchKey ? current : emptyState(matchKey);
  }, [matchKey]);

  const update = useCallback(
    (updater: (current: GamesState) => GamesState) => {
      const next = updater(baseState());
      if (next === stateRef.current) return;
      stateRef.current = next;
      setState(next);
    },
    [baseState],
  );

  const emit = useCallback((payload: GameEventPayload) => {
    socket?.emit("game:event", payload);
  }, [socket]);

  const dispatch = useCallback(
    (payload: GameEventPayload) => {
      emit(payload);
      update((current) => reduce(current, payload, "self"));
    },
    [emit, update],
  );

  useEffect(() => {
    if (!socket) return;

    const onGameEvent = (payload: GameEventPayload) => {
      const current = baseState();

      // One game at a time: politely decline invites while busy or waiting.
      if (payload.event.type === "invite" && (current.active || current.outgoing)) {
        socket.emit("game:event", {
          game: payload.game,
          event: { type: "decline" },
        } as GameEventPayload);
        return;
      }

      update((latest) => reduce(latest, payload, "peer"));
    };

    socket.on("game:event", onGameEvent);
    return () => {
      socket.off("game:event", onGameEvent);
    };
  }, [socket, update, baseState]);

  const invite = useCallback(
    (game: GameKind) => {
      const current = baseState();
      if (current.active || current.outgoing) return;
      dispatch({ game, event: { type: "invite" } } as GameEventPayload);
    },
    [baseState, dispatch],
  );

  const accept = useCallback(() => {
    const game = baseState().incoming;
    if (!game) return;
    dispatch({ game, event: { type: "accept" } } as GameEventPayload);
  }, [baseState, dispatch]);

  const decline = useCallback(() => {
    const current = baseState();
    const game = current.incoming ?? current.outgoing;
    if (!game) return;
    dispatch({ game, event: { type: "decline" } } as GameEventPayload);
  }, [baseState, dispatch]);

  const leave = useCallback(() => {
    const game = baseState().active;
    if (!game) return;
    dispatch({ game, event: { type: "leave" } } as GameEventPayload);
  }, [baseState, dispatch]);

  const send = useCallback(
    (event: AnyGameEvent) => {
      const game = baseState().active;
      if (!game) return;
      // The active game determines the event shape; components only render
      // the controls for that game.
      dispatch({ game, event } as GameEventPayload);
    },
    [baseState, dispatch],
  );

  const changeWord = useCallback(() => {
    update((current) => {
      if (current.active !== "draw-and-guess") return current;
      if (current.role !== current.draw.drawer) return current;
      return {
        ...current,
        draw: { ...current.draw, word: nextDrawWord(current.draw.word) },
      };
    });
  }, [update]);

  const clearNotice = useCallback(() => {
    update((current) => (current.notice ? { ...current, notice: null } : current));
  }, [update]);

  const view = useMemo(
    () => (state.matchKey === matchKey ? state : emptyState(matchKey)),
    [state, matchKey],
  );

  return {
    state: view,
    invite,
    accept,
    decline,
    leave,
    send,
    changeWord,
    clearNotice,
  };
}
