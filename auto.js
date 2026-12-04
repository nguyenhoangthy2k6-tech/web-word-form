/* Đọc đề do giáo viên nhập và tự sinh lời giải thích.
   Mỗi dòng một câu:  I am {{beautiful}} (beauty)
   - Nhiều đáp án đúng: {{dissatisfied/unsatisfied}}
   - Lời giải thích riêng (không bắt buộc), viết sau dấu //:
     I am {{beautiful}} (beauty) // Sau "am" cần tính từ.
   Dòng trống và dòng bắt đầu bằng # được bỏ qua. */
(function (root) {
  const W = s => s.toLowerCase().replace(/[’‘`]/g, "'");

  const SETS = {
    det: "all both a an the my your his her its our their this that these those some any many much few several no every each another such".split(" "),
    be: "am is are was were be been being 's 're 'm".split(" "),
    link: "feel feels felt look looks looked seem seems seemed become becomes became get gets got remain remains remained sound sounds sounded taste tastes tasted smell smells smelt smelled stay stays stayed keep keeps kept appear appears appeared grow grows grew turn turns turned".split(" "),
    deg: "very so too quite extremely really rather fairly pretty more most less least how highly incredibly".split(" "),
    modal: "can could will would shall should may might must to don't doesn't didn't won't can't cannot couldn't shouldn't let's please".split(" "),
    prep: "of in on at for with about by from without into through during before after against among between than like as".split(" "),
    have: "have has had haven't hasn't hadn't 've".split(" ")
  };
  const ADJ_LY = new Set("friendly unfriendly lovely lonely likely unlikely ugly silly early daily weekly monthly yearly costly elderly lively deadly orderly curly holy oily hilly jolly cowardly manly motherly fatherly brotherly sisterly neighbourly neighborly timely untimely chilly wobbly smelly bubbly prickly".split(" "));
  const IRREG = new Set("built made done taken given written broken chosen known shown seen spoken stolen sold told taught bought brought thought found held kept left lost paid sent spent won understood forgotten hidden driven eaten fallen grown thrown worn born begun drawn frozen ridden shaken woken beaten bitten caught fought sought".split(" "));
  const FUNC = new Set([].concat(SETS.prep, SETS.be, SETS.modal, SETS.have, "and but or because so when while that which who where if".split(" ")));
  const PRON = new Set("me you him her it us them myself yourself himself herself itself ourselves themselves i he she we they".split(" "));
  const looksAdj = w => /(ful|less|ous|ive|able|ible|al|ic|ish)$/.test(w) && w.length > 4;
  const NOT_NOUN_ER = new Set("over under never ever whether either neither rather other another together".split(" "));

  const NOUN_SUF = [
    ["tion", "-tion"], ["sion", "-sion"], ["ment", "-ment"], ["ness", "-ness"], ["ity", "-ity"], ["ance", "-ance"], ["ence", "-ence"],
    ["ancy", "-ancy"], ["ency", "-ency"], ["ship", "-ship"], ["hood", "-hood"], ["dom", "-dom"], ["ism", "-ism"], ["age", "-age"],
    ["ist", "-ist (chỉ người)"], ["ian", "-ian (chỉ người)"], ["ee", "-ee (chỉ người)"], ["ery", "-ery"], ["ure", "-ure"]
  ];
  const ADJ_SUF = [
    ["ful", "-ful (có, đầy)"], ["less", "-less (không có)"], ["ous", "-ous"], ["ive", "-ive"], ["able", "-able (có thể)"], ["ible", "-ible (có thể)"],
    ["ical", "-ical"], ["ic", "-ic"], ["al", "-al"], ["ish", "-ish"], ["ary", "-ary"], ["ent", "-ent"], ["ant", "-ant"], ["y", "-y"]
  ];
  const VERB_SUF = [["ize", "-ize"], ["ise", "-ise"], ["ify", "-ify"], ["ate", "-ate"]];
  const NEG = [["un", "un-"], ["in", "in-"], ["im", "im-"], ["il", "il-"], ["ir", "ir-"], ["dis", "dis-"], ["mis", "mis- (sai)"], ["non", "non-"]];
  const OTHER_PRE = [["re", "re- (lại)"], ["over", "over- (quá mức)"], ["under", "under- (dưới mức)"], ["en", "en- (làm cho)"], ["em", "em- (làm cho)"], ["out", "out- (vượt hơn)"]];

  function stripInfl(w) {
    // bỏ đuôi chia động từ / số nhiều để tìm hậu tố gốc
    if (/ies$/.test(w)) return [w.slice(0, -3) + "y", "s"];
    if (/(ss|sh|ch|x|z)es$/.test(w)) return [w.slice(0, -2), "s"];
    if (/s$/.test(w) && !/(ss|us|is|ous|less|ness)$/.test(w)) return [w.slice(0, -1), "s"];
    if (/ied$/.test(w)) return [w.slice(0, -3) + "y", "ed"];
    if (/ed$/.test(w)) return [w.replace(/(.)\1ed$/, "$1").replace(/ed$/, ""), "ed"];
    if (/ing$/.test(w)) return [w.replace(/ing$/, ""), "ing"];
    return [w, ""];
  }

  /* Đoán loại từ của đáp án: dựa trên hậu tố và từ đứng trước/sau chỗ trống */
  function analyse(ans, base, before, after) {
    const a = W(ans).trim(), b = W(base).trim();
    const words = a.split(/\s+/), last = words[words.length - 1];
    const bw = (W(before).match(/[a-z']+/g) || []).map(x => /^[a-z]+'(m|re|s)$/.test(x) ? "'" + x.split("'")[1] : x);
    while (bw.length > 1 && /[a-z]{3,}ly$/.test(bw[bw.length - 1]) && !ADJ_LY.has(bw[bw.length - 1]) && !SETS.deg.includes(bw[bw.length - 1])) bw.pop();
    const prev = bw[bw.length - 1] || "", prev2 = bw[bw.length - 2] || "";
    const next = (W(after).match(/^\W*([a-z']+)/) || [])[1] || "";
    const thanAfter = /\bthan\b/.test(W(after));
    const notes = [];
    let t = "", form = "";

    if (words.length > 1 && /^(more|most|less|least)$/.test(words[0])) {
      t = last.endsWith("ly") && !ADJ_LY.has(last) ? "adv" : "adj";
      form = words[0] === "more" || words[0] === "less" ? "so sánh hơn" : "so sánh nhất";
    } else if (last.endsWith("ly") && !ADJ_LY.has(last) && last.length > 4) {
      t = "adv"; notes.push("đuôi -ly thường tạo trạng từ từ tính từ");
    } else if (/(er|ier)$/.test(last) && thanAfter && !/(er)$/.test(b)) {
      t = "adj"; form = "so sánh hơn";
    } else if (/(est|iest)$/.test(last) && /\b(the)\s*$/.test(W(before)) && !/est$/.test(b)) {
      t = "adj"; form = "so sánh nhất";
    }

    const [stem, infl] = stripInfl(last);
    const bare = last.replace(/^(re|un|over|under|mis|out)/, "");
    if (!t && (IRREG.has(last) || IRREG.has(bare))) {
      t = "v"; form = SETS.be.includes(prev) ? "bị động: be + V3 (bất quy tắc)" : SETS.have.includes(prev) || SETS.have.includes(prev2) ? "V3 sau “have/has/had” (bất quy tắc)" : "quá khứ / phân từ II (bất quy tắc)";
    }
    if (!t && !infl) {
      // động từ
      if (VERB_SUF.some(([s]) => stem.endsWith(s) && !b.endsWith(s) && s !== "ate") || (/^(en|em)/.test(stem) && !/^(en|em)/.test(b) && stem.length > 4)
          || (stem.endsWith("en") && (stem === b + "en" || stem === b.replace(/e$/, "") + "en" || stem === b.replace(/(.)$/, "$1$1") + "en"))) {
        t = "v";
        const s = VERB_SUF.find(([s]) => stem.endsWith(s));
        notes.push(s ? `hậu tố ${s[1]} thường tạo động từ` : /^(en|em)/.test(stem) && !/^(en|em)/.test(b) ? "tiền tố en-/em- (làm cho) tạo động từ" : "hậu tố -en (làm cho) tạo động từ từ tính từ");
      }
    }
    if (!t) {
      // danh từ
      const n = NOUN_SUF.find(([s]) => stem.endsWith(s) && stem.length > s.length + 2 && !(s === "ure" && /(sure|pure|cure)$/.test(stem) && stem.length < 7));
      const person = !/^(ed|ing)$/.test(infl) && /(er|or)$/.test(stem) && stem.length > 4 && !NOT_NOUN_ER.has(stem) && !thanAfter && !SETS.be.includes(prev) && !SETS.link.includes(prev);
      if (n) { t = "n"; notes.push(`hậu tố ${n[1]} là dấu hiệu của danh từ`); }
      else if (person) { t = "n"; notes.push(`hậu tố -${stem.slice(-2)} tạo danh từ chỉ người/vật thực hiện hành động`); }
      if (t === "n" && infl === "s") form = "số nhiều";
    }
    if (!t && (infl === "ed" || infl === "ing")) {
      // -ed / -ing: tính từ hay động từ? xem ngữ cảnh
      if (SETS.have.includes(prev) || SETS.have.includes(prev2)) { t = "v"; form = "quá khứ phân từ (V3) sau “have/has/had”"; }
      else if (infl === "ing" && SETS.prep.includes(prev)) { t = "v"; form = "danh động từ (V-ing) sau giới từ"; }
      else if (SETS.be.includes(prev) && /^(by)$/.test(next)) { t = "v"; form = "bị động: be + V3"; }
      else if (SETS.be.includes(prev) || SETS.link.includes(prev) || SETS.deg.includes(prev) || SETS.det.includes(prev)) {
        t = "adj";
        notes.push(infl === "ed" ? "tính từ đuôi -ed: diễn tả cảm xúc/trạng thái của người, vật chịu tác động"
                                 : "tính từ đuôi -ing: diễn tả tính chất của người/vật gây ra cảm xúc");
      } else if (SETS.modal.includes(prev)) { t = "v"; }
      else if (next && !FUNC.has(next) && !SETS.det.includes(next) && !PRON.has(next)) {
        t = "adj"; notes.push(infl === "ed" ? "phân từ -ed dùng như tính từ, đứng trước danh từ" : "phân từ -ing dùng như tính từ, đứng trước danh từ");
      }
      else { t = "v"; form = infl === "ed" ? "quá khứ / phân từ II" : "dạng V-ing"; }
    }
    if (!t) {
      const j = ADJ_SUF.find(([s]) => stem.endsWith(s) && stem.length > s.length + 2 && !(s === "y" && stem.endsWith("ly") && !ADJ_LY.has(stem)));
      if (j && !(j[0] === "ent" || j[0] === "ant") || (j && (SETS.be.includes(prev) || SETS.link.includes(prev) || SETS.deg.includes(prev)))) {
        t = "adj"; notes.push(`hậu tố ${j[1]} là dấu hiệu của tính từ`);
      } else if (ADJ_LY.has(stem)) { t = "adj"; notes.push("“" + stem + "” tận cùng -ly nhưng là tính từ, không phải trạng từ"); }
    }
    if (!t) {
      // dựa vào ngữ cảnh khi hậu tố không rõ
      if (SETS.modal.includes(prev)) t = "v";
      else if (SETS.be.includes(prev) || SETS.link.includes(prev) || SETS.deg.includes(prev)) t = "adj";
      else if (next === "of" || SETS.prep.includes(prev) || looksAdj(prev)) t = "n";
      else if (SETS.det.includes(prev)) t = next && !FUNC.has(next) ? "adj" : "n";
      else if (SETS.have.includes(prev)) t = "v";
    }
    if (t === "n" && infl === "s" && !form) form = "số nhiều";

    // tiền tố
    for (const [p, label] of NEG) if (last.startsWith(p) && !b.startsWith(p) && last.length > p.length + 3) { notes.push(`tiền tố ${label} mang nghĩa phủ định`); break; }
    for (const [p, label] of OTHER_PRE) if (last.startsWith(p) && !b.startsWith(p) && last.length > p.length + 3 && !notes.some(n => n.includes("en-/em-"))) { notes.push(`tiền tố ${label}`); break; }

    return { t, form, notes, prev, prev2, next };
  }

  const NAME = { n: "danh từ", adj: "tính từ", adv: "trạng từ", v: "động từ" };

  function contextReason(t, prev, next, form, prev2) {
    const P = prev.startsWith("'") ? "dạng rút gọn của “to be”" : `“${prev}”`, N = `“${next}”`;
    if (t === "n") {
      if (next === "of") return `Cấu trúc (the) + N + of: trước “of” cần một danh từ.`;
      if (SETS.det.includes(prev)) return `Sau từ hạn định ${P} cần một danh từ.`;
      if (SETS.prep.includes(prev)) return `Sau giới từ ${P} cần một danh từ.`;
      if (looksAdj(prev)) return `Sau tính từ ${P} cần một danh từ để nó bổ nghĩa.`;
      if (prev) return `Vị trí này đóng vai trò chủ ngữ/tân ngữ nên cần danh từ.`;
      return `Ở đầu câu, làm chủ ngữ, cần một danh từ.`;
    }
    if (t === "adj" && /so sánh/.test(form)) return form.includes("hơn") ? `Có “than” phía sau nên dùng dạng so sánh hơn của tính từ.` : `Có “the” đứng trước nên dùng dạng so sánh nhất.`;
    if (t === "adj") {
      if (SETS.be.includes(prev)) return prev.startsWith("'") ? `Sau động từ “to be” cần một tính từ.` : `Sau động từ “to be” (${P}) cần một tính từ.`;
      if (SETS.link.includes(prev)) return `Sau động từ nối ${P} cần một tính từ (không dùng trạng từ).`;
      if (SETS.deg.includes(prev)) return `Sau trạng từ chỉ mức độ ${P} cần một tính từ${next ? ` (bổ nghĩa cho ${N} hoặc làm vị ngữ)` : ""}.`;
      if (SETS.det.includes(prev) && next && !FUNC.has(next)) return `Đứng giữa ${P} và danh từ ${N}: trước danh từ cần một tính từ.`;
      if (next && !FUNC.has(next)) return `Đứng trước danh từ ${N} để bổ nghĩa cho nó cần một tính từ.`;
      return `Vị trí này cần một tính từ.`;
    }
    if (t === "adv") {
      if (next && !/^(and|but|or|because|so|when|while|than|to|in|on|at|for|with|by)$/.test(next) && /[a-z]/.test(next)) return `Cần trạng từ bổ nghĩa cho từ ${N} phía sau (hoặc cho động từ trong câu).`;
      return `Cần trạng từ bổ nghĩa cho động từ${prev ? ` (đứng sau ${P})` : ""}.`;
    }
    if (t === "v") {
      if (SETS.have.includes(prev) || SETS.have.includes(prev2)) return `Sau “have/has/had” (thì hoàn thành) cần quá khứ phân từ (V3).`;
      if (SETS.modal.includes(prev)) return prev === "to" ? `Sau “to” cần động từ nguyên mẫu.` : `Sau ${P} cần động từ nguyên mẫu.`;
      if (SETS.be.includes(prev)) return /bị động/.test(form) ? `Sau ${P} cần phân từ II (V3) để tạo câu bị động.` : `Sau ${P} động từ ở dạng ${form || "phân từ"}.`;
      return `Vị trí này cần một động từ làm vị ngữ của câu.`;
    }
    return "";
  }

  function explain(q) {
    const r = analyse(q.a[0], q.w, q.before, q.after);
    const parts = [];
    if (r.t) parts.push(`Chỗ trống cần một ${NAME[r.t]}${r.form ? ` (${r.form})` : ""}. ${contextReason(r.t, r.prev, r.next, r.form, r.prev2)}`);
    let d = `Từ gốc: ${q.w.toLowerCase()} → ${q.a[0]}`;
    if (r.notes.length) d += `; ${r.notes.join("; ")}`;
    parts.push(d + ".");
    if (q.a.length > 1) parts.push(`Cũng chấp nhận: ${q.a.slice(1).join(", ")}.`);
    return { t: r.t, e: parts.join(" ") };
  }

  function parseDeck(text) {
    const qs = [], errors = [];
    text.split(/\r?\n/).forEach((raw, i) => {
      const line = raw.trim();
      if (!line || line.startsWith("#")) return;
      let body = line, note = "";
      const k = line.indexOf("//");
      if (k > -1) { body = line.slice(0, k).trim(); note = line.slice(k + 2).trim(); }
      const blanks = body.match(/\{\{([^{}]*)\}\}/g) || [];
      if (blanks.length !== 1) { errors.push({ line: i + 1, text: line, msg: blanks.length ? "Mỗi câu chỉ được có một chỗ {{...}}" : "Thiếu đáp án trong {{...}}" }); return; }
      const ans = blanks[0].slice(2, -2).split(/[\/|]/).map(s => s.trim()).filter(Boolean);
      if (!ans.length) { errors.push({ line: i + 1, text: line, msg: "Đáp án trong {{ }} đang để trống" }); return; }
      const bm = body.match(/\(([^()]+)\)\s*[.?!]?\s*$/);
      if (!bm) { errors.push({ line: i + 1, text: line, msg: "Thiếu từ gốc trong ngoặc ( ) ở cuối câu" }); return; }
      const sent = body.slice(0, bm.index).trim();
      const [before, after] = sent.split(blanks[0]);
      if (after === undefined) { errors.push({ line: i + 1, text: line, msg: "Từ gốc trong ( ) phải đặt sau câu" }); return; }
      const q = { s: (before + "___" + after).replace(/\s+/g, " ").trim(), w: bm[1].trim().toUpperCase(), a: ans, before, after, custom: true };
      const ex = explain(q);
      q.t = ex.t; q.e = note || ex.e; q.auto = !note;
      qs.push(q);
    });
    return { qs, errors };
  }

  root.WordFormAuto = { parseDeck, explain, analyse };
})(typeof window !== "undefined" ? window : globalThis);
