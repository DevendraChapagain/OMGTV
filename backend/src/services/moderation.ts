import { randomUUID } from "node:crypto";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Mode, ReportReason } from "@omgtv/shared/types";

import type { ServerConfig } from "../config";
import type { Logger } from "../utils/logger";

export interface ReportInput {
  mode: Mode;
  reason: ReportReason;
  details?: string;
  reporterRef: string;
  reportedRef: string;
}

export interface StoredReport {
  id: string;
  createdAt: string;
  mode: Mode;
  reason: ReportReason;
  details?: string;
  reporterRef: string;
  reportedRef: string;
}

interface ReportRow {
  id: string;
  created_at: string;
  mode: string;
  reason: string;
  details: string | null;
  reporter_ref: string;
  reported_ref: string;
}

const MAX_MEMORY_REPORTS = 500;

export class ModerationService {
  private readonly memory: StoredReport[] = [];
  private readonly supabase: SupabaseClient | null;
  private readonly reportsTable: string;

  constructor(
    config: ServerConfig,
    private readonly logger: Logger,
  ) {
    this.reportsTable = config.supabase?.reportsTable ?? "reports";
    this.supabase = config.supabase
      ? createClient(config.supabase.url, config.supabase.serviceRoleKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        })
      : null;
  }

  get persistenceEnabled(): boolean {
    return this.supabase !== null;
  }

  async submit(input: ReportInput): Promise<{ id: string; persisted: boolean }> {
    const report: StoredReport = {
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      mode: input.mode,
      reason: input.reason,
      ...(input.details ? { details: input.details } : {}),
      reporterRef: input.reporterRef,
      reportedRef: input.reportedRef,
    };

    this.remember(report);

    if (!this.supabase) {
      return { id: report.id, persisted: false };
    }

    try {
      const { error } = await this.supabase.from(this.reportsTable).insert({
        id: report.id,
        created_at: report.createdAt,
        mode: report.mode,
        reason: report.reason,
        details: report.details ?? null,
        reporter_ref: report.reporterRef,
        reported_ref: report.reportedRef,
      });

      if (error) {
        this.logger.error("Failed to persist report to Supabase", {
          error: error.message,
          reportId: report.id,
        });
        return { id: report.id, persisted: false };
      }

      return { id: report.id, persisted: true };
    } catch (error) {
      this.logger.error("Unexpected error persisting report", {
        error: error instanceof Error ? error.message : "unknown",
        reportId: report.id,
      });
      return { id: report.id, persisted: false };
    }
  }

  async list(limit = 50): Promise<StoredReport[]> {
    if (!this.supabase) {
      return this.memory.slice(-limit).reverse();
    }

    try {
      const { data, error } = await this.supabase
        .from(this.reportsTable)
        .select("id, created_at, mode, reason, details, reporter_ref, reported_ref")
        .order("created_at", { ascending: false })
        .limit(limit);

      if (error) throw new Error(error.message);

      return ((data ?? []) as ReportRow[]).map((row) => ({
        id: row.id,
        createdAt: row.created_at,
        mode: row.mode as Mode,
        reason: row.reason as ReportReason,
        ...(row.details ? { details: row.details } : {}),
        reporterRef: row.reporter_ref,
        reportedRef: row.reported_ref,
      }));
    } catch (error) {
      this.logger.error("Failed to read reports from Supabase; using memory", {
        error: error instanceof Error ? error.message : "unknown",
      });
      return this.memory.slice(-limit).reverse();
    }
  }

  private remember(report: StoredReport): void {
    this.memory.push(report);
    if (this.memory.length > MAX_MEMORY_REPORTS) {
      this.memory.splice(0, this.memory.length - MAX_MEMORY_REPORTS);
    }
  }
}
