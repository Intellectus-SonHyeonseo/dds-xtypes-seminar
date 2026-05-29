// Interactive widgets for Section 10 (Pub-Sub examples).
//
// Two widgets:
//   1. XTypes Compatibility Checker — flip extensibility / DataRep /
//      TypeConsistencyEnforcement knobs and a chosen field-evolution scenario,
//      see whether Writer↔Reader matches and why.
//   2. PL-CDR PID Inspector — paste/load hex bytes of a parameter list, get a
//      per-PID breakdown using int2DDS's ParameterId enum mapping.
//
// The matching logic in widget 1 is a teaching-grade simplification of the
// DDS-XTypes 1.3 rules; it captures the spirit (DataRep negotiation,
// extensibility kinds, the five TypeConsistencyEnforcement flags) without
// implementing full TypeObject hash comparison.

// ---------- shared helpers ----------

const el = (id) => document.getElementById(id);

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// ============================================================
// Widget 1: XTypes Compatibility Checker
// ============================================================

// Field-evolution scenarios. Each describes what happens between Writer's IDL
// and Reader's IDL. Field lists are used for display only; the matching logic
// is driven by the scenario id.
const SCENARIOS = {
  identical: {
    label: "변경 없음 (baseline)",
    writer: [
      { id: 1, name: "id",   type: "int32",  key: true },
      { id: 2, name: "name", type: "string<32>" },
    ],
    reader: [
      { id: 1, name: "id",   type: "int32",  key: true },
      { id: 2, name: "name", type: "string<32>" },
    ],
    diff: "동일",
  },
  add_trailing: {
    label: "Writer가 끝에 필드 추가 (append)",
    writer: [
      { id: 1, name: "id",   type: "int32",  key: true },
      { id: 2, name: "name", type: "string<32>" },
      { id: 3, name: "ts",   type: "int64", added: true },
    ],
    reader: [
      { id: 1, name: "id",   type: "int32",  key: true },
      { id: 2, name: "name", type: "string<32>" },
    ],
    diff: "Writer가 trailing 필드 추가",
  },
  remove_trailing: {
    label: "Writer가 끝 필드 삭제",
    writer: [
      { id: 1, name: "id",   type: "int32", key: true },
    ],
    reader: [
      { id: 1, name: "id",   type: "int32", key: true },
      { id: 2, name: "name", type: "string<32>", removed: true },
    ],
    diff: "Writer가 trailing 필드 삭제",
  },
  reorder: {
    label: "필드 순서 변경 (mutable에서만 유효)",
    writer: [
      { id: 2, name: "name", type: "string<32>" },
      { id: 1, name: "id",   type: "int32", key: true },
    ],
    reader: [
      { id: 1, name: "id",   type: "int32", key: true },
      { id: 2, name: "name", type: "string<32>" },
    ],
    diff: "동일한 member_id 집합, 순서만 변경",
  },
  widen_type: {
    label: "타입 widening (int32 → int64)",
    writer: [
      { id: 1, name: "id",   type: "int32", key: true },
      { id: 2, name: "name", type: "string<32>" },
    ],
    reader: [
      { id: 1, name: "id",   type: "int64", key: true, widened: true },
      { id: 2, name: "name", type: "string<32>" },
    ],
    diff: "Reader가 더 넓은 타입을 기대",
  },
  rename: {
    label: "동일 member_id, 이름만 변경",
    writer: [
      { id: 1, name: "id",      type: "int32", key: true },
      { id: 2, name: "name",    type: "string<32>" },
    ],
    reader: [
      { id: 1, name: "id",      type: "int32", key: true },
      { id: 2, name: "label",   type: "string<32>", renamed: true },
    ],
    diff: "member_id는 같지만 이름이 다름",
  },
  string_bound: {
    label: "string bound 변경 (<32> → <64>)",
    writer: [
      { id: 1, name: "id",   type: "int32", key: true },
      { id: 2, name: "name", type: "string<32>" },
    ],
    reader: [
      { id: 1, name: "id",   type: "int32", key: true },
      { id: 2, name: "name", type: "string<64>", bounded: true },
    ],
    diff: "Reader가 더 긴 string bound",
  },
  add_optional: {
    label: "Writer가 끝에 @optional 필드 추가",
    writer: [
      { id: 1, name: "id",   type: "int32",  key: true },
      { id: 2, name: "name", type: "string<32>" },
      { id: 3, name: "note", type: "string<64>", added: true, optional: true },
    ],
    reader: [
      { id: 1, name: "id",   type: "int32",  key: true },
      { id: 2, name: "name", type: "string<32>" },
    ],
    diff: "Writer가 trailing @optional 필드 추가 — Writer가 값을 채워 보낼 수도, 생략할 수도 있음",
  },
  optional_required_mismatch: {
    label: "Writer @optional ↔ Reader required (같은 member_id)",
    writer: [
      { id: 1, name: "id",   type: "int32",  key: true },
      { id: 2, name: "name", type: "string<32>" },
      { id: 3, name: "note", type: "string<64>", optional: true },
    ],
    reader: [
      { id: 1, name: "id",   type: "int32",  key: true },
      { id: 2, name: "name", type: "string<32>" },
      { id: 3, name: "note", type: "string<64>", optionalMismatch: true },
    ],
    diff: "같은 member_id를 Writer는 @optional, Reader는 required로 정의",
  },
  reader_add_required: {
    label: "Reader가 끝에 required 필드 추가",
    writer: [
      { id: 1, name: "id",   type: "int32",  key: true },
      { id: 2, name: "name", type: "string<32>" },
    ],
    reader: [
      { id: 1, name: "id",   type: "int32",  key: true },
      { id: 2, name: "name", type: "string<32>" },
      { id: 3, name: "ts",   type: "int64", readerAdded: true },
    ],
    diff: "Reader가 Writer에 없는 required 필드를 기대 — Writer는 그 필드를 보내지 않음",
  },
  reader_add_optional: {
    label: "Reader가 끝에 @optional 필드 추가",
    writer: [
      { id: 1, name: "id",   type: "int32",  key: true },
      { id: 2, name: "name", type: "string<32>" },
    ],
    reader: [
      { id: 1, name: "id",   type: "int32",  key: true },
      { id: 2, name: "name", type: "string<32>" },
      { id: 3, name: "note", type: "string<64>", readerAdded: true, optional: true },
    ],
    diff: "Reader가 trailing @optional 필드 추가 — Writer는 PID를 보내지 않고 Reader는 absent로 처리",
  },
  reader_remove_trailing: {
    label: "Reader가 끝 필드 삭제",
    writer: [
      { id: 1, name: "id",   type: "int32",  key: true },
      { id: 2, name: "name", type: "string<32>" },
      { id: 3, name: "ts",   type: "int64", writerOnly: true },
    ],
    reader: [
      { id: 1, name: "id",   type: "int32",  key: true },
      { id: 2, name: "name", type: "string<32>" },
    ],
    diff: "Reader가 trailing 필드를 제거 — Writer는 여전히 그 필드를 보내지만 Reader는 무시",
  },
  mutable_id_mismatch: {
    label: "같은 이름인데 @id가 다르게 매핑됨 (mutable 가정)",
    writer: [
      { id: 1, name: "id",   type: "int32",  key: true },
      { id: 2, name: "name", type: "string<32>" },
    ],
    reader: [
      { id: 1,  name: "id",   type: "int32",  key: true },
      { id: 10, name: "name", type: "string<32>", idRemapped: true },
    ],
    diff: "이름·타입·위치는 같지만 IDL에서 부여된 @id 값이 양쪽에서 다름",
  },
};

// Compute matching result. Returns { ok, steps: [{level, text}] }.
//   level: "ok" | "warn" | "fail" | "info"
function evaluateMatch(state) {
  const steps = [];

  // 1) DataRepresentation intersection. Both sides advertise a set of reps;
  //    if intersection is empty there is no offered/requested match.
  const writerReps = state.writerReps;     // e.g. ["xcdr1","xcdr2"]
  const readerReps = state.readerReps;
  const common = writerReps.filter(r => readerReps.includes(r));
  if (common.length === 0) {
    steps.push({
      level: "fail",
      text: `DataRepresentation 교집합 = ∅ (Writer=[${writerReps.join(",")}], Reader=[${readerReps.join(",")}]). RequestedIncompatibleQos.`,
    });
    return { ok: false, steps };
  }
  steps.push({
    level: "ok",
    text: `DataRepresentation OK — 공통: ${common.join(", ").toUpperCase()}.`,
  });

  // 2) TypeConsistencyKind = DisallowTypeCoercion is the strictest gate. With
  //    coercion disallowed, every relaxation flag is effectively ignored and
  //    the two types must be byte-identical.
  const strict = state.kind === "disallow";
  if (strict) {
    steps.push({
      level: "info",
      text: "TypeConsistencyKind = DisallowTypeCoercion → 모든 완화 플래그 무시, 정확히 동일한 타입만 매칭.",
    });
  }

  // 3) Extensibility check.
  const ext = state.extensibility; // "final" | "appendable" | "mutable"
  const sc = SCENARIOS[state.scenario];

  // Field comparison strategy depends on extensibility kind.
  // "final" — both sides' member sets must be IDENTICAL.
  // "appendable" — shared prefix must match; trailing extras allowed at the
  //    writer side. Reorder/middle insert NOT allowed.
  // "mutable" — match by member_id; missing optionals tolerated.
  if (state.scenario === "identical") {
    steps.push({
      level: "ok",
      text: `Extensibility=${ext} — 두 타입이 동일하므로 어떤 정책에서도 매칭.`,
    });
    return { ok: true, steps };
  }

  if (state.scenario === "add_trailing") {
    if (ext === "final") {
      steps.push({ level: "fail", text: "@final 타입에 trailing 필드 추가는 불가. 호환 실패." });
      return { ok: false, steps };
    }
    if (strict) {
      steps.push({ level: "fail", text: "DisallowTypeCoercion 모드: 필드 추가가 있으면 매칭 불가." });
      return { ok: false, steps };
    }
    if (state.preventWidening) {
      steps.push({
        level: "fail",
        text: "prevent_type_widening=true → Writer가 새 필드를 추가하는 widening 자체가 차단됨.",
      });
      return { ok: false, steps };
    }
    steps.push({
      level: "ok",
      text: `@${ext} 정책: Reader는 trailing 필드를 무시하고 앞부분만 읽음.`,
    });
    return { ok: true, steps };
  }

  if (state.scenario === "remove_trailing") {
    if (ext === "final") {
      steps.push({ level: "fail", text: "@final: trailing 필드 삭제도 호환 실패." });
      return { ok: false, steps };
    }
    if (ext === "mutable") {
      steps.push({
        level: "ok",
        text: "@mutable: Reader의 빠진 필드는 default로 채워짐 (optional이면 absent).",
      });
      return { ok: true, steps };
    }
    // appendable + 필드 삭제: 일반적으로 Reader가 더 길어서 nondefault constructor를 호출할 수 없음 → 실패
    steps.push({
      level: "fail",
      text: "@appendable에서 Writer가 trailing 필드를 삭제하면, Reader가 받는 바이트가 부족 → 호환 실패.",
    });
    return { ok: false, steps };
  }

  if (state.scenario === "reorder") {
    if (ext !== "mutable") {
      steps.push({
        level: "fail",
        text: `@${ext}: 필드 순서는 위치 기반으로 매칭됨 → 순서가 바뀌면 잘못된 필드에 데이터가 들어감 (호환 실패).`,
      });
      return { ok: false, steps };
    }
    if (strict) {
      steps.push({ level: "fail", text: "DisallowTypeCoercion: 순서까지 동일해야 함." });
      return { ok: false, steps };
    }
    steps.push({
      level: "ok",
      text: "@mutable: PL-CDR가 member_id를 함께 직렬화하므로 순서가 달라도 ID로 정확히 매칭.",
    });
    return { ok: true, steps };
  }

  if (state.scenario === "widen_type") {
    if (strict) {
      steps.push({ level: "fail", text: "DisallowTypeCoercion: 타입이 다르면 무조건 실패." });
      return { ok: false, steps };
    }
    if (state.preventWidening) {
      steps.push({
        level: "fail",
        text: "prevent_type_widening=true → int32 → int64 widening 차단.",
      });
      return { ok: false, steps };
    }
    steps.push({
      level: "ok",
      text: "type widening 허용 (int32 → int64). Reader는 작은 범위 정수를 안전하게 확장 수신.",
    });
    return { ok: true, steps };
  }

  if (state.scenario === "rename") {
    if (strict) {
      steps.push({ level: "fail", text: "DisallowTypeCoercion: 이름까지 동일해야 함." });
      return { ok: false, steps };
    }
    if (!state.ignoreNames) {
      steps.push({
        level: "fail",
        text: "ignore_member_names=false (기본값) → 같은 member_id라도 이름이 다르면 호환 실패.",
      });
      return { ok: false, steps };
    }
    steps.push({
      level: "ok",
      text: "ignore_member_names=true → 이름 무시하고 member_id 기반 매칭.",
    });
    return { ok: true, steps };
  }

  if (state.scenario === "string_bound") {
    if (strict) {
      steps.push({ level: "fail", text: "DisallowTypeCoercion: bound까지 동일해야 함." });
      return { ok: false, steps };
    }
    if (!state.ignoreStringBounds) {
      steps.push({
        level: "fail",
        text: "ignore_string_bounds=false → string<32> ≠ string<64>, 호환 실패.",
      });
      return { ok: false, steps };
    }
    steps.push({
      level: "ok",
      text: "ignore_string_bounds=true → bound만 다르고 element 타입이 같으므로 호환.",
    });
    return { ok: true, steps };
  }

  if (state.scenario === "add_optional") {
    if (ext === "final") {
      steps.push({
        level: "fail",
        text: "@final: optional이라도 필드 집합 자체가 달라지면 비호환. (final은 \"확장 금지\")",
      });
      return { ok: false, steps };
    }
    if (strict) {
      steps.push({
        level: "fail",
        text: "DisallowTypeCoercion: optional이어도 새 필드가 있으면 매칭 차단.",
      });
      return { ok: false, steps };
    }
    if (state.preventWidening) {
      steps.push({
        level: "fail",
        text: "prevent_type_widening=true → Writer가 멤버를 추가하는 widening 자체를 차단 (optional 여부 무관).",
      });
      return { ok: false, steps };
    }
    if (ext === "appendable") {
      steps.push({
        level: "ok",
        text: "@appendable: trailing @optional 필드는 두 가지 이점이 있음 — (1) trailing이므로 Reader가 안전하게 무시, (2) optional이라 Writer가 'not present'로 보낼 수도 있음 (XCDR2는 1바이트 flag로 표현).",
      });
    } else {
      steps.push({
        level: "ok",
        text: "@mutable: PL-CDR가 PID로 멤버를 매칭하므로 Reader가 모르는 PID(=새 optional 필드)는 그대로 무시.",
      });
    }
    return { ok: true, steps };
  }

  if (state.scenario === "optional_required_mismatch") {
    if (strict) {
      steps.push({
        level: "fail",
        text: "DisallowTypeCoercion: optional/required 같은 멤버 한정자까지 동일해야 매칭.",
      });
      return { ok: false, steps };
    }
    if (ext === "final") {
      steps.push({
        level: "fail",
        text: "@final: 멤버 한정자(optional vs required) 차이는 곧 \"다른 타입\" — 비호환.",
      });
      return { ok: false, steps };
    }
    // XTypes §7.2.4.4 assignability: optional→required 방향은 안전하지 않음.
    // Writer가 'not present'로 보내면 Reader는 required 멤버에 값을 채울 수 없게 됨.
    steps.push({
      level: "fail",
      text: "Writer @optional → Reader required: Writer가 값을 생략하는 순간 Reader 측에 필수값이 없는 샘플이 도착 → assignability 규칙상 비호환. (반대 방향, Writer required → Reader optional은 안전.)",
    });
    return { ok: false, steps };
  }

  if (state.scenario === "reader_add_required") {
    if (ext === "final") {
      steps.push({
        level: "fail",
        text: "@final: Reader 측 필드 집합 변경 자체가 비호환. (final = 확장 금지)",
      });
      return { ok: false, steps };
    }
    if (strict) {
      steps.push({
        level: "fail",
        text: "DisallowTypeCoercion: Reader가 추가한 필드만큼 타입이 달라짐 → 매칭 불가.",
      });
      return { ok: false, steps };
    }
    // assignability: T_writer는 T_reader의 모든 required 멤버를 가져야 함.
    steps.push({
      level: "fail",
      text: `@${ext}: Reader가 추가한 trailing 필드가 required이므로, Writer가 그 PID/바이트를 보내지 않으면 Reader는 객체를 완성할 수 없음 → assignability 위반 (호환 실패).`,
    });
    return { ok: false, steps };
  }

  if (state.scenario === "reader_add_optional") {
    if (ext === "final") {
      steps.push({
        level: "fail",
        text: "@final: optional이라도 Reader가 멤버를 추가하면 \"다른 타입\" — 비호환.",
      });
      return { ok: false, steps };
    }
    if (strict) {
      steps.push({
        level: "fail",
        text: "DisallowTypeCoercion: optional이어도 멤버 집합이 다르면 매칭 차단.",
      });
      return { ok: false, steps };
    }
    if (ext === "appendable") {
      steps.push({
        level: "ok",
        text: "@appendable: Reader가 추가한 trailing @optional 필드는 Writer가 보내지 않으면 'absent'로 초기화 — 호환.",
      });
    } else {
      steps.push({
        level: "ok",
        text: "@mutable: PL-CDR에서 해당 PID가 도착하지 않으면 Reader는 그 멤버를 absent로 처리 — 호환.",
      });
    }
    return { ok: true, steps };
  }

  if (state.scenario === "reader_remove_trailing") {
    if (ext === "final") {
      steps.push({
        level: "fail",
        text: "@final: Reader가 멤버를 삭제하면 Writer와 타입이 다름 → 비호환.",
      });
      return { ok: false, steps };
    }
    if (strict) {
      steps.push({
        level: "fail",
        text: "DisallowTypeCoercion: 필드 집합이 다르면 무조건 매칭 실패.",
      });
      return { ok: false, steps };
    }
    if (ext === "appendable") {
      steps.push({
        level: "ok",
        text: "@appendable: Writer가 보낸 trailing 바이트를 Reader가 길이 prefix만큼만 읽고 나머지는 skip — 호환. (Writer add_trailing의 Reader 관점 대칭)",
      });
    } else {
      steps.push({
        level: "ok",
        text: "@mutable: Writer가 보낸 추가 PID를 Reader가 \"모르는 PID\"로 인식해 skip — 호환.",
      });
    }
    return { ok: true, steps };
  }

  if (state.scenario === "mutable_id_mismatch") {
    if (ext === "final") {
      steps.push({
        level: "fail",
        text: "@final: member_id 집합이 다르면 \"다른 타입\" — 비호환.",
      });
      return { ok: false, steps };
    }
    if (ext === "appendable") {
      steps.push({
        level: "fail",
        text: "@appendable: prefix 비교에 (member_id, name, type) 3-tuple이 모두 일치해야 함. @id가 다르면 prefix 매칭 실패 → 비호환.",
      });
      return { ok: false, steps };
    }
    // @mutable: PID-based matching breaks down when IDs are mismatched.
    if (strict) {
      steps.push({
        level: "fail",
        text: "DisallowTypeCoercion: @mutable이라도 member_id가 다르면 매칭 불가.",
      });
      return { ok: false, steps };
    }
    steps.push({
      level: "fail",
      text: "@mutable의 매칭은 PL-CDR 인코딩된 member_id(=PID) 기반. Writer는 PID=2(name)를 보내지만 Reader는 PID=10을 기다림 → Reader는 PID=2를 모르는 PID로 보고 skip하고, PID=10은 결국 도착하지 않음. name이 required이면 호환 실패.",
    });
    steps.push({
      level: "info",
      text: "ignore_member_names=true는 \"이름\"만 무시하고 member_id는 무시하지 않음 — 도움 안 됨. @mutable의 유연성은 양쪽 IDL에서 @id가 일치할 때만 의미가 있다.",
    });
    steps.push({
      level: "info",
      text: "교훈: IDL에서 @id 어노테이션을 생략하면 컴파일러가 자동 부여(hash 또는 순차). 다른 코드베이스에서 동일 타입을 다시 정의하면 ID가 달라질 위험 → 안전한 진화를 원한다면 @id를 항상 명시.",
    });
    return { ok: false, steps };
  }

  // Unknown scenario fallback.
  return { ok: false, steps: [{ level: "fail", text: "알 수 없는 시나리오." }] };
}

function renderFieldList(fields) {
  return fields.map(f => {
    const flags = [];
    if (f.key) flags.push(`<span class="tag good">@key</span>`);
    if (f.added) flags.push(`<span class="tag warn">added</span>`);
    if (f.removed) flags.push(`<span class="tag warn">missing</span>`);
    if (f.widened) flags.push(`<span class="tag warn">widened</span>`);
    if (f.renamed) flags.push(`<span class="tag warn">renamed</span>`);
    if (f.bounded) flags.push(`<span class="tag warn">bound↑</span>`);
    if (f.optional) flags.push(`<span class="tag good">@optional</span>`);
    if (f.optionalMismatch) flags.push(`<span class="tag warn">required (Writer는 @optional)</span>`);
    if (f.readerAdded) flags.push(`<span class="tag warn">reader-added</span>`);
    if (f.writerOnly) flags.push(`<span class="tag warn">writer-only</span>`);
    if (f.idRemapped) flags.push(`<span class="tag warn">@id 재매핑</span>`);
    return `
      <div class="field-row">
        <span class="field-id">@id(${f.id})</span>
        <span class="field-name">${escapeHtml(f.name)}</span>
        <span class="field-type">${escapeHtml(f.type)}</span>
        <span class="field-flags">${flags.join(" ")}</span>
      </div>
    `;
  }).join("");
}

function readWidget1State() {
  const repList = (prefix) => Array.from(
    document.querySelectorAll(`input[name="${prefix}-rep"]:checked`)
  ).map(i => i.value);

  return {
    extensibility: document.querySelector('input[name="ext"]:checked')?.value || "appendable",
    scenario: el("scenario-select")?.value || "identical",
    writerReps: repList("w"),
    readerReps: repList("r"),
    kind: el("tce-kind")?.value || "allow",
    ignoreNames: el("tce-ignore-names")?.checked || false,
    ignoreStringBounds: el("tce-ignore-strbnd")?.checked || false,
    preventWidening: el("tce-prevent-widening")?.checked || false,
  };
}

function renderWidget1() {
  const state = readWidget1State();
  const sc = SCENARIOS[state.scenario];
  const result = evaluateMatch(state);

  // Update IDL panes.
  const writerPane = el("writer-fields");
  const readerPane = el("reader-fields");
  if (writerPane) writerPane.innerHTML = renderFieldList(sc.writer);
  if (readerPane) readerPane.innerHTML = renderFieldList(sc.reader);

  // Update verdict and reasoning.
  const verdict = el("match-verdict");
  if (verdict) {
    verdict.className = "match-verdict " + (result.ok ? "ok" : "fail");
    verdict.textContent = result.ok ? "✓ 호환 (매칭됨)" : "✗ 비호환 (매칭 실패)";
  }

  const reasoning = el("match-reasoning");
  if (reasoning) {
    reasoning.innerHTML = result.steps.map(s =>
      `<li class="step step-${s.level}">${escapeHtml(s.text)}</li>`
    ).join("");
  }

  // Update equivalent int2DDS Rust snippet.
  const snippet = el("match-snippet");
  if (snippet) {
    const wRep = state.writerReps.map(r => r === "xcdr1" ? "XcdrDataRepresentation" : "Xcdr2DataRepresentation").join(", ");
    const rRep = state.readerReps.map(r => r === "xcdr1" ? "XcdrDataRepresentation" : "Xcdr2DataRepresentation").join(", ");
    snippet.textContent =
`// 현재 위젯 상태에 해당하는 int2DDS QoS 설정
let writer_qos = DataWriterQos {
    data_representation: DataRepresentationQosPolicy {
        value: vec![${wRep || "/* none */"}],
    },
    ..Default::default()
};

let reader_qos = DataReaderQos {
    data_representation: DataRepresentationQosPolicy {
        value: vec![${rRep || "/* none */"}],
    },
    type_consistency_enforcement: TypeConsistencyEnforcementQosPolicy {
        kind: TypeConsistencyKind::${state.kind === "disallow" ? "DisallowTypeCoercion" : "AllowTypeCoercion"},
        ignore_member_names: ${state.ignoreNames},
        ignore_string_bounds: ${state.ignoreStringBounds},
        ignore_sequence_bounds: true,
        prevent_type_widening: ${state.preventWidening},
        force_type_validation: false,
    },
    ..Default::default()
};
// 시나리오: ${sc.label} — ${sc.diff}
// 결과: ${result.ok ? "매칭" : "비매칭"}`;
  }
}

function initWidget1() {
  const root = el("xtypes-checker");
  if (!root) return;
  root.addEventListener("change", renderWidget1);
  root.addEventListener("input", renderWidget1);
  renderWidget1();
}

// ============================================================
// Widget 2: PL-CDR PID Inspector
// ============================================================

// ParameterId mapping mirrored from
//   int2DDS/dds/src/rtps/common/parameters.rs (enum ParameterId).
// Keep this in sync if the Rust enum changes.
const PID_NAMES = {
  0x0000: "PidPad",
  0x0001: "PidSentinel",
  0x002c: "PidUserData",
  0x0005: "PidTopicName",
  0x0007: "PidTypeName",
  0x002d: "PidGroupData",
  0x002e: "PidTopicData",
  0x001d: "PidDurability",
  0x001e: "PidDurabilityService",
  0x0023: "PidDeadline",
  0x0027: "PidLatencyBudget",
  0x001b: "PidLiveliness",
  0x001a: "PidReliability",
  0x002b: "PidLifespan",
  0x0025: "PidDestinationOrder",
  0x0040: "PidHistory",
  0x0041: "PidResourceLimits",
  0x001f: "PidOwnership",
  0x0006: "PidOwnershipStrength",
  0x0021: "PidPresentation",
  0x0029: "PidPartition",
  0x0015: "PidProtocolVersion",
  0x0016: "PidVendorId",
  0x0050: "PidParticipantGuid",
  0x0052: "PidGroupGuid",
  0x0058: "PidBuiltinEndpointSet",
  0x0077: "PidBuiltinEndpointQos",
  0x0062: "PidEntityName",
  0x005a: "PidEndpointGuid",
  0x0070: "PidKeyHash",
  0x0071: "PidStatusInfo",
  0x0072: "PidTypeObjectV1", // XTypes 1.1 legacy
  // DDS-XTypes 1.1 legacy
  0x0069: "PidTypeIdV1",
  // DDS-XTypes 1.2~1.3
  0x0073: "PidDataRepresentation",
  0x0074: "PidTypeConsistencyEnforcement",
  0x0075: "PidTypeInformation",
};

const DATA_REP_NAMES = { 0: "XCDR1", 1: "XML", 2: "XCDR2" };

function parseHex(text) {
  // Accept "0x12 34 AB", "12345678", "12 34", commas, etc.
  const cleaned = text.replace(/0x/gi, " ").replace(/[^0-9a-fA-F]/g, "");
  if (cleaned.length % 2 !== 0) {
    throw new Error(`hex 문자 개수가 홀수입니다 (${cleaned.length}).`);
  }
  const out = new Uint8Array(cleaned.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(cleaned.substr(i * 2, 2), 16);
  }
  return out;
}

function hexDump(bytes, max = 32) {
  const limited = bytes.length > max ? bytes.slice(0, max) : bytes;
  let out = Array.from(limited)
    .map(b => b.toString(16).padStart(2, "0").toUpperCase())
    .join(" ");
  if (bytes.length > max) out += ` … (+${bytes.length - max}B)`;
  return out;
}

function readU16(bytes, offset, le) {
  const b0 = bytes[offset];
  const b1 = bytes[offset + 1];
  return le ? (b0 | (b1 << 8)) : ((b0 << 8) | b1);
}

function readU32(bytes, offset, le) {
  return le
    ? (bytes[offset] | (bytes[offset+1] << 8) | (bytes[offset+2] << 16) | (bytes[offset+3] << 24)) >>> 0
    : ((bytes[offset] << 24) | (bytes[offset+1] << 16) | (bytes[offset+2] << 8) | bytes[offset+3]) >>> 0;
}

// Decode the value of a known PID into a human-readable string.
function decodePidValue(pid, value, le) {
  switch (pid) {
    case 0x0005: // PidTopicName
    case 0x0007: // PidTypeName
    case 0x0062: // PidEntityName
      if (value.length < 4) return "(too short)";
      {
        const len = readU32(value, 0, le);
        if (len === 0 || 4 + len > value.length + 1) return "(invalid length)";
        let s = "";
        for (let i = 0; i < len - 1 && 4 + i < value.length; i++) {
          s += String.fromCharCode(value[4 + i]);
        }
        return `"${s}" (len=${len})`;
      }
    case 0x0015: // PidProtocolVersion
      return value.length >= 2 ? `v${value[0]}.${value[1]}` : "(too short)";
    case 0x0016: // PidVendorId
      return value.length >= 2 ? `0x${value[0].toString(16).padStart(2,"0")}${value[1].toString(16).padStart(2,"0")}` : "(too short)";
    case 0x0050: // PidParticipantGuid
    case 0x005a: // PidEndpointGuid
    case 0x0052: // PidGroupGuid
      return value.length >= 16 ? hexDump(value, 16) : "(too short)";
    case 0x0073: // PidDataRepresentation
      {
        if (value.length < 4) return "(empty)";
        const count = readU32(value, 0, le);
        const ids = [];
        for (let i = 0; i < count; i++) {
          const off = 4 + i * 2;
          if (off + 2 > value.length) break;
          const id = readU16(value, off, le);
          ids.push(DATA_REP_NAMES[id] || `Unknown(${id})`);
        }
        return `[${ids.join(", ")}]`;
      }
    case 0x0074: // PidTypeConsistencyEnforcement
      {
        if (value.length < 2) return "(too short)";
        const kind = readU16(value, 0, le);
        const kindStr = kind === 0 ? "DisallowTypeCoercion" : kind === 1 ? "AllowTypeCoercion" : `Unknown(${kind})`;
        const flags = [];
        if (value.length > 2) flags.push(`ignore_seq_bnd=${!!value[2]}`);
        if (value.length > 3) flags.push(`ignore_str_bnd=${!!value[3]}`);
        if (value.length > 4) flags.push(`ignore_names=${!!value[4]}`);
        if (value.length > 5) flags.push(`prevent_widening=${!!value[5]}`);
        if (value.length > 6) flags.push(`force_validation=${!!value[6]}`);
        return `kind=${kindStr}, ${flags.join(", ")}`;
      }
    case 0x0075: // PidTypeInformation (XTypes 1.2~1.3 표준)
      return `TypeInformation(${value.length}B CDR — minimal/complete TypeIdentifier[s])`;
    case 0x0069: // PidTypeIdV1 (XTypes 1.1 legacy)
      return `TypeIdV1(${value.length}B — legacy TypeIdentifier)`;
    case 0x0072: // PidTypeObjectV1 (XTypes 1.1 legacy)
      return `TypeObjectV1(${value.length}B)`;
    case 0x001a: // PidReliability
      if (value.length >= 4) {
        const kind = readU32(value, 0, le);
        const kindStr = kind === 1 ? "BestEffort" : kind === 2 ? "Reliable" : `Unknown(${kind})`;
        return `kind=${kindStr}`;
      }
      return "(too short)";
    case 0x001d: // PidDurability
      if (value.length >= 4) {
        const kind = readU32(value, 0, le);
        const names = ["Volatile", "TransientLocal", "Transient", "Persistent"];
        return `kind=${names[kind] ?? `Unknown(${kind})`}`;
      }
      return "(too short)";
    default:
      return null; // no specialised decoder
  }
}

function parseParameterList(bytes) {
  // First 4 bytes are the encapsulation header.
  if (bytes.length < 4) {
    throw new Error("바이트가 너무 짧습니다 (encapsulation 헤더 4B 필요).");
  }
  const ident = (bytes[0] << 8) | bytes[1];
  let le;
  let identName;
  switch (ident) {
    case 0x0002: le = false; identName = "PL_CDR_BE"; break;
    case 0x0003: le = true;  identName = "PL_CDR_LE"; break;
    case 0x0000: le = false; identName = "CDR_BE (not PL-CDR!)"; break;
    case 0x0001: le = true;  identName = "CDR_LE (not PL-CDR!)"; break;
    default:
      throw new Error(`알 수 없는 encapsulation id: 0x${ident.toString(16).padStart(4,"0")}`);
  }

  const params = [];
  let offset = 4; // skip encapsulation header + options
  while (offset + 4 <= bytes.length) {
    const pid = readU16(bytes, offset, le);
    const len = readU16(bytes, offset + 2, le);
    if (pid === 0x0001) { // PidSentinel
      params.push({ pid, len, value: new Uint8Array(0), name: "PidSentinel", offset });
      break;
    }
    if (offset + 4 + len > bytes.length) {
      params.push({
        pid, len,
        value: bytes.slice(offset + 4),
        name: PID_NAMES[pid] || `Pid_0x${pid.toString(16).padStart(4,"0")}`,
        truncated: true,
        offset,
      });
      break;
    }
    const value = bytes.slice(offset + 4, offset + 4 + len);
    params.push({
      pid, len, value,
      name: PID_NAMES[pid] || `Pid_0x${pid.toString(16).padStart(4,"0")}`,
      offset,
    });
    // 4-byte alignment
    const padded = (len + 3) & ~3;
    offset += 4 + padded;
  }

  return { le, identName, params };
}

// Pre-built byte samples. Hex strings (whitespace allowed).
const PID_SAMPLES = {
  sedp_pub: {
    label: "SEDP publication (Topic+Type+Reliability+DataRep+TypeInformation)",
    // Layout (PL_CDR_LE, PID-length INCLUDES 4-byte alignment padding):
    //   PidTopicName       len=16 value=[strlen=12]['SensorTopic\0']
    //   PidTypeName        len=16 value=[strlen=11]['SensorData\0'+pad]
    //   PidReliability     len=8
    //   PidDataRep         len=8  [count=1, XCDR2(=2)]
    //   PidTypeInformation len=16 (CDR-encoded TypeInformation snippet, mocked)
    //   PidSentinel
    hex: `
      00 03 00 00
      05 00 10 00  0C 00 00 00  53 65 6E 73 6F 72 54 6F 70 69 63 00
      07 00 10 00  0B 00 00 00  53 65 6E 73 6F 72 44 61 74 61 00 00
      1A 00 08 00  02 00 00 00  00 00 00 00
      73 00 08 00  01 00 00 00  02 00 00 00
      75 00 10 00  10 00 00 00  F2 11 01 00 11 22 33 44 55 66 77 88
      01 00 00 00
    `,
  },
  tce_sample: {
    label: "Subscription with TypeConsistencyEnforcement",
    hex: `
      00 03 00 00
      05 00 10 00  0C 00 00 00  53 65 6E 73 6F 72 54 6F 70 69 63 00
      07 00 10 00  0B 00 00 00  53 65 6E 73 6F 72 44 61 74 61 00 00
      74 00 08 00  01 00 01 01  00 00 00 00
      73 00 08 00  01 00 00 00  02 00 00 00
      01 00 00 00
    `,
  },
  inline_qos: {
    label: "Inline QoS with KeyHash + StatusInfo",
    hex: `
      00 03 00 00
      70 00 10 00  00 00 00 01 00 00 00 02 00 00 00 03 00 00 00 04
      71 00 04 00  00 00 00 01
      01 00 00 00
    `,
  },
};

function renderWidget2() {
  const ta = el("pid-hex-input");
  const out = el("pid-output");
  const status = el("pid-status");
  if (!ta || !out || !status) return;

  const text = ta.value.trim();
  if (!text) {
    out.innerHTML = `<div class="pid-empty">바이트를 입력하거나 위의 샘플 버튼을 눌러 시작하세요.</div>`;
    status.textContent = "";
    return;
  }

  let bytes;
  try {
    bytes = parseHex(text);
  } catch (e) {
    status.innerHTML = `<span class="match-verdict fail">파싱 오류</span> ${escapeHtml(e.message)}`;
    out.innerHTML = "";
    return;
  }

  let parsed;
  try {
    parsed = parseParameterList(bytes);
  } catch (e) {
    status.innerHTML = `<span class="match-verdict fail">파싱 오류</span> ${escapeHtml(e.message)}`;
    out.innerHTML = "";
    return;
  }

  status.innerHTML = `
    <span class="tag good">Encapsulation: ${escapeHtml(parsed.identName)}</span>
    <span class="tag">바이트 길이: ${bytes.length}B</span>
    <span class="tag">파라미터 수: ${parsed.params.length}</span>
  `;

  out.innerHTML = parsed.params.map(p => {
    const pidHex = `0x${p.pid.toString(16).padStart(4, "0")}`;
    const decoded = decodePidValue(p.pid, p.value, parsed.le);
    const isSentinel = p.pid === 0x0001;
    const isXtypes = p.pid === 0x0069 || p.pid === 0x0072 || p.pid === 0x0073 || p.pid === 0x0074 || p.pid === 0x0075;
    const cls = isSentinel ? "pid-sentinel" : (isXtypes ? "pid-xtypes" : "");
    return `
      <div class="pid-row ${cls}">
        <div class="pid-header">
          <span class="pid-id">${pidHex}</span>
          <span class="pid-name">${escapeHtml(p.name)}</span>
          ${isXtypes ? `<span class="tag good">XTypes</span>` : ""}
          ${isSentinel ? `<span class="tag warn">end</span>` : ""}
          <span class="pid-len">length=${p.len}</span>
        </div>
        ${isSentinel ? "" : `
          <div class="pid-bytes">${escapeHtml(hexDump(p.value))}</div>
          ${decoded ? `<div class="pid-decoded">↳ ${escapeHtml(decoded)}</div>` : ""}
        `}
      </div>
    `;
  }).join("");
}

function initWidget2() {
  const root = el("pid-inspector");
  if (!root) return;

  el("pid-hex-input")?.addEventListener("input", renderWidget2);

  root.addEventListener("click", e => {
    const btn = e.target.closest("[data-sample]");
    if (btn) {
      const sample = PID_SAMPLES[btn.dataset.sample];
      if (sample) {
        el("pid-hex-input").value = sample.hex.trim();
        renderWidget2();
      }
      return;
    }
    if (e.target.closest("[data-clear]")) {
      el("pid-hex-input").value = "";
      renderWidget2();
    }
  });

  renderWidget2();
}

// ============================================================
// Public init
// ============================================================
export function initWidgets() {
  initWidget1();
  initWidget2();
}
