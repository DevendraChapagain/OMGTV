export interface Option {
  value: string;
  label: string;
}

export const LANGUAGE_OPTIONS: Option[] = [
  { value: "en", label: "English" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "pt", label: "Portuguese" },
  { value: "it", label: "Italian" },
  { value: "nl", label: "Dutch" },
  { value: "pl", label: "Polish" },
  { value: "sv", label: "Swedish" },
  { value: "tr", label: "Turkish" },
  { value: "ru", label: "Russian" },
  { value: "uk", label: "Ukrainian" },
  { value: "ar", label: "Arabic" },
  { value: "hi", label: "Hindi" },
  { value: "ne", label: "Nepali" },
  { value: "bn", label: "Bengali" },
  { value: "id", label: "Indonesian" },
  { value: "vi", label: "Vietnamese" },
  { value: "th", label: "Thai" },
  { value: "ja", label: "Japanese" },
  { value: "ko", label: "Korean" },
  { value: "zh", label: "Chinese" },
];

export const GENDER_OPTIONS: Option[] = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

export const COUNTRY_OPTIONS: Option[] = [
  { value: "us", label: "United States" },
  { value: "ca", label: "Canada" },
  { value: "mx", label: "Mexico" },
  { value: "br", label: "Brazil" },
  { value: "ar", label: "Argentina" },
  { value: "cl", label: "Chile" },
  { value: "co", label: "Colombia" },
  { value: "gb", label: "United Kingdom" },
  { value: "ie", label: "Ireland" },
  { value: "fr", label: "France" },
  { value: "de", label: "Germany" },
  { value: "nl", label: "Netherlands" },
  { value: "be", label: "Belgium" },
  { value: "es", label: "Spain" },
  { value: "pt", label: "Portugal" },
  { value: "it", label: "Italy" },
  { value: "ch", label: "Switzerland" },
  { value: "at", label: "Austria" },
  { value: "se", label: "Sweden" },
  { value: "no", label: "Norway" },
  { value: "dk", label: "Denmark" },
  { value: "fi", label: "Finland" },
  { value: "pl", label: "Poland" },
  { value: "cz", label: "Czechia" },
  { value: "ro", label: "Romania" },
  { value: "gr", label: "Greece" },
  { value: "tr", label: "Türkiye" },
  { value: "ua", label: "Ukraine" },
  { value: "ru", label: "Russia" },
  { value: "in", label: "India" },
  { value: "np", label: "Nepal" },
  { value: "pk", label: "Pakistan" },
  { value: "bd", label: "Bangladesh" },
  { value: "ph", label: "Philippines" },
  { value: "id", label: "Indonesia" },
  { value: "my", label: "Malaysia" },
  { value: "sg", label: "Singapore" },
  { value: "th", label: "Thailand" },
  { value: "vn", label: "Vietnam" },
  { value: "jp", label: "Japan" },
  { value: "kr", label: "South Korea" },
  { value: "cn", label: "China" },
  { value: "au", label: "Australia" },
  { value: "nz", label: "New Zealand" },
  { value: "za", label: "South Africa" },
  { value: "ng", label: "Nigeria" },
  { value: "ke", label: "Kenya" },
  { value: "eg", label: "Egypt" },
  { value: "sa", label: "Saudi Arabia" },
  { value: "ae", label: "United Arab Emirates" },
  { value: "il", label: "Israel" },
];

export function optionLabel(options: Option[], value: string | undefined): string | undefined {
  if (!value) return undefined;
  return options.find((option) => option.value === value)?.label;
}
