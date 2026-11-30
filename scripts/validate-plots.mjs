#!/usr/bin/env node
import { readFile } from "node:fs/promises";

function parseCsv(source) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') { field += '"'; i++; }
      else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"' && field.length === 0) quoted = true;
    else if (char === ",") { row.push(field); field = ""; }
    else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((value) => value.trim() !== "")) rows.push(row);
      row = [];
    } else field += char;
  }
  if (quoted) throw new Error("CSV contains an unterminated quoted field.");
  row.push(field);
  if (row.some((value) => value.trim() !== "")) rows.push(row);
  return rows;
}

const file = process.argv[2];
if (!file) {
  console.error("Usage: npm run validate:plots -- <plots.csv>");
  process.exit(2);
}

try {
  const source = (await readFile(file, "utf8")).replace(/^\uFEFF/, "");
  const rows = parseCsv(source);
  if (rows.length < 2) throw new Error("CSV must contain a header and at least one data row.");
  const headers = rows[0].map((value) => value.trim());
  const required = ["block_number", "plot_number", "area_m2"];
  const missing = required.filter((header) => !headers.includes(header));
  if (missing.length) throw new Error(`Missing required columns: ${missing.join(", ")}`);
  if (new Set(headers).size !== headers.length) throw new Error("CSV contains duplicate column names.");
  const allowed = new Set(["block_number", "plot_number", "area_m2", "price", "status", "is_published", "geometry"]);
  const unknown = headers.filter((header) => !allowed.has(header));
  if (unknown.length) throw new Error(`Unsupported columns: ${unknown.join(", ")}`);
  const index = Object.fromEntries(headers.map((header, i) => [header, i]));
  const errors = [];
  const seen = new Map();
  const cell = (row, key) => (row[index[key]] ?? "").trim();

  for (let i = 1; i < rows.length; i++) {
    const line = i + 1, row = rows[i];
    if (row.length !== headers.length) {
      errors.push(`Line ${line}: expected ${headers.length} columns, received ${row.length}.`);
      continue;
    }
    const block = cell(row, "block_number"), plot = cell(row, "plot_number");
    if (!block || block.length > 40) errors.push(`Line ${line}: block_number is required and must be at most 40 characters.`);
    if (!plot || plot.length > 40) errors.push(`Line ${line}: plot_number is required and must be at most 40 characters.`);
    if (block && plot) {
      const key = `${block.toLocaleLowerCase()}::${plot.toLocaleLowerCase()}`;
      if (seen.has(key)) errors.push(`Line ${line}: duplicate block/plot pair; first seen on line ${seen.get(key)}.`);
      else seen.set(key, line);
    }
    const area = Number(cell(row, "area_m2"));
    if (!cell(row, "area_m2") || !Number.isFinite(area) || area <= 0 || area > 1000000)
      errors.push(`Line ${line}: area_m2 must be a number greater than 0 and no more than 1,000,000.`);
    if (index.price !== undefined && cell(row, "price") !== "") {
      const price = Number(cell(row, "price"));
      if (!Number.isFinite(price) || price < 0) errors.push(`Line ${line}: price must be empty or a non-negative number.`);
    }
    if (index.status !== undefined && cell(row, "status") && !["available", "reserved", "sold", "not_offered"].includes(cell(row, "status")))
      errors.push(`Line ${line}: status must be available, reserved, sold, or not_offered.`);
    if (index.is_published !== undefined && cell(row, "is_published") && !["true", "false", "1", "0"].includes(cell(row, "is_published").toLowerCase()))
      errors.push(`Line ${line}: is_published must be true, false, 1, or 0.`);
    if (index.geometry !== undefined && cell(row, "geometry")) {
      try {
        const geometry = JSON.parse(cell(row, "geometry"));
        if (!geometry || typeof geometry !== "object" || Array.isArray(geometry))
          errors.push(`Line ${line}: geometry must be a JSON object.`);
      } catch { errors.push(`Line ${line}: geometry must contain valid JSON.`); }
    }
  }

  if (errors.length) {
    console.error(`Validation failed with ${errors.length} issue(s):`);
    for (const error of errors) console.error(`- ${error}`);
    process.exitCode = 1;
  } else {
    console.log(`Validation passed: ${rows.length - 1} plot row(s), no duplicate block/plot pairs.`);
    console.log("This is a validation-only tool; it does not import or modify database records.");
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : "Could not validate CSV.");
  process.exitCode = 1;
}
