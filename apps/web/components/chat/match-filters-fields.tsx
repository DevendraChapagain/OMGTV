"use client";

import type { Gender, MatchFilters } from "@omgtv/shared/types";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  COUNTRY_OPTIONS,
  GENDER_OPTIONS,
  LANGUAGE_OPTIONS,
  optionLabel,
} from "@/lib/options";

const ANY_VALUE = "any";
const UNSPECIFIED_VALUE = "unspecified";

export function MatchFiltersFields({
  filters,
  onChange,
  disabled = false,
}: {
  filters: MatchFilters | undefined;
  onChange: (filters: MatchFilters | undefined) => void;
  disabled?: boolean;
}) {
  const genderLabel = optionLabel(GENDER_OPTIONS, filters?.gender) ?? "Prefer not to say";
  const lookingForLabel = optionLabel(GENDER_OPTIONS, filters?.lookingFor) ?? "Anyone";
  const languageLabel = optionLabel(LANGUAGE_OPTIONS, filters?.language) ?? "Any language";
  const countryLabel = optionLabel(COUNTRY_OPTIONS, filters?.country) ?? "Any country";
  const sameLan = filters?.sameLan ?? false;

  const commit = (next: MatchFilters) => {
    onChange(Object.keys(next).length > 0 ? next : undefined);
  };

  const updateCode = (key: "language" | "country", value: string) => {
    const next: MatchFilters = { ...(filters ?? {}) };

    if (value === ANY_VALUE) {
      delete next[key];
    } else {
      next[key] = value;
    }

    commit(next);
  };

  const updateGender = (key: "gender" | "lookingFor", value: string) => {
    const next: MatchFilters = { ...(filters ?? {}) };

    if (value === ANY_VALUE || value === UNSPECIFIED_VALUE) {
      delete next[key];
    } else {
      next[key] = value as Gender;
    }

    commit(next);
  };

  const updateSameLan = (value: boolean) => {
    const next: MatchFilters = { ...(filters ?? {}) };

    if (value) {
      next.sameLan = true;
    } else {
      delete next.sameLan;
    }

    commit(next);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="filter-gender" className="text-xs text-muted-foreground">
            I am
          </Label>
          <Select
            value={filters?.gender ?? UNSPECIFIED_VALUE}
            onValueChange={(value) => updateGender("gender", value)}
            disabled={disabled}
          >
            <SelectTrigger id="filter-gender" className="w-full">
              <SelectValue placeholder="Prefer not to say">
                {genderLabel}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={UNSPECIFIED_VALUE}>Prefer not to say</SelectItem>
              {GENDER_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filter-looking-for" className="text-xs text-muted-foreground">
            I want to meet
          </Label>
          <Select
            value={filters?.lookingFor ?? ANY_VALUE}
            onValueChange={(value) => updateGender("lookingFor", value)}
            disabled={disabled}
          >
            <SelectTrigger id="filter-looking-for" className="w-full">
              <SelectValue placeholder="Anyone">{lookingForLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY_VALUE}>Anyone</SelectItem>
              {GENDER_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="filter-language" className="text-xs text-muted-foreground">
            Language
          </Label>
          <Select
            value={filters?.language ?? ANY_VALUE}
            onValueChange={(value) => updateCode("language", value)}
            disabled={disabled}
          >
            <SelectTrigger id="filter-language" className="w-full">
              <SelectValue placeholder="Any language">{languageLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY_VALUE}>Any language</SelectItem>
              {LANGUAGE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filter-country" className="text-xs text-muted-foreground">
            Country
          </Label>
          <Select
            value={filters?.country ?? ANY_VALUE}
            onValueChange={(value) => updateCode("country", value)}
            disabled={disabled}
          >
            <SelectTrigger id="filter-country" className="w-full">
              <SelectValue placeholder="Any country">{countryLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY_VALUE}>Any country</SelectItem>
              {COUNTRY_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
        <div className="space-y-0.5">
          <p className="text-sm font-medium">Same local network</p>
          <p className="text-xs text-muted-foreground">
            Only match with people on this local network (LAN).
          </p>
        </div>
        <Switch checked={sameLan} onCheckedChange={updateSameLan} disabled={disabled} />
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Optional. Language, country, and gender choices only match when both
        people&apos;s selections fit. Gender is self-reported.
      </p>
    </div>
  );
}
