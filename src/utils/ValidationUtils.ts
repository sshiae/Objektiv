export const validateByRegex = (text: string, regexp: string): boolean => {
  if (!regexp) return true;

  try {
    const regex = new RegExp(regexp);
    return regex.test(text);
  } catch (err) {
    console.error("Invalid regular expression:", err);
    return false;
  }
};

export const validateDateByRegex = (date: Date, regexp: string): boolean => {
  if (!regexp) return true;

  try {
    const regex = new RegExp(regexp);
    const formattedDate = date.toLocaleDateString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    return regex.test(formattedDate);
  } catch (err) {
    console.error("Invalid regular expression:", err);
    return false;
  }
};

export const getValidationErrorMessage = (
  fieldType: string = "text"
): string => {
  switch (fieldType) {
    case "date":
      return "Дата не соответствует требуемому формату";
    case "text":
    case "string":
    default:
      return "Текст не соответствует требуемому формату";
  }
};

export const isValidRegex = (regexp: string): boolean => {
  try {
    new RegExp(regexp);
    return true;
  } catch {
    return false;
  }
};

export const isDefined = <T>(value: T | null | undefined): value is T =>
  value !== null && value !== undefined;

export const areDefined = (...values: any[]): boolean =>
  values.every((v) => v !== null && v !== undefined);
