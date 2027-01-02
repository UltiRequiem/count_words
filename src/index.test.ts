import { expect, it } from "vitest";
import { countWords } from "./index.js";

it("Main", () => {
  expect(countWords("Hey, my name is Eliaz.")).toEqual(5);

  expect(countWords("Hello World")).toEqual(2);

  expect(countWords("Hey")).toEqual(1);
});

it("Manages Spaces", () => {
  expect(countWords("  Hey  ")).toEqual(1);

  expect(countWords("Hello        World")).toEqual(2);
});

it("No Words", () => {
  expect(countWords("")).toEqual(0);

  expect(countWords("   ")).toEqual(0);
});

it("counts runs of whitespace as one word boundary by default", () => {
  expect(countWords("Hello\nWorld")).toBe(2);
  expect(countWords("Hello\tWorld")).toBe(2);
  expect(countWords("Hello \n World")).toBe(2);
  expect(countWords("Hello\u00A0World")).toBe(2);
  expect(countWords("\t\r\n\u3000")).toBe(0);
});

it("ignores empty fields around literal separators", () => {
  expect(countWords(",apple,,banana,", ",")).toBe(2);
  expect(countWords(",,,", ",")).toBe(0);
  expect(countWords("one two,three", ",")).toBe(2);
  expect(countWords("one\ntwo", " ")).toBe(1);
});

it("matches the entire separator, including whitespace", () => {
  expect(countWords("apple, banana, orange", ", ")).toBe(3);
  expect(countWords(", apple, banana, ", ", ")).toBe(2);
  expect(countWords("::a::::b::", "::")).toBe(2);
  expect(countWords("a.*b.*c", ".*")).toBe(3);
  expect(countWords("猫🌱犬🌱鳥", "🌱")).toBe(3);
});

it("keeps the text together when the separator is empty", () => {
  expect(countWords("hello world", "")).toBe(1);
  expect(countWords("  ", "")).toBe(0);
});
