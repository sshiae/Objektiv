/**
 * Утилиты для валидации данных
 */

/**
 * Валидирует текст по регулярному выражению
 * @param text - текст для валидации
 * @param regexp - регулярное выражение
 * @returns true если текст соответствует regex, false в противном случае
 */
export const validateByRegex = (text: string, regexp: string): boolean => {
  if (!regexp) return true;

  try {
    const regex = new RegExp(regexp);
    return regex.test(text);
  } catch (err) {
    console.error("Некорректное регулярное выражение:", err);
    return false;
  }
};

/**
 * Валидирует дату по регулярному выражению
 * @param date - дата для валидации
 * @param regexp - регулярное выражение
 * @returns true если дата соответствует regex, false в противном случае
 */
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
    console.error("Некорректное регулярное выражение:", err);
    return false;
  }
};

/**
 * Получает сообщение об ошибке валидации
 * @param fieldType - тип поля (text, date, etc.)
 * @returns сообщение об ошибке
 */
export const getValidationErrorMessage = (
  fieldType: string = "text",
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

/**
 * Проверяет, является ли регулярное выражение валидным
 * @param regexp - строка с регулярным выражением
 * @returns true если regex валидный, false в противном случае
 */
export const isValidRegex = (regexp: string): boolean => {
  try {
    new RegExp(regexp);
    return true;
  } catch {
    return false;
  }
};
