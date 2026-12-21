#!/usr/bin/env node
/**
 * Преобразует embeddings.csv:
 *  - убирает колонку "id"
 *  - добавляет колонку "updated_at" с фиксированным значением
 *
 * Запуск:
 *   node fix_csv.js embeddings.csv embeddings_fixed.csv
 */

import fs from "node:fs";
import path from "node:path";

const UPDATED_AT = "2026-12-16 21:00:00.909187+00";

// ---------------- CSV-парсер (RFC 4180, поддержка кавычек и переносов строк) ----------------

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(field);
        field = "";
      } else if (ch === "\n") {
        row.push(field);
        field = "";
        rows.push(row);
        row = [];
      } else if (ch === "\r") {
        // пропускаем, обработаем \n
      } else {
        field += ch;
      }
    }
  }

  // последняя строка без \n
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

function csvEscape(value) {
  if (value === null || value === undefined) return "";
  return '"' + String(value).replace(/"/g, '""') + '"';
}

// ---------------- main ----------------

function main() {
  const [inputPath, outputPath] = process.argv.slice(2);

  if (!inputPath || !outputPath) {
    console.error("Использование: node fix_csv.js <input.csv> <output.csv>");
    process.exit(1);
  }

  const raw = fs.readFileSync(path.resolve(inputPath), "utf8");
  const rows = parseCSV(raw);

  if (rows.length === 0) {
    console.error("Пустой CSV");
    process.exit(1);
  }

  const header = rows[0];

  // Индексы нужных колонок
  const idxTemplateId = header.indexOf("template_id");
  const idxEmbedding = header.indexOf("embedding");
  const idxContent = header.indexOf("content");

  if (idxTemplateId === -1 || idxEmbedding === -1 || idxContent === -1) {
    console.error(
      "В заголовке не найдены обязательные колонки template_id/embedding/content",
    );
    console.error("Найдено:", header);
    process.exit(1);
  }

  // Новый заголовок: без id, с updated_at
  const newHeader = ["template_id", "embedding", "content", "updated_at"];

  const outLines = [newHeader.map(csvEscape).join(",")];

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (r.length === 1 && r[0] === "") continue; // пустая строка

    const newRow = [
      r[idxTemplateId],
      r[idxEmbedding],
      r[idxContent],
      UPDATED_AT,
    ];

    outLines.push(newRow.map(csvEscape).join(","));
  }

  fs.writeFileSync(
    path.resolve(outputPath),
    outLines.join("\n") + "\n",
    "utf8",
  );

  console.log(`Готово. Строк: ${rows.length - 1}. Файл: ${outputPath}`);
  console.log(`Колонки: ${newHeader.join(", ")}`);
  console.log(`updated_at = ${UPDATED_AT}`);
}

main();
