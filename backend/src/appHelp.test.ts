import assert from "node:assert/strict";
import test from "node:test";
import { getAppHelpReply } from "./appHelp.js";

test("gives the selected page's steps for an app-usage question", () => {
  const reply = getAppHelpReply("Bagaimana cara menambah menu?", "/dashboard");

  assert.match(reply ?? "", /Menu & Aplikasi/);
  assert.match(reply ?? "", /tab Menu & Resep/);
});

test("uses the current page when the user asks how to use this page", () => {
  const reply = getAppHelpReply("Bagaimana cara menggunakan halaman ini?", "/catat");

  assert.match(reply ?? "", /Catat Cepat/);
  assert.match(reply ?? "", /periksa setiap draf/);
});

test("gives a whole-app overview when no page is specified", () => {
  const reply = getAppHelpReply("Apa saja fitur yang bisa saya gunakan?", "");

  assert.match(reply ?? "", /Dasbor/);
  assert.match(reply ?? "", /Prediksi Kas/);
});

test("does not replace numeric finance questions with generic app help", () => {
  assert.equal(getAppHelpReply("Berapa saldo kas saya?", "/dashboard"), null);
});

test("recognizes action questions phrased around a button or saving", () => {
  const reply = getAppHelpReply("Tombol mana untuk menyimpan laporan PDF?", "/dashboard");

  assert.match(reply ?? "", /Rekap & PDF/);
  assert.match(reply ?? "", /Unduh PDF/);
});

test("routes feature-specific how-to questions to their app pages", () => {
  const reminderReply = getAppHelpReply(
    "Bagaimana cara mengirim pengingat WhatsApp?",
    "/dashboard",
  );
  const fixedCostReply = getAppHelpReply(
    "Bagaimana cara mengatur biaya tetap?",
    "/dashboard",
  );

  assert.match(reminderReply ?? "", /Tagihan/);
  assert.match(fixedCostReply ?? "", /Profil Usaha/);
});

test("resolves the current /menu route to the Menu & Aplikasi help guide", () => {
  const reply = getAppHelpReply("Bagaimana cara menggunakan halaman ini?", "/menu");

  assert.match(reply ?? "", /Menu & Aplikasi/);
  assert.match(reply ?? "", /tab Menu & Resep/);
});
