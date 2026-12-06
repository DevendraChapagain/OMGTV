import { z } from "zod";

import {
  GAME_KINDS,
  GENDERS,
  LIMITS,
  MODES,
  REPORT_REASONS,
  RPS_CHOICES,
} from "./types";

const codeSchema = z
  .string()
  .trim()
  .regex(/^[a-z]{2}$/, "Expected a two-letter lowercase code");

const genderSchema = z.enum(GENDERS);

export const matchFiltersSchema = z
  .object({
    language: codeSchema.optional(),
    country: codeSchema.optional(),
    gender: genderSchema.optional(),
    lookingFor: genderSchema.optional(),
    sameLan: z.boolean().optional(),
  })
  .strict();

export const joinQueueSchema = z
  .object({
    mode: z.enum(MODES),
    filters: matchFiltersSchema.optional(),
  })
  .strict();

export const clientTokenSchema = z
  .string()
  .regex(
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    "Invalid client token",
  );

export const chatMessageSchema = z
  .object({
    text: z.string().trim().min(1).max(LIMITS.maxChatMessageLength),
  })
  .strict();

export const typingSchema = z
  .object({
    typing: z.boolean(),
  })
  .strict();

export const reportUserSchema = z
  .object({
    reason: z.enum(REPORT_REASONS),
    details: z.string().trim().max(LIMITS.maxReportDetailsLength).optional(),
  })
  .strict();

const rtcDescriptionSchema = z
  .object({
    type: z.enum(["offer", "answer"]),
    sdp: z.string().min(1).max(LIMITS.maxSdpLength),
  })
  .strict();

export const rtcOfferSchema = z
  .object({
    description: rtcDescriptionSchema.refine((value) => value.type === "offer", {
      message: "Expected an offer",
    }),
  })
  .strict();

export const rtcAnswerSchema = z
  .object({
    description: rtcDescriptionSchema.refine((value) => value.type === "answer", {
      message: "Expected an answer",
    }),
  })
  .strict();

const iceCandidateSchema = z
  .object({
    candidate: z.string().max(LIMITS.maxIceCandidateLength),
    sdpMid: z.string().max(64).nullable().optional(),
    sdpMLineIndex: z.number().int().min(0).max(64).nullable().optional(),
    usernameFragment: z.string().max(256).nullable().optional(),
  })
  .strict();

export const iceCandidatePayloadSchema = z
  .object({
    candidate: iceCandidateSchema,
  })
  .strict();

export type JoinQueueInput = z.infer<typeof joinQueueSchema>;
export type ChatMessageInput = z.infer<typeof chatMessageSchema>;
export type ReportUserInput = z.infer<typeof reportUserSchema>;
export type RtcOfferInput = z.infer<typeof rtcOfferSchema>;
export type RtcAnswerInput = z.infer<typeof rtcAnswerSchema>;
export type IceCandidateInput = z.infer<typeof iceCandidatePayloadSchema>;
export type TypingInput = z.infer<typeof typingSchema>;

const gameControlEventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("invite") }).strict(),
  z.object({ type: z.literal("accept") }).strict(),
  z.object({ type: z.literal("decline") }).strict(),
  z.object({ type: z.literal("leave") }).strict(),
]);

const drawStrokeSchema = z
  .object({
    x0: z.number().min(0).max(1),
    y0: z.number().min(0).max(1),
    x1: z.number().min(0).max(1),
    y1: z.number().min(0).max(1),
    color: z.string().regex(/^#[0-9a-f]{6}$/i),
    width: z.number().min(1).max(24),
  })
  .strict();

const ticTacToeEventSchema = z.discriminatedUnion("type", [
  ...gameControlEventSchema.options,
  z.object({ type: z.literal("move"), cell: z.number().int().min(0).max(8) }).strict(),
  z.object({ type: z.literal("restart") }).strict(),
]);

const rockPaperScissorsEventSchema = z.discriminatedUnion("type", [
  ...gameControlEventSchema.options,
  z
    .object({
      type: z.literal("pick"),
      round: z.number().int().min(1).max(100),
      choice: z.enum(RPS_CHOICES),
    })
    .strict(),
  z
    .object({ type: z.literal("next-round"), round: z.number().int().min(1).max(100) })
    .strict(),
  z.object({ type: z.literal("rematch") }).strict(),
]);

const drawAndGuessEventSchema = z.discriminatedUnion("type", [
  ...gameControlEventSchema.options,
  z.object({ type: z.literal("stroke"), stroke: drawStrokeSchema }).strict(),
  z.object({ type: z.literal("clear") }).strict(),
  z
    .object({
      type: z.literal("guess"),
      id: z.string().uuid(),
      text: z.string().trim().min(1).max(LIMITS.maxGameGuessLength),
    })
    .strict(),
  z
    .object({
      type: z.literal("round-end"),
      word: z.string().trim().min(1).max(LIMITS.maxGameWordLength),
      winner: z.literal("guesser").nullable(),
    })
    .strict(),
  z
    .object({ type: z.literal("next-round"), round: z.number().int().min(1).max(1000) })
    .strict(),
]);

const wouldYouRatherEventSchema = z.discriminatedUnion("type", [
  ...gameControlEventSchema.options,
  z
    .object({
      type: z.literal("vote"),
      index: z.number().int().min(0).max(10_000),
      option: z.union([z.literal(0), z.literal(1)]),
    })
    .strict(),
  z.object({ type: z.literal("next"), from: z.number().int().min(0).max(10_000) }).strict(),
]);

export const gameEventSchema = z.discriminatedUnion("game", [
  z.object({ game: z.literal(GAME_KINDS[0]), event: ticTacToeEventSchema }).strict(),
  z.object({ game: z.literal(GAME_KINDS[1]), event: rockPaperScissorsEventSchema }).strict(),
  z.object({ game: z.literal(GAME_KINDS[2]), event: drawAndGuessEventSchema }).strict(),
  z.object({ game: z.literal(GAME_KINDS[3]), event: wouldYouRatherEventSchema }).strict(),
]);

export type GameEventInput = z.infer<typeof gameEventSchema>;
