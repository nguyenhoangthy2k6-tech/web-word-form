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
    prep: "of in on at for with about by from without into through during before after against among between than as".split(" "),
    have: "have has had haven't hasn't hadn't 've".split(" ")
  };
  const ADJ_LY = new Set("friendly unfriendly lovely lonely likely unlikely ugly silly early daily weekly monthly yearly costly elderly lively deadly orderly curly holy oily hilly jolly cowardly manly motherly fatherly brotherly sisterly neighbourly neighborly timely untimely chilly wobbly smelly bubbly prickly".split(" "));
  const IRREG = new Set("built made done taken given written broken chosen known shown seen spoken stolen sold told taught bought brought thought found held kept left lost paid sent spent won understood forgotten hidden driven eaten fallen grown thrown worn born begun drawn frozen ridden shaken woken beaten bitten caught fought sought".split(" "));
  const FUNC = new Set([].concat(SETS.prep, SETS.be, SETS.modal, SETS.have, "and but or because so when while that which who where if".split(" ")));
  const PRON = new Set("me you him her it us them myself yourself himself herself itself ourselves themselves i he she we they".split(" "));
  const GER = new Set("enjoy enjoys enjoyed avoid avoids avoided finish finishes finished mind minds minded keep keeps kept suggest suggests suggested practise practice practised practiced consider considered imagine miss missed deny denied risk stop stopped love loves loved like likes liked hate hates hated prefer preferred start started begin began continue continued quit spend spent".split(" "));
  const IRR_PL = { children: "child", people: "person", men: "man", women: "woman", feet: "foot", teeth: "tooth", mice: "mouse", geese: "goose" };
  const SUBJ = new Set("i you he she it we they".split(" "));
  const NOUN_LOOKALIKE = new Set("festival animal hospital capital signal metal journal rival arrival proposal approval survival individual criminal total interval original material principal canal crystal pedal sandal scandal ritual manual mammal terminal vessel olive relative native detective representative objective motive executive alternative public music logic traffic topic clinic magic republic picnic".split(" "));
  const looksAdj = w => /(ful|less|ous|ive|able|ible|al|ic|ish)$/.test(w) && w.length > 4 && !NOUN_LOOKALIKE.has(w);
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
    let t = "", form = "", du = "";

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
    if (!t && IRR_PL[last]) { t = "n"; form = "số nhiều bất quy tắc"; }
    if (!t && infl === "s") {
      // động từ thêm -s đứng ngay sau chủ ngữ: He/She/It, tên riêng, hoặc cụm danh từ ngắn bắt đầu bằng từ hạn định
      const bws = (before.split(/[,;:]|\b(?:and|but|because|so|when|while|if|who|which|that)\b/i).pop().trim().match(/[A-Za-z']+/g)) || [];
      const lwb = bws.map(x => x.toLowerCase());
      const npSubj = lwb.length >= 2 && lwb.length <= 4 && (SETS.det.includes(lwb[0])) && !SETS.det.includes(prev) && !looksAdj(prev)
        && lwb.every(x => !SETS.be.includes(x) && !SETS.have.includes(x) && !SETS.modal.includes(x) && !SETS.prep.includes(x) && !/ed$/.test(x));
      const nameSubj = bws.length === 1 && /^[A-Z]/.test(bws[0]) && !SETS.det.includes(lwb[0]) && !/^(I|The|A|An|This|That|There|It)$/.test(bws[0]);
      if (/^(he|she|it)$/.test(prev) || npSubj || nameSubj) { t = "v"; form = "hiện tại đơn, ngôi thứ ba số ít"; }
    }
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
      else if (infl === "ing" && GER.has(prev)) { t = "v"; form = `danh động từ (V-ing) sau “${prev}”`; }
      else if (SUBJ.has(prev)) { t = "v"; form = infl === "ed" ? "quá khứ đơn" : "dạng V-ing"; }
      else if (infl === "ing" && SETS.prep.includes(prev)) { t = "v"; form = "danh động từ (V-ing) sau giới từ"; }
      else if (SETS.be.includes(prev) && /^(by)$/.test(next)) { t = "v"; form = "bị động: be + V3"; }
      else if (SETS.be.includes(prev) || SETS.link.includes(prev) || SETS.deg.includes(prev) || SETS.det.includes(prev)) {
        t = "adj";
        du = infl === "ed" ? "Thêm -ed vì tính từ đuôi -ed diễn tả cảm xúc/trạng thái của người (hoặc vật) chịu tác động. Nếu nói về người/vật gây ra cảm xúc thì dùng đuôi -ing."
                           : "Thêm -ing vì tính từ đuôi -ing diễn tả tính chất của người/vật gây ra cảm xúc. Nếu nói về người cảm nhận cảm xúc thì dùng đuôi -ed.";
      } else if (SETS.modal.includes(prev)) { t = "v"; }
      else if (next && !FUNC.has(next) && !SETS.det.includes(next) && !PRON.has(next)) {
        t = "adj"; du = infl === "ed" ? "Thêm -ed vì phân từ -ed dùng như tính từ mang nghĩa bị động (bị/được …), đứng trước danh từ." : "Thêm -ing vì phân từ -ing dùng như tính từ mang nghĩa chủ động (đang …/gây ra …), đứng trước danh từ.";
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
      if (SETS.modal.includes(prev) || SUBJ.has(prev)) t = "v";
      else if (SETS.be.includes(prev) || SETS.link.includes(prev) || SETS.deg.includes(prev)) t = "adj";
      else if (next === "of" || SETS.prep.includes(prev) || looksAdj(prev)) t = "n";
      else if (SETS.det.includes(prev)) t = next && !FUNC.has(next) ? "adj" : "n";
      else if (SETS.have.includes(prev)) t = "v";
      else if (infl === "s") { t = "n"; form = "số nhiều"; }
    }
    if (t === "n" && infl === "s" && !form) form = "số nhiều";

    // tiền tố
    for (const [p, label] of NEG) if (last.startsWith(p) && !b.startsWith(p) && last.length > p.length + 3) { notes.push(`tiền tố ${label} mang nghĩa phủ định`); break; }
    for (const [p, label] of OTHER_PRE) if (last.startsWith(p) && !b.startsWith(p) && last.length > p.length + 3 && !notes.some(n => n.includes("en-/em-"))) { notes.push(`tiền tố ${label}`); break; }

    return { t, form, notes, prev, prev2, next, du, infl, last, irregular: IRREG.has(last) || IRREG.has(bare) };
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
      if (SETS.deg.includes(prev)) return `Sau trạng từ chỉ mức độ ${P} cần một tính từ.`;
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
      if (/danh động từ/.test(form)) return SETS.prep.includes(prev) ? `Sau giới từ ${P}, động từ phải ở dạng V-ing.` : `Sau động từ ${P}, động từ theo sau ở dạng V-ing.`;
      if (SUBJ.has(prev)) return `Đứng sau chủ ngữ ${P}, làm động từ chính của câu.`;
      if (/hiện tại đơn/.test(form)) return `Đứng ngay sau chủ ngữ, làm động từ chính của câu.`;
      if (SETS.be.includes(prev)) return /bị động/.test(form) ? `Sau ${P} cần phân từ II (V3) để tạo câu bị động.` : `Sau ${P} động từ ở dạng ${form || "phân từ"}.`;
      return `Vị trí này cần một động từ làm vị ngữ của câu.`;
    }
    return "";
  }

  const ABBR = { n: "n", adj: "adj", adv: "adv", v: "v" };
  const cap = x => x.charAt(0).toUpperCase() + x.slice(1);
  const PLURAL_CUE = "many several few these those all both various numerous two three four five six seven eight nine ten".split(" ");
  const BOUND = /[,;:!?]|\b(?:and|but|because|so|when|while|although|though|if|who|which|where)\b/i;

  // Các đoạn câu quanh chỗ trống (chỉ trong cùng mệnh đề)
  function around(before, after) {
    const bSeg = before.split(new RegExp(BOUND.source, "gi")).pop().trim();
    const aSeg = after.split(BOUND)[0].replace(/[.?!]+\s*$/, "").trim();
    return { bw: bSeg ? bSeg.split(/\s+/) : [], aw: aSeg ? aSeg.split(/\s+/) : [] };
  }

  function modifies(r, ans, before, after) {
    const { bw, aw } = around(before, after);
    const lw = w => W(w || "").replace(/[^a-z']/g, "");
    const tailWhile = (test, max) => { const out = []; for (let i = bw.length - 1; i >= 0 && out.length < max && test(lw(bw[i])); i--) out.unshift(bw[i]); return out; };
    const nextIsNoun = r.next && !FUNC.has(r.next) && !SETS.det.includes(r.next) && !PRON.has(r.next);
    const modsBefore = w => SETS.det.includes(w) || SETS.deg.includes(w) || looksAdj(w) || /ly$/.test(w);
    let target = "", phrase = [];

    if (r.t === "adj") {
      if (nextIsNoun && !SETS.be.includes(r.prev) && !SETS.link.includes(r.prev)) {
        target = `Bổ nghĩa cho danh từ “${aw[0]}” đứng sau.`;
        phrase = [...tailWhile(modsBefore, 3), ans, aw[0]];
      } else {
        // tính từ làm vị ngữ: tìm chủ ngữ trước động từ to be / động từ nối
        let k = bw.length - 1;
        while (k >= 0 && !SETS.be.includes(lw(bw[k])) && !SETS.link.includes(lw(bw[k])) && !/'(m|re|s)$/.test(lw(bw[k]))) k--;
        const subj = k >= 0 ? (/'(m|re|s)$/.test(lw(bw[k])) ? bw[k].split(/['’]/)[0] : bw.slice(0, k).join(" ")) : "";
        target = subj ? `Bổ nghĩa cho chủ ngữ “${subj}”.` : `Làm vị ngữ, bổ nghĩa cho chủ ngữ của câu.`;
        phrase = [...bw, ans, ...(aw[0] && SETS.prep.includes(lw(aw[0])) ? aw.slice(0, 4) : [])];
      }
    } else if (r.t === "adv") {
      if (r.next && aw[0] && !FUNC.has(r.next) && !SETS.det.includes(r.next) && !PRON.has(r.next)) {
        target = `Bổ nghĩa cho từ “${aw[0]}” đứng sau.`;
        phrase = [ans, aw[0]];
      } else {
        target = `Bổ nghĩa cho động từ/cả mệnh đề phía trước.`;
        phrase = [...bw.slice(-4), ans];
      }
    } else if (r.t === "n") {
      const pre = tailWhile(w => SETS.det.includes(w) || looksAdj(w) || SETS.deg.includes(w), 3);
      let tail = [];
      if (aw[0] && SETS.prep.includes(lw(aw[0]))) { let k = 1; while (k < aw.length && SETS.det.includes(lw(aw[k]))) k++; tail = aw.slice(0, k + 1); }
      if (SETS.prep.includes(r.prev) && !pre.length) {
        target = `Là tân ngữ của giới từ “${bw[bw.length - 1]}”.`;
        phrase = [...bw.slice(-3), ans, ...tail];
      } else {
        const isSubj = !pre.length ? bw.length === 0 : bw.length === pre.length;
        target = (isSubj ? "Làm chủ ngữ của câu" : "Làm danh từ chính của cụm danh từ") +
          (pre.length ? `, được “${pre.join(" ")}” đứng trước bổ nghĩa` : "") + (tail.length ? `, theo sau là “${tail.join(" ")}”` : "") + ".";
        phrase = [...pre, ans, ...tail];
      }
    } else if (r.t === "v") {
      const pre = bw.slice(-2);
      const startsPrep = aw[0] && SETS.prep.includes(lw(aw[0]));
      let k = startsPrep ? 1 : 0; while (k < aw.length && SETS.det.includes(lw(aw[k]))) k++;
      const obj = aw.slice(0, Math.min(aw.length, k + 1));
      const passive = /bị động/.test(r.form);
      const ger = /danh động từ/.test(r.form);
      target = ger ? `Danh động từ (V-ing) đóng vai trò như danh từ${obj.length && !startsPrep ? `, tân ngữ của nó là “${obj.join(" ")}”` : ""}.` : passive ? `Động từ ở dạng bị động; chủ ngữ “${bw.slice(0, -1).join(" ") || "của câu"}” là đối tượng chịu tác động.`
        : obj.length && !startsPrep ? `Động từ chính, tân ngữ là “${obj.join(" ")}”.` : `Động từ chính của mệnh đề.`;
      phrase = [...pre, ans, ...obj];
    }
    return { target, phrase: phrase.join(" ").replace(/\s+/g, " ").trim() };
  }

  // ---- lập luận số ít / số nhiều ----
  const AUX_PAIR = { are: "is", were: "was", have: "has", do: "does", "don't": "doesn't", "aren't": "isn't", "weren't": "wasn't", "haven't": "hasn't" };
  const AUX_SG = Object.fromEntries(Object.entries(AUX_PAIR).map(([a, b]) => [b, a]));
  const MODALS = new Set("can could will would shall should may might must won't can't cannot couldn't shouldn't mustn't".split(" "));
  const FREQ = new Set("always usually often sometimes never rarely seldom also still just already even only generally normally".split(" "));
  const TIME_NOW = /\b(every (day|week|month|year|morning|evening|night|weekend)|usually|always|often|sometimes|never|on (mondays|tuesdays|wednesdays|thursdays|fridays|saturdays|sundays|weekends)|nowadays|these days)\b/i;
  const TIME_PAST = /\b(yesterday|last (night|week|month|year|summer|winter|weekend|time)|\d+ (days?|weeks?|months?|years?) ago|ago|in (1[0-9]{3}|20[0-9]{2})|when (i|he|she|we|they) (was|were))\b/i;
  const PLURAL_PRON = new Set("we they you i".split(" "));
  const ord = w => W(w || "").replace(/[^a-z']/g, "");

  // từ đầu tiên sau cụm danh từ (bỏ qua cụm giới từ ngắn như “of the Internet”)
  function verbAfterNoun(aw) {
    let k = 0;
    if (aw[0] && SETS.prep.includes(ord(aw[0]))) {
      k = 1;
      while (k < aw.length && (SETS.det.includes(ord(aw[k])) || /^(\d+|one|two|three|four|five|six|seven|eight|nine|ten)$/.test(ord(aw[k])) || looksAdj(ord(aw[k])))) k++;
      k++;
    }
    return aw[k] ? aw[k].replace(/[.,!?;:]+$/, "") : "";
  }
  // động từ cho biết chủ ngữ số ít hay số nhiều?
  function verbNumber(v) {
    const w = ord(v);
    if (!w || MODALS.has(w) || /ed$/.test(w) || IRREG.has(w) || /^(had|did|could|would)$/.test(w)) return null;
    if (AUX_PAIR[w]) return { n: "pl", v, other: AUX_PAIR[w], aux: true };
    if (AUX_SG[w]) return { n: "sg", v, other: AUX_SG[w], aux: true };
    if (w === "am" || FUNC.has(w) || SETS.det.includes(w) || PRON.has(w) || /ly$/.test(w)) return null;
    if (/[^s]s$/.test(w) && w.length > 3) return { n: "sg", v, other: w.replace(/ies$/, "y").replace(/(sh|ch|x|z|ss|o)es$/, "$1").replace(/s$/, ""), aux: false };
    return { n: "pl", v, other: /(sh|ch|x|z|s|o)$/.test(w) ? w + "es" : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies" : w + "s", aux: false };
  }
  function subjectOf(bw) {
    const words = bw.slice();
    while (words.length && FREQ.has(ord(words[words.length - 1]))) words.pop();
    return words.join(" ");
  }

  function suffixReason(r, ans, before, after) {
    if (r.du) return r.du;
    const last = r.last, P = `“${r.prev}”`;
    const { bw, aw } = around(before, after);
    const spellNote = /ies$/.test(last) ? " Chính tả: tận cùng phụ âm + y → đổi y thành i rồi thêm -es." : /(ss|sh|ch|x|z|o)es$/.test(last) ? " Chính tả: tận cùng s/sh/ch/x/z/o → thêm -es." : "";
    const sx = spellNote.includes("-es") ? "-es" : "-s";
    const whole = before + " " + after;

    if (/(er|ier)$/.test(last) && /so sánh hơn/.test(r.form)) return `Thêm -er vì có “than” → dạng so sánh hơn của tính từ ngắn${/ier$/.test(last) ? " (đổi y → i)" : ""}.`;
    if (/(est|iest)$/.test(last) && /so sánh nhất/.test(r.form)) return `Thêm -est vì có “the” → dạng so sánh nhất của tính từ ngắn.`;
    if (r.t === "adv" && /(ed|ing)ly$/.test(last)) return `Có ${/edly$/.test(last) ? "-ed" : "-ing"} vì trạng từ được tạo từ tính từ “${last.slice(0, -2)}”, rồi thêm -ly.`;

    if (r.t === "n") {
      const plural = r.infl === "s" || !!IRR_PL[last];
      const pre = [];
      for (let k = bw.length - 1; k >= 0 && (SETS.det.includes(ord(bw[k])) || looksAdj(ord(bw[k])) || SETS.deg.includes(ord(bw[k]))); k--) pre.unshift(bw[k]);
      const isSubject = bw.length === pre.length;               // cụm danh từ đứng đầu mệnh đề
      const ofCue = /\b(thousands|hundreds|millions|lots|a lot|one|some|many|most|all|none|each|both|several|few) of(?: (?:the|my|your|his|her|our|their|these|those))?(?: (?:most \w+|\w+est|best|worst))?\s*$/i.exec(before);
      const det = ord(pre[0] || r.prev);
      const reasons = [];
      if (ofCue) reasons.push(/^(one|each)/i.test(ofCue[1]) ? `sau “${ofCue[0].trim()}” luôn dùng danh từ số nhiều (one of + N số nhiều)` : `sau “${ofCue[0].trim()}” danh từ đếm được phải ở số nhiều`);
      else if (PLURAL_CUE.includes(det)) reasons.push(`có “${pre[0] || r.prev}” đứng trước — từ này đi với danh từ đếm được số nhiều`);
      else if (/^(a|an|one|each|every|this|that|another)$/.test(det)) reasons.push(`có “${pre[0] || r.prev}” đứng trước — từ này chỉ đi với danh từ số ít`);
      if (isSubject) {
        const ev = verbNumber(verbAfterNoun(aw));
        if (ev) {
          const verbTxt = ev.aux ? `động từ “${ev.v}” là dạng số ${ev.n === "pl" ? "nhiều" : "ít"} (nếu chủ ngữ số ${ev.n === "pl" ? "ít" : "nhiều"} sẽ là “${ev.other}”)`
                                 : ev.n === "pl" ? `động từ “${ev.v}” theo sau không thêm -s (chủ ngữ số ít thì phải là “${ev.other}”)`
                                                 : `động từ “${ev.v}” theo sau có thêm -s (chủ ngữ số nhiều thì phải là “${ev.other}”)`;
          if ((ev.n === "pl") === plural) reasons.push(`“${ans}” làm chủ ngữ và ${verbTxt}`);
        }
      }
      if (plural) {
        if (!reasons.length) {
          if (!pre.length && !/^(the|my|your|his|her|its|our|their)$/.test(r.prev)) reasons.push(`danh từ đếm được dùng với nghĩa chung chung, không có “a/an” đi kèm → phải ở số nhiều`);
          else reasons.push(`ngữ cảnh nói về nhiều người/vật (danh từ đếm được số nhiều)`);
        }
        if (IRR_PL[last]) return `Dùng dạng số nhiều bất quy tắc “${last}” (số ít: ${IRR_PL[last]}, không thêm -s) vì: ${reasons.join("; ")}.`;
        return `Thêm ${sx} vì đây là danh từ số nhiều: ${reasons.join("; ")}.${spellNote}`;
      }
      if (reasons.length) return `Không thêm -s vì đây là danh từ số ít: ${reasons.join("; ")}.`;
      return "";
    }

    if (r.t === "v") {
      if (r.infl === "ed" || r.irregular) {
        const irr = r.irregular ? ` “${last}” là dạng bất quy tắc nên không thêm -ed.` : "";
        if (SETS.have.includes(r.prev) || SETS.have.includes(r.prev2)) return `Dùng V3 (V-ed) vì phía trước có “${SETS.have.includes(r.prev) ? r.prev : r.prev2}” → thì hoàn thành (have/has/had + V3).${irr}`;
        if (SETS.be.includes(r.prev) || SETS.be.includes(r.prev2)) { const sb = bw.slice(); while (sb.length && (SETS.be.includes(ord(sb[sb.length - 1])) || /ly$/.test(ord(sb[sb.length - 1])) || FREQ.has(ord(sb[sb.length - 1])))) sb.pop(); const subj = sb.join(" "); return `Dùng V3 (V-ed) vì câu bị động (be + V3): chủ ngữ${subj ? ` “${subj}”` : ""} không tự làm hành động mà chịu tác động.${irr}`; }
        const tm = TIME_PAST.exec(whole);
        return `Thêm -ed vì động từ chia thì quá khứ đơn${tm ? `: có dấu hiệu thời gian “${tm[0]}”` : " (sự việc đã xảy ra)"}.${irr}`;
      }
      if (r.infl === "ing") {
        if (SETS.prep.includes(r.prev)) return `Thêm -ing vì sau giới từ ${P} động từ phải ở dạng V-ing (danh động từ).`;
        if (SETS.be.includes(r.prev)) return `Thêm -ing vì be + V-ing là thì tiếp diễn.`;
        if (GER.has(r.prev)) return `Thêm -ing vì sau động từ ${P} thì động từ theo sau phải ở dạng V-ing.`;
        return `Thêm -ing vì động từ đứng trước (${P}) đòi hỏi V-ing phía sau.`;
      }
      const subj = subjectOf(bw);
      const tm = TIME_NOW.exec(whole);
      const timeTxt = tm ? ` (dấu hiệu “${tm[0]}”)` : "";
      if (r.infl === "s") {
        const sw = ord(subj.split(/\s+/).pop());
        const who = /^(he|she|it)$/i.test(sw) ? `“${subj}” là đại từ ngôi thứ ba số ít` :
          /^(i|you|we|they)$/.test(sw) ? `“${subj}”` : `“${subj}” là danh từ số ít (thay được bằng he/she/it)`;
        return `Thêm ${sx} vì động từ chia thì hiện tại đơn${timeTxt} và chủ ngữ ${who}.${spellNote}`;
      }
      if (MODALS.has(r.prev) || r.prev === "to" || /^(don't|doesn't|didn't|let's|please)$/.test(r.prev))
        return `Không thêm -s/-ed/-ing vì sau “${r.prev}” động từ luôn ở dạng nguyên mẫu.`;
      if (subj) {
        const sw = ord(subj.split(/\s+/).pop());
        if (PLURAL_PRON.has(sw)) return `Không thêm -s vì chủ ngữ “${subj}” không phải ngôi thứ ba số ít${timeTxt}.`;
        if (/[^s]s$/.test(sw)) return `Không thêm -s vì chủ ngữ “${subj}” là danh từ số nhiều (= they)${timeTxt}.`;
      }
    }
    return "";
  }

  function explain(q) {
    const r = analyse(q.a[0], q.w, q.before, q.after);
    const x = {};
    const deriv = `${q.w.toLowerCase()} → ${q.a[0]}`;
    if (r.t) x.tl = `${cap(NAME[r.t])} (${ABBR[r.t]})${r.form ? `, ${r.form}` : ""}: ${deriv}${r.notes.length ? ` — ${r.notes.join("; ")}` : ""}. ${contextReason(r.t, r.prev, r.next, r.form, r.prev2)}`.trim();
    else x.tl = `Từ gốc: ${deriv}${r.notes.length ? ` — ${r.notes.join("; ")}` : ""}.`;
    const m = modifies(r, q.a[0], q.before, q.after);
    if (m.target || m.phrase) x.bn = `${m.target}${m.phrase ? ` Cụm: ${m.phrase}${q.vi ? ` = ${q.vi}` : ""}.` : ""}`.trim();
    else if (q.vi) x.bn = `Nghĩa: ${q.vi}.`;
    const du = suffixReason(r, q.a[0], q.before, q.after);
    if (du) x.du = du;
    if (q.a.length > 1) x.tl += ` Cũng chấp nhận: ${q.a.slice(1).join(", ")}.`;
    return { t: r.t, x };
  }

  function parseDeck(text) {
    const qs = [], errors = [];
    text.split(/\r?\n/).forEach((raw, i) => {
      const line = raw.trim();
      if (!line || line.startsWith("#")) return;
      const segs = line.split("//").map(x => x.trim());
      const body = segs.shift();
      // Phần sau // : có thể ghi nhãn (Nghĩa:, Từ loại:, Bổ nghĩa:, Đuôi:, Ghi chú:) hoặc không nhãn (lần 1 = nghĩa, lần 2 = ghi chú)
      let vi = "", ov = {}, plain = 0;
      for (const seg of segs) {
        const m = seg.match(LABEL_RE);
        if (m) { const k = LABEL_KEY[m[1].toLowerCase()]; if (k === "vi") vi = m[2].trim(); else ov[k] = m[2].trim(); }
        else if (plain++ === 0) vi = seg; else ov.note = seg;
      }
      const blanks = body.match(/\{\{([^{}]*)\}\}/g) || [];
      if (blanks.length !== 1) { errors.push({ line: i + 1, text: line, msg: blanks.length ? "Mỗi câu chỉ được có một chỗ {{...}}" : "Thiếu đáp án trong {{...}}" }); return; }
      const ans = blanks[0].slice(2, -2).split(/[\/|]/).map(s => s.trim()).filter(Boolean);
      if (!ans.length) { errors.push({ line: i + 1, text: line, msg: "Đáp án trong {{ }} đang để trống" }); return; }
      const bm = body.match(/\(([^()]+)\)\s*[.?!]?\s*$/);
      if (!bm) { errors.push({ line: i + 1, text: line, msg: "Thiếu từ gốc trong ngoặc ( ) ở cuối câu" }); return; }
      const sent = body.slice(0, bm.index).trim();
      const [before, after] = sent.split(blanks[0]);
      if (after === undefined) { errors.push({ line: i + 1, text: line, msg: "Từ gốc trong ( ) phải đặt sau câu" }); return; }
      const q = { s: (before + "___" + after).replace(/\s+/g, " ").trim(), w: bm[1].trim().toUpperCase(), a: ans, before, after, vi, custom: true, line: i, body, ov };
      const ex = explain(q);
      q.t = ex.t; q.autoX = ex.x;
      applyOverrides(q);
      qs.push(q);
    });
    return { qs, errors };
  }

  const LABELS = { vi: "Nghĩa", tl: "Từ loại", bn: "Bổ nghĩa", du: "Đuôi", note: "Ghi chú" };
  const LABEL_KEY = { "nghĩa": "vi", "từ loại": "tl", "bổ nghĩa": "bn", "đuôi": "du", "ghi chú": "note" };
  const LABEL_RE = /^(nghĩa|từ loại|bổ nghĩa|đuôi|ghi chú)\s*:(.*)$/i;
  const clean = v => String(v).replace(/\s*\n\s*/g, " ").replace(/\/\//g, "/").trim();

  // gộp lời giải thích tự động với phần giáo viên đã sửa ("" = ẩn mục đó)
  function applyOverrides(q) {
    q.x = Object.assign({}, q.autoX);
    for (const [k, v] of Object.entries(q.ov || {})) { if (v) q.x[k] = v; else delete q.x[k]; }
    q.edited = Object.keys(q.ov || {}).length > 0;
    q.auto = true;
    return q;
  }
  // viết lại một dòng đề từ câu hỏi + các mục đã sửa
  function serializeLine(q) {
    let out = q.body;
    if (q.vi) out += ` // ${LABELS.vi}: ${clean(q.vi)}`;
    for (const k of ["tl", "bn", "du", "note"]) if (q.ov && k in q.ov) out += ` // ${LABELS[k]}: ${clean(q.ov[k])}`;
    return out;
  }
  // đặt lại các mục sửa của q dựa trên nội dung giáo viên nhập (so với bản tự động)
  function setEdits(q, fields, vi) {
    if (vi !== undefined) {
      q.vi = clean(vi);
      q.autoX = explain(q).x;      // nghĩa thay đổi → cập nhật lại mục "Bổ nghĩa" tự động
    }
    const ov = {};
    for (const k of ["tl", "bn", "du", "note"]) {
      if (!(k in fields)) { if (q.ov && k in q.ov) ov[k] = q.ov[k]; continue; }
      const v = clean(fields[k]), base = q.autoX[k] || "";
      if (v !== base) ov[k] = v;
    }
    q.ov = ov;
    return applyOverrides(q);
  }

  root.WordFormAuto = { parseDeck, explain, analyse, serializeLine, setEdits, applyOverrides };
})(typeof window !== "undefined" ? window : globalThis);
