export const sections = [
  {
    id: "map",
    no: "01",
    title: "DDS 계층 속 XTypes",
    html: `
      <h2>01. DDS 계층 속 XTypes</h2>
      <p class="lead">DDS를 계층으로 보면 헷갈림이 줄어듭니다. XTypes와 CDR은 DCPS API나 RTPS discovery 자체가 아니라, <strong>Topic 데이터 타입과 그 데이터의 표현 방식</strong>을 다룹니다.</p>
      <div class="diagram">
        <div class="flow">
          <div class="node"><strong>Application</strong><br /><span class="small">사용자 데이터</span></div>
          <span class="arrow">|</span>
          <div class="node"><strong>DCPS</strong><br /><span class="small">Topic / Writer / Reader</span></div>
          <span class="arrow">|</span>
          <div class="node node-group">
            <span class="group-label">XTypes</span>
            <div class="group-body">
              <div class="node"><strong>타입 모델</strong><br /><span class="small">호환성 / 진화</span></div>
              <div class="node"><strong>CDR/XCDR</strong><br /><span class="small">serialized payload</span></div>
            </div>
          </div>
          <span class="arrow">|</span>
          <div class="node"><strong>RTPS</strong><br /><span class="small">DATA / Discovery</span></div>
          <span class="arrow">|</span>
          <div class="node"><strong>UDP/IP</strong><br /><span class="small">network</span></div>
        </div>
      </div>
      <table>
        <thead><tr><th>영역</th><th>질문</th><th>대표 개념</th></tr></thead>
        <tbody>
          <tr><td>XTypes</td><td>Topic 타입이 무엇이며 호환 가능한가?</td><td>TypeObject, TypeIdentifier, Assignability</td></tr>
          <tr><td>CDR/XCDR</td><td>데이터 값을 어떤 바이트 배열로 보낼까?</td><td>alignment, encapsulation, DHEADER, EMHEADER</td></tr>
          <tr><td>DCPS</td><td>누가 누구에게 어떤 Topic을 보낼까?</td><td>DomainParticipant, Topic, DataWriter, DataReader, QoS</td></tr>
          <tr><td>RTPS</td><td>네트워크에서 어떻게 발견하고 전달할까?</td><td>SPDP, SEDP, DATA, HEARTBEAT</td></tr>
        </tbody>
      </table>

      <h3>CDR과 PL_CDR의 차이점</h3>
      <p>위 그림의 <strong>CDR/XCDR</strong> 칸은 "Topic 데이터를 네트워크로 보낼 때 어떤 바이트 모양으로 바꿀까"를 다룹니다. 여기서 자주 만나는 두 방식이 <strong>plain CDR</strong>과 <strong>PL_CDR</strong>입니다.</p>
      <p>쉽게 말하면 <strong>plain CDR</strong>은 필드 값을 약속된 순서대로 줄줄이 적는 방식이고, <strong>PL_CDR</strong>은 각 필드에 "몇 번 필드인지"와 "몇 바이트인지"를 붙여서 적는 방식입니다. 그래서 plain CDR은 작고 단순하지만 양쪽이 같은 구조를 알고 있어야 하고, PL_CDR은 조금 더 크지만 모르는 필드를 건너뛰기 쉽습니다.</p>
      <table>
        <thead><tr><th>구분</th><th>CDR (PLAIN_CDR)</th><th>PL_CDR (Parameter List CDR)</th></tr></thead>
        <tbody>
          <tr><td>기록 방식</td><td>필드 값을 선언 순서대로 바로 기록</td><td>필드마다 <code>(member id, length, value)</code> 묶음으로 기록</td></tr>
          <tr><td>읽는 방법</td><td>수신측이 "첫 번째는 id, 두 번째는 speed..."처럼 같은 순서를 알고 있어야 함</td><td>수신측이 member id를 보고 아는 필드는 읽고, 모르는 필드는 length만큼 건너뜀</td></tr>
          <tr><td>장점</td><td>헤더가 거의 없어 payload가 작고 빠름</td><td>필드 추가·삭제·순서 변경에 더 유연함</td></tr>
          <tr><td>대표 용도</td><td>일반 Topic 데이터, FINAL/APPENDABLE 타입의 기본 표현</td><td>Discovery(SPDP, SEDP) 데이터, XCDR1 MUTABLE 타입</td></tr>
        </tbody>
      </table>
      <p>핵심은 이름 그대로 <strong>PL = Parameter List</strong>입니다. PL_CDR은 데이터를 하나의 긴 구조체로만 보지 않고, 여러 개의 parameter 목록으로 봅니다. 각 parameter 앞에는 id와 length가 있으므로, 수신측은 자신이 이해하는 id만 처리하고 나머지는 length만큼 건너뛸 수 있습니다. 이 성질이 XTypes에서 <strong>MUTABLE</strong> 타입이 필드 추가·삭제·순서 변경을 버틸 수 있는 기반입니다.</p>
      <p>반대로 plain CDR은 필드마다 id와 length를 붙이지 않습니다. 그래서 payload는 더 작고 처리도 단순하지만, reader가 writer와 같은 필드 순서와 타입을 알고 있다는 전제가 필요합니다. 중간에 필드가 하나 추가되면 그 뒤 바이트를 어디서부터 어떻게 읽어야 하는지 헷갈릴 수 있습니다.</p>
      <p>Discovery 데이터가 PL_CDR을 쓰는 이유도 같습니다. SPDP·SEDP에서 주고받는 정보는 QoS, 타입 정보, vendor 확장값처럼 선택적이고 계속 늘어날 수 있는 parameter 집합입니다. 따라서 <strong>모르는 parameter는 건너뛰고 아는 parameter만 읽는 방식</strong>이 필요하고, 그래서 <code>ParticipantBuiltinTopicData</code>와 <code>Publication/Subscription BuiltinTopicData</code>가 PL_CDR ParameterList 모양으로 직렬화됩니다.</p>
      <p>실제로 어느 방식인지는 payload 맨 앞 <strong>2바이트 encapsulation 식별자</strong>로 구분됩니다. int2DDS는 표준 RTPS 식별자를 그대로 enum으로 가지고 있습니다.</p>
      <pre><code>// dds/src/serialize/cdr/mod.rs
pub enum EncodingKind {
    // XCDR1 (Legacy CDR)
    CdrBe   = 0x0000, // plain CDR, Big Endian
    CdrLe   = 0x0001, // plain CDR, Little Endian
    PlCdrBe = 0x0002, // PL_CDR Big Endian    (MUTABLE v1)
    PlCdrLe = 0x0003, // PL_CDR Little Endian (MUTABLE v1)

    // XCDR2 (Extended CDR version 2)
    PlainCdr2Be = 0x0006, PlainCdr2Le = 0x0007, // FINAL v2
    DCdr2Be     = 0x0008, DCdr2Le     = 0x0009, // APPENDABLE v2 (DHEADER)
    PlCdr2Be    = 0x000A, PlCdr2Le    = 0x000B, // MUTABLE v2 (EMHEADER)
}</code></pre>
      <p class="small">PL_CDR이 바이트로 어떻게 쌓이는지(PID·length·정렬)는 뒤의 Data Representation / SEDP 섹션에서 자세히 다룹니다.</p>
    `
  },
  {
    id: "why-xcdr",
    no: "01-A",
    title: "왜 XCDR인가",
    html: `
      <h2>01-A. 왜 XCDR이 필요한가</h2>
      <p class="lead">기존의 <strong>CDR</strong>은 "publisher와 subscriber가 똑같은 타입을 공유한다"를 전제로 합니다. 하지만 분산 시스템에서 publisher와 subscriber는 서로 다른 시점에 배포·업그레이드될 수 있으므로 타입이 조금씩 달라질 수 있습니다. 이로 인해 <strong>XCDR</strong>(Extended CDR)이 등장했고 XCDR은 이 간극을 메우기 위한 CDR 확장 규칙입니다.</p>

      <table>
        <thead><tr><th>기존 CDR의 문제</th><th>XCDR의 해법</th></tr></thead>
        <tbody>
          <tr><td>멤버를 선언 순서대로 그냥 이어 붙임 → 멤버 하나만 추가·삭제해도 그 뒤 layout이 전부 어긋남</td><td><strong>DHEADER / EMHEADER</strong> 같은 framing을 넣어 수신측이 모르는·추가된 멤버를 건너뛸 수 있게 함</td></tr>
          <tr><td>모르는 멤버를 건너뛸 길이·헤더 정보가 없음 → 수신측이 정확히 같은 타입이어야 역직렬화 가능</td><td>멤버 단위 길이 정보로 <strong>전방·후방 호환</strong> 확보 → 버전이 달라도 통신 가능</td></tr>
          <tr><td>확장성(extensibility) 개념이 없어 운영 중 타입 진화 불가</td><td><strong>FINAL / APPENDABLE / MUTABLE</strong> 확장성 종류 도입</td></tr>
          <tr><td>64-bit 타입을 항상 8-byte로 align → padding 낭비</td><td>XCDR2(PLAIN_CDR2)는 4-byte align으로 줄여 <strong>패킹 효율 ↑</strong></td></tr>
        </tbody>
      </table>

      <p>요약하면 XCDR의 목적은 <strong>타입 진화(type evolution)</strong>입니다. publisher가 오늘 쓰는 타입에 내일 필드가 하나 추가돼도, 이미 떠 있는 subscriber가 깨지지 않고 계속 매칭·통신할 수 있어야 합니다. 이런 표현 방식의 차이를 어디에 어떻게 끼워 넣을지 정리한 것이 다음 절의 <strong>XTypes 4영역</strong>입니다.</p>
    `
  },
  {
    id: "xtypes-overview",
    no: "02",
    title: "XTypes 4영역",
    html: `
      <h2>02. XTypes의 4영역 — 한눈에 보기</h2>
      <p class="lead">XTypes 스펙은 서로 관련된 <strong>네 가지</strong>를 정의합니다.</p>

      <div class="diagram">
        <div class="flow">
          <div class="node"><strong>Type System</strong><br /><span class="small">타입은 무엇인가</span></div>
          <span class="arrow">|</span>
          <div class="node"><strong>Type Representation</strong><br /><span class="small">타입을 어떻게 적나</span></div>
          <span class="arrow">|</span>
          <div class="node"><strong>Data Representation</strong><br /><span class="small">값을 어떻게 바이트로 적나</span></div>
          <span class="arrow">|</span>
          <div class="node"><strong>Language Binding</strong><br /><span class="small">프로그램이 어떻게 다루나</span></div>
        </div>
      </div>

      <table>
        <thead><tr><th>영역</th><th>답하는 질문</th><th>대표 개념</th></tr></thead>
        <tbody>
          <tr><td><strong>1) Type System</strong></td><td>DDS Topic에 어떤 타입을 쓸 수 있고, 어떻게 진화·상속·호환되나?</td><td>Primitive / Aggregated / Collection / Alias, Extensibility(Final/Appendable/Mutable), is-assignable-from</td></tr>
          <tr><td><strong>2) Type Representation</strong></td><td>타입 자체를 외부(파일/네트워크)에 어떻게 적나?</td><td>IDL · XML · XSD · <strong>TypeObject</strong>(binary, 네트워크용)</td></tr>
          <tr><td><strong>3) Data Representation</strong></td><td>값(객체)을 어떤 바이트 배열로 보내나?</td><td>XCDR1(PLAIN_CDR + PL_CDR), XCDR2(PLAIN_CDR2 + DELIMITED_CDR + PL_CDR2), XML</td></tr>
          <tr><td><strong>4) Language Binding</strong></td><td>애플리케이션이 type과 data 객체에 어떻게 접근하나?</td><td>Plain(IDL→코드 생성) / Dynamic(DynamicType + DynamicData)</td></tr>
        </tbody>
      </table>

      <h3>각 영역은 무엇을 책임지는가?</h3>
      <div class="accordion">
        <div class="acc-item open">
          <button class="acc-title">1) Type System — 추상 모델 (UML로 정의) <span>＋</span></button>
          <div class="acc-body">
            <p>DDS Topic에 쓸 수 있는 모든 타입의 <strong>추상 모델</strong>을 UML로 정의합니다. 프로그래밍 언어와 독립적이며, 나머지 3영역이 모두 이 모델을 기반으로 동작합니다.</p>
            <ul>
              <li>타입의 <strong>종류</strong>:
                <ul>
                  <li><strong>Primitive</strong> (bool/int/float/char) — 예: <code>uint32 vehicle_id;</code></li>
                  <li><strong>Aggregated</strong> (struct/union/enum/bitmask) — 예: <code>@appendable struct VehicleStatus { ... };</code></li>
                  <li><strong>Collection</strong> (array/sequence/string/map) — 예: <code>sequence&lt;float, 8&gt; lidar_distances;</code></li>
                  <li><strong>Alias</strong> (typedef) — 예: <code>typedef uint32 VehicleId;</code></li>
                </ul>
              </li>
              <li>타입의 <strong>확장성</strong>: FINAL / APPENDABLE / MUTABLE</li>
              <li>타입의 <strong>관계</strong>: evolution, single inheritance, sparse types</li>
              <li>타입의 <strong>호환성</strong>: <code>is-assignable-from</code></li>
            </ul>
            <p class="small">"이 타입은 무엇이고 어떻게 변할 수 있는가"를 정의하는 영역 — Type Representation/Data Representation/Language Binding이 모두 이 정의를 입력으로 받습니다.</p>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title">2) Type Representation — 타입을 외부에 적는 방법 <span>＋</span></button>
          <div class="acc-body">
            <p>Type System으로 정의된 타입을 파일이나 네트워크에 적기 위한 표현 방식입니다. 4가지가 정의되어 있고, 모두 같은 Type System을 표현하므로 서로 변환 가능합니다.</p>
            <table>
              <thead><tr><th>표현</th><th>형식</th><th>용도</th></tr></thead>
              <tbody>
                <tr><td><strong>IDL</strong></td><td>text</td><td>사람이 쓰는 source-of-truth</td></tr>
                <tr><td><strong>XML (int2dds 미구현)</strong></td><td>text</td><td>tool 친화적, XSD로 검증 가능</td></tr>
                <tr><td><strong>XSD (int2dds 미구현)</strong></td><td>text</td><td>web service schema 재사용</td></tr>
                <tr><td><strong>TypeObject</strong></td><td>binary</td><td>네트워크 전송용 — discovery에 실림</td></tr>
              </tbody>
            </table>
            <p class="small">int2DDS는 IDL/XML/XSD를 사용자가 직접 쓰지는 않고, Rust struct + <code>#[derive(DdsType)]</code>로 작성한 뒤 컴파일 타임에 <strong>TypeObject</strong>로 변환합니다.</p>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title">3) Data Representation — 값을 바이트로 적는 방법 <span>＋</span></button>
          <div class="acc-body">
            <p>실제 sample 값(객체)을 네트워크에 보내거나 파일에 저장하기 위해 바이트 배열로 직렬화하는 방식입니다. 흔히 "data serialization" 또는 "data marshaling"이라고 부릅니다.</p>
            <ul>
              <li><strong>XCDR1</strong>: PLAIN_CDR(FINAL/APPENDABLE) + PL_CDR(MUTABLE). 기존 CDR 호환.</li>
              <li><strong>XCDR2</strong>: PLAIN_CDR2 + DELIMITED_CDR(APPENDABLE에 DHEADER) + PL_CDR2(MUTABLE에 EMHEADER). XTypes 1.2+ 권장.</li>
              <li><strong>XML data</strong>: 사람이 읽기 좋지만 사이즈 10~20배. optional profile.</li>
            </ul>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title">4) Language Binding — 프로그램이 다루는 방법 <span>＋</span></button>
          <div class="acc-body">
            <p>애플리케이션이 type 객체와 data 객체에 어떻게 접근하는지를 정의합니다.</p>
            <ul>
              <li><strong>Plain Language Binding</strong>: IDL → C/C++/Java/Rust 타입으로 컴파일 타임 코드 생성. 자연스럽고 빠르지만 타입 변경 시 재컴파일 필요.</li>
              <li><strong>Dynamic Language Binding</strong>: 모든 타입을 <code>DynamicType</code>/<code>DynamicData</code> 단일 컨테이너로. 컴파일 타임 타입 지식이 없어도 동작 — discovery로 받은 TypeObject만으로 reader/writer를 구성할 수 있음.</li>
            </ul>
          </div>
        </div>
      </div>
    `
  },
  {
    id: "typesystem",
    no: "03",
    title: "Type System",
    html: `
      <h2>03. Type System</h2>
      <p class="lead">Type System은 XTypes를 구성하는 네 영역(Type System / Type Representation / Data Representation / Language Binding) 중 가장 위에 있는 추상 모델입니다. <strong>DDS Topic에 어떤 타입을 쓸 수 있고, 그 타입이 어떻게 진화·상속·호환될 수 있는지</strong>를 프로그래밍 언어와 독립적인 UML로 정의합니다. 나머지 세 영역은 이 모델을 외부 표현·바이트 인코딩·언어 객체로 풀어낸 것입니다.</p>

      <div class="diagram">
        <div class="flow" style="justify-content: center;">
          <div class="node node-group">
            <span class="group-label">Type System · 추상 모델</span>
            <div class="group-body">
              <div class="node"><strong>IDL</strong><br /><span class="small">텍스트 · 개발자 입력</span></div>
              <div class="node"><strong>TypeObject</strong><br /><span class="small">바이너리 · 네트워크 전송</span></div>
              <div class="node"><strong>DynamicType</strong><br /><span class="small">런타임 · 동적 접근</span></div>
            </div>
          </div>
        </div>
      </div>

      <div class="accordion">
        <div class="acc-item open">
          <button class="acc-title">Type System이 답하는 4가지 질문 <span>＋</span></button>
          <div class="acc-body">
            <table>
              <thead><tr><th>질문</th><th>대답</th><th>대표 개념</th></thead>
              <tbody>
                <tr><td>어떤 타입을 쓸 수 있나?</td><td>Type의 종류를 정의</td><td>Primitive / Aggregated / Collection / Alias</td></tr>
                <tr><td>나중에 바꿔도 되나?</td><td>Type의 확장성을 정의</td><td>Final / Appendable / Mutable</td></tr>
                <tr><td>어떻게 진화·상속되나?</td><td>Type의 관계를 정의</td><td>Evolution / Single Inheritance / Sparse types</td></tr>
                <tr><td>서로 통신해도 되나?</td><td>Type의 호환성을 정의</td><td>is-assignable-from</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title">1) Type의 종류 — 4가지 카테고리 <span>＋</span></button>
          <div class="acc-body">
            <p>Type System은 C/C++/Java/C# 같은 언어의 기본 타입과 IDL/XDR 등 분산 컴퓨팅 데이터 정의 언어의 타입을 모두 포괄하도록 설계되었습니다.</p>

            <div class="tabs" data-tabs>
        <div class="tab-buttons">
          <button class="tab-button active">Primitive</button>
          <button class="tab-button">Aggregated</button>
          <button class="tab-button">Collection</button>
          <button class="tab-button">Alias</button>
        </div>

        <div class="tab-panel active">
          <h4>Primitive Type — 단일 값</h4>
          <ul>
            <li>Boolean, Byte</li>
            <li>정수: int8 / int16 / int32 / int64, uint8 / uint16 / uint32 / uint64</li>
            <li>실수: float32(single), float64(double), float128(quad)</li>
            <li>문자: char8(single-byte), char16(wide)</li>
            <li>문자열은 별도 Collection으로 분류 (string8 / string16, bounded / unbounded)</li>
          </ul>
          <p>int2DDS는 <code>dds/src/xtypes/type_object.rs</code>의 <code>TypeIdentifier</code> enum에서 모든 primitive를 그대로 가지고 있습니다.</p>
          <pre><code>// dds/src/xtypes/type_object.rs
pub enum TypeIdentifier {
    None, Boolean, Byte,
    Int8, Int16, Int32, Int64,
    Uint8, Uint16, Uint32, Uint64,
    Float32, Float64, Float128,
    Char8, Char16,
    // ...
}</code></pre>
        </div>

        <div class="tab-panel">
          <h4>Aggregated Type — 다른 타입을 묶은 타입</h4>
          <ul>
            <li><strong>Structure</strong>: 이름 있는 필드의 모음. 단일 상속(single inheritance) 지원</li>
            <li><strong>Union</strong>: discriminator 값에 따라 활성 멤버가 정해지는 타입</li>
            <li><strong>Enum</strong>: 이름 있는 정수 상수의 집합</li>
            <li><strong>Bitmask</strong>: bit position 기반 flag 집합 (XTypes 1.2부터)</li>
            <li><strong>Bitset</strong>: 비트 단위로 packing된 필드 집합</li>
          </ul>
          <p>int2DDS의 <code>CompleteStructType</code> / <code>CompleteUnionType</code> / <code>CompleteEnumeratedType</code> / <code>CompleteBitmaskType</code> / <code>CompleteBitsetType</code>이 각각 대응합니다.</p>
        </div>

        <div class="tab-panel">
          <h4>Collection Type — 여러 값을 묶는 타입</h4>
          <ul>
            <li><strong>Array</strong>: 고정 길이. 1차원 / 다차원</li>
            <li><strong>Sequence</strong>: 가변 길이. bound가 있을 수도, 없을 수도 있음</li>
            <li><strong>String</strong>: single-byte / wide character, bounded / unbounded</li>
            <li><strong>Map</strong>: key/value 가변 길이 (XTypes 1.2 신설)</li>
          </ul>
          <p>int2DDS는 bound 크기에 따라 small/large variant로 나눠서 표현합니다 — 같은 sequence라도 <code>bound &lt;= 255</code>면 <code>PlainSequenceSmall</code>(bound가 <code>u8</code>), 그 이상이면 <code>PlainSequenceLarge</code>(bound가 <code>u32</code>).</p>
          <pre><code>TypeIdentifier::PlainSequenceLarge {
  header: PlainCollectionHeader,
  bound: u32,
  element_identifier: Box&lt;TypeIdentifier&gt;,
}</code></pre>
        </div>

        <div class="tab-panel">
          <h4>Alias Type — 다른 타입의 별칭</h4>
          <p>IDL의 <code>typedef</code>에 대응합니다. 원본 타입과 의미는 같지만 이름이 다릅니다. 호환성 검사 단계에서는 alias를 풀어서(원본으로 환원해서) 비교합니다.</p>
          <pre><code>typedef sequence&lt;float, 8&gt; SensorReadings;</code></pre>
          <p>int2DDS는 <code>MinimalAliasType</code> / <code>CompleteAliasType</code>으로 별도의 TypeObject 종류를 가집니다.</p>
        </div>
      </div>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title">2) Type의 확장성 — Final / Appendable / Mutable <span>＋</span></button>
          <div class="acc-body">
            <p>Extensibility는 <strong>"이 타입이 앞으로 어떻게 변경될 수 있는가?"</strong>를 타입 메타데이터로 못 박는 속성입니다. int2DDS는 16-bit <code>TypeFlag</code>의 하위 2비트에 이 값을 저장합니다 — Type System 차원에서 모든 aggregated 타입은 extensibility를 반드시 가집니다.</p>
            <pre><code>// dds/src/xtypes/type_object.rs
pub enum ExtensibilityKind {
    Final = 0,
    Appendable = 1,  // default
    Mutable = 2,
}

pub struct TypeFlag(pub u16);  // 하위 2비트 = extensibility, 나머지 비트 = IS_NESTED 등</code></pre>
            <p class="small">각 extensibility가 실제 wire 위에 어떻게 그려지는지(필드 header, padding, skip 경계)는 06-C / 06-D 절에서 다룹니다. 여기서는 "Type System이 타입마다 이 정보를 정식 메타데이터로 가진다"는 점만 짚습니다.</p>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title">3) Type의 관계 — Evolution &amp; Single Inheritance &amp; Sparse <span>＋</span></button>
          <div class="acc-body">
            <h4>Evolution 예시: VehicleLocationType (7.2.1.1)</h4>
            <h5>Initial Version</h5>
            <pre><code>struct VehicleLocationType {
  float latitude;
  float longitude;
};</code></pre>
            <h5>New Version (필드 4개 추가)</h5>
            <pre><code>struct VehicleLocationType {
  float latitude;
  float longitude;
  float latitude_error_estimate;   // added
  float longitude_error_estimate;  // added
  float direction;                 // added
  float speed;                     // added
};</code></pre>
            <p><strong>핵심</strong>: 한쪽이 v1, 다른쪽이 v2여도 시스템은 동작해야 합니다.</p>
            <ul>
              <li><strong>v1 Writer → v2 Reader</strong>: v2 Reader는 추가 필드에 대해 default 값을 받거나, "그 필드는 없었다"는 정보를 받습니다.</li>
              <li><strong>v2 Writer → v1 Reader</strong>: v1 Reader는 자기가 모르는 필드가 strip out된 데이터를 받습니다.</li>
            </ul>
            <p>이게 작동하려면 (1) 타입이 명시적으로 evolution 가능한 형태(=Appendable 또는 Mutable)로 태그되어 있어야 하고, (2) 변경이 스펙이 허용하는 transformation 집합 안에 있어야 합니다. 허용 transformation 전체 목록은 스펙 7.2.4에 있습니다.</p>

            <h4>Single Inheritance</h4>
            <p>struct는 다른 struct 하나로부터 상속받을 수 있습니다. 부모 멤버는 자식 멤버 앞에 옵니다. <em>다중 상속은 없음</em> — Type System은 의도적으로 단일 상속만 허용합니다.</p>
            <pre><code>struct Location {
  float latitude;
  float longitude;
};

struct VehicleLocation : Location {
  float speed;
};</code></pre>

            <h4>Sparse Type</h4>
            <p>일반 struct는 "모든 필드가 반드시 값을 가진다"고 가정하지만, XTypes는 <strong>샘플마다 일부 멤버 값이 생략될 수 있는 sparse type</strong>을 도입했습니다. Mutable 구조체에서 EMHEADER가 빠진 멤버나, "없을 수 있음"으로 표시된 멤버가 이에 해당합니다 (관련 IDL annotation은 <strong>04장</strong> 참조).</p>
            <p>int2DDS의 <code>MemberFlag</code>는 <code>IS_OPTIONAL</code> / <code>IS_KEY</code> / <code>IS_MUST_UNDERSTAND</code> / <code>IS_EXTERNAL</code> / <code>IS_DEFAULT</code> 비트로 이 정보를 표현합니다.</p>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title">4) Type의 호환성 — is-assignable-from <span>＋</span></button>
          <div class="acc-body">
            <p>호환성 검사는 <strong>"Writer가 발행한 타입의 값을 Reader 타입의 값으로 받을 수 있는가?"</strong>를 묻는 함수입니다. 이게 endpoint matching의 사전 조건이 됩니다 — 호환되지 않으면 매칭 자체가 일어나지 않습니다.</p>

            <table>
        <thead><tr><th>검사 항목</th><th>내용</th></tr></thead>
        <tbody>
          <tr><td>Kind 일치</td><td>struct vs enum처럼 종류 자체가 다르면 비호환</td></tr>
          <tr><td>Extensibility 일치</td><td>한쪽이 Final, 다른쪽이 Mutable이면 비호환</td></tr>
          <tr><td>Required member 존재</td><td>Reader가 required로 요구하는 member ID가 Writer에 없으면 비호환</td></tr>
          <tr><td>Member 타입 호환</td><td>매칭된 member의 타입도 재귀적으로 assignable해야 함</td></tr>
          <tr><td>Bound 범위</td><td>Writer의 string/sequence bound가 Reader의 bound보다 크면 안 됨</td></tr>
          <tr><td>Key 일치</td><td>키 멤버 구성이 양쪽에서 같아야 함</td></tr>
          <tr><td>Type widening</td><td>모드에 따라 Writer에만 있는 추가 멤버를 허용/거부</td></tr>
        </tbody>
      </table>

      <p>int2DDS는 <code>dds/src/xtypes/type_compatibility.rs</code>의 <code>check_structural_compatibility(...)</code>에서 이 검사를 수행하고, 실패 사유를 다음과 같이 분류합니다.</p>
      <pre><code>// dds/src/xtypes/type_compatibility.rs
pub enum TypeCompatibilityError {
    HashMismatch { writer_hash, reader_hash },          // DisallowTypeCoercion
    IncompatibleKind { writer, reader },
    MissingRequiredMember { member_name, member_id },
    MemberTypeMismatch { member_name, writer_type, reader_type },
    SequenceBoundExceeded { member_name, writer_bound, reader_bound },
    StringBoundExceeded   { member_name, writer_bound, reader_bound },
    TypeWideningNotAllowed { extra_members },
    KeyMemberMismatch     { member_name },
    ExtensibilityMismatch { writer, reader },
    TypeIdentifierRequired,
    TypeObjectRequired,
}</code></pre>

      <p>검사 모드는 <code>TypeConsistencyEnforcementQosPolicy.kind</code>로 결정됩니다.</p>
      <ul>
        <li><strong>DisallowTypeCoercion</strong> — TypeIdentifier hash가 완전히 같아야만 OK. Minimal Network Interoperability Profile의 기본.</li>
        <li><strong>AllowTypeCoercion</strong> — TypeObject까지 받아서 위 표의 항목을 하나씩 확인. Basic Network Interoperability Profile (TypeLookup 필요).</li>
      </ul>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title">스펙이 정의한 Type System의 위치 (7.2 ~ 7.2.4 매핑) <span>＋</span></button>
          <div class="acc-body">
            <table>
              <thead><tr><th>스펙 절</th><th>다루는 내용</th><th>본 절에서의 위치</th></tr></thead>
              <tbody>
                <tr><td>7.2.2 Type System Model</td><td>UML로 정의된 추상 타입 모델</td><td>"4가지 카테고리"</td></tr>
                <tr><td>7.2.3 Type Extensibility and Mutability</td><td>Final / Appendable / Mutable 프레임워크</td><td>"확장성" 절</td></tr>
                <tr><td>7.2.4 Type Compatibility</td><td>is-assignable-from 규칙</td><td>"호환성" 절</td></tr>
                <tr><td>7.2.1.1 ~ 7.2.1.3</td><td>Evolution / Inheritance / Sparse — 비공식 설명</td><td>"관계" 절</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="callout good">
        <strong>Type System은 XTypes의 머리(head)입니다.</strong>
        <ul>
          <li>아래의 <strong>Type Representation</strong>(IDL/XML/XSD/TypeObject)은 이 모델을 외부에 적는 방법이고,</li>
          <li>그 아래의 <strong>Data Representation</strong>(XCDR1/XCDR2/XML)은 값을 바이트로 적는 방법이고,</li>
          <li>맨 아래의 <strong>Language Binding</strong>(Plain/Dynamic)은 프로그램이 그것을 다루는 방법입니다.</li>
        </ul>
        Type System이 "타입은 무엇이고, 진화할 수 있고, 호환된다"고 정의해 두었기 때문에, 나머지 세 영역이 일관되게 작동할 수 있습니다.
      </div>

      <h3>한 IDL로 요약</h3>
      <pre><code>@appendable
struct VehicleStatus {
  @key uint32 vehicle_id;
  string&lt;32&gt; name;
  float speed;
  float battery;
};</code></pre>
      <p class="small">이 한 줄짜리 IDL 안에 Type의 종류(struct, primitive, bounded string), 확장성(<code>@appendable</code>), 키 관계(<code>@key</code>), bound 정보(<code>&lt;32&gt;</code>)가 모두 들어있습니다. 이 정보 전체가 05-A 절에서 다룰 <strong>TypeObject</strong>로 바이너리 인코딩되어 discovery(SEDP)에 실립니다.</p>
    `
  },
  {
    id: "typerep",
    no: "04",
    title: "Type Representation",
    html: `
      <h2>04. Type Representation — 타입을 외부에 적는 4가지 방법</h2>
      <p class="lead">Type System으로 정의된 타입을 파일이나 네트워크에 어떻게 적을지에 대한 영역입니다. 4가지 표현이 정의되어 있고, 모두 같은 Type System을 표현하기 때문에 서로 변환 가능합니다.</p>

      <table>
        <thead><tr><th>표현</th><th>형식</th><th>주요 용도</th><th>장점</th><th>단점</th></tr></thead>
        <tbody>
          <tr><td><strong>IDL</strong></td><td>text</td><td>사람이 쓰는 source-of-truth</td><td>익숙함, 컴팩트, 언어 매핑 표준 존재</td><td>파서 복잡, 신규 개념(map, key 등)에 annotation 확장 필요</td></tr>
          <tr><td><strong>XML</strong> (int2DDS 미구현)</td><td>text</td><td>tool 친화적</td><td>XSD로 syntax 검증 가능, 표준 XML 파서 활용</td><td>XML overhead, 사람이 직접 쓰기엔 verbose</td></tr>
          <tr><td><strong>XSD</strong> (int2DDS 미구현)</td><td>text</td><td>web service schema 재사용</td><td>WSDL 등과 통합 가능</td><td>매우 verbose, type system 개념을 직접 표현하기 어려움</td></tr>
          <tr><td><strong>TypeObject</strong></td><td>binary</td><td>네트워크 전송 (discovery)</td><td>가장 컴팩트, vendor-neutral byte stream</td><td>사람이 읽기 어려움 (binary)</td></tr>
        </tbody>
      </table>

      <h3>네트워크에 흐르는 것은 무엇인가</h3>
      <p>DDS endpoint들이 서로 같은 타입을 쓰는지 확인하려면 discovery 시점에 타입 정보를 교환해야 합니다. 이때 사용되는 것이 <strong>TypeObject</strong>(와 그 hash인 <strong>TypeIdentifier</strong>)입니다. IDL/XML/XSD는 사람이 작성하는 표현이고, 미들웨어가 실제로 주고받는 것은 binary TypeObject입니다.</p>

      <div class="diagram"><div class="flow">
        <div class="node"><strong>IDL/XML</strong><br /><span class="small">사람이 작성</span></div>
        <span class="arrow">→</span>
        <div class="node"><strong>컴파일 타임</strong><br /><span class="small">code-gen + TypeObject 추출</span></div>
        <span class="arrow">→</span>
        <div class="node"><strong>TypeObject (binary)</strong><br /><span class="small">discovery payload</span></div>
      </div></div>

      <h3>각 표현에서 같은 타입은 어떻게 보이나</h3>
      <div class="tabs" data-tabs>
        <div class="tab-buttons">
          <button class="tab-button active">IDL</button>
          <button class="tab-button">XML</button>
          <button class="tab-button">XSD</button>
          <button class="tab-button">TypeObject</button>
        </div>

        <div class="tab-panel active">
          <h4>IDL Type Representation</h4>
          <p>OMG IDL의 Extensible DDS Profile을 사용하며, XTypes 개념을 표현하기 위한 annotation들이 추가됩니다.</p>
          <pre><code>#pragma dds_xtopics begin 1.3

@mutable
struct Sensor {
  @id(10) @key long sensor_id;
  @id(20) @optional float temperature;
  @id(30) string&lt;32&gt; name;
};

#pragma dds_xtopics end 1.3</code></pre>
          <p>위 예제에 보이는 <code>@id</code>·<code>@key</code>·<code>@optional</code>·<code>@mutable</code> 외에도 XTypes가 IDL에 추가한 annotation이 다수 있습니다. 전체 목록과 각각의 의미·적용 범위·wire 영향은 아래 <strong>표준 IDL Annotation 종류</strong>에 펼쳐 정리했습니다.</p>
        </div>

        <div class="tab-panel">
          <h4>XML Type Representation</h4>
          <pre><code>&lt;types&gt;
  &lt;module name="Sensors"&gt;
    &lt;struct name="Sensor" extensibility="mutable"&gt;
      &lt;member name="sensor_id"  type="int32" id="10" key="true"/&gt;
      &lt;member name="temperature" type="float32" id="20" optional="true"/&gt;
      &lt;member name="name" type="string" stringMaxLength="32" id="30"/&gt;
    &lt;/struct&gt;
  &lt;/module&gt;
&lt;/types&gt;</code></pre>
          <p class="small">RTI Connext admin tool 등이 사용. int2DDS 미구현.</p>
        </div>

        <div class="tab-panel">
          <h4>XSD Type Representation</h4>
          <pre><code>&lt;xsd:complexType name="Sensor"&gt;
  &lt;xsd:annotation&gt;
    &lt;xsd:appinfo&gt;
      &lt;dds:struct extensibility="mutable"/&gt;
    &lt;/xsd:appinfo&gt;
  &lt;/xsd:annotation&gt;
  &lt;xsd:sequence&gt;
    &lt;xsd:element name="sensor_id" type="xsd:int"/&gt;
    &lt;xsd:element name="temperature" type="xsd:float" minOccurs="0"/&gt;
  &lt;/xsd:sequence&gt;
&lt;/xsd:complexType&gt;</code></pre>
          <p class="small">WSDL 등 외부 schema와 공유할 때 유용. int2DDS 미구현.</p>
        </div>

        <div class="tab-panel">
          <h4>TypeObject (binary)</h4>
          <p>네트워크 전송에 최적화된 binary 표현. <code>TypeIdentifier</code>(hash)와 <code>TypeObject</code>(상세) 두 단계로 구성됩니다.</p>
          <div class="bytes">
            <span class="byte meta">EquivalenceKind (EK_MINIMAL/EK_COMPLETE)</span>
            <span class="byte data">type_detail (members, IDs, flags, annotations)</span>
          </div>
          <ul>
            <li><strong>Plain types</strong> (primitive, plain collection): TypeIdentifier만으로 완전히 식별 (TypeObject 없음)</li>
            <li><strong>Non-Plain types</strong>: TypeIdentifier(hash) + TypeObject(상세) 두 단계 — discovery는 TypeIdentifier를 보내고, 필요하면 TypeLookup으로 TypeObject를 요청</li>
            <li>vendor-neutral byte stream을 위해 <strong>Little Endian 강제 + 정렬된 멤버 순서</strong>로 직렬화 (7.3.4.5)</li>
          </ul>
          <p>자세한 binary 구조는 <strong>05-A</strong>에서, int2DDS가 이를 어떻게 만들어 전달하는지는 <strong>05-B</strong>에서 다룹니다.</p>
        </div>
      </div>

      <h3>표준 IDL Annotation 종류</h3>
      <p>XTypes 1.3이 IDL에 추가/재정의한 주요 annotation입니다. 적용 범위는 <em>type 레벨</em>(struct 위)인지 <em>member 레벨</em>(필드 위)인지를 표시했습니다. 각 항목을 펼치면 의미, 적용 위치, IDL 예제, wire 영향을 확인할 수 있습니다.</p>

      <h4>A. Member 식별 (Member ID)</h4>
      <div class="accordion">
        <div class="acc-item">
          <button class="acc-title acc-title--anno"><span class="acc-head"><code>@id(N)</code></span><span class="acc-desc">— 멤버에 32-bit ID 명시</span><span class="acc-meta"><span class="tag">member</span><span class="acc-caret">＋</span></span></button>
          <div class="acc-body">
            <p>멤버의 <strong>member_id</strong>를 정수 N으로 직접 부여합니다. 이 ID가 wire의 EMHEADER, TypeObject의 member identity, 호환성 비교의 기준이 됩니다. 멤버 이름이나 선언 순서를 바꿔도 ID가 같으면 같은 멤버로 인식됩니다.</p>
            <pre><code>struct Sensor {
  @id(10) long sensor_id;
  @id(20) float temperature;
};</code></pre>
            <p class="small">권장 범위는 0~0x0FFFFFFF. 0xF0000000 이상은 reserved.</p>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title acc-title--anno"><span class="acc-head"><code>@hashid("name")</code></span><span class="acc-desc">— 문자열 해시로 ID 부여</span><span class="acc-meta"><span class="tag">member</span><span class="acc-caret">＋</span></span></button>
          <div class="acc-body">
            <p>괄호 안 문자열(생략 시 멤버 이름)을 MD5 해시하고 앞 4바이트를 member_id로 사용합니다. 멤버 이름이 바뀌어도 ID 안정성을 유지하고 싶을 때, 또는 IDL 필드명과 wire ID를 분리하고 싶을 때 사용합니다.</p>
            <pre><code>struct Event {
  @hashid("ts") long long timestamp;   // id = MD5("ts")[0..4]
  @hashid       string message;        // id = MD5("message")[0..4]
};</code></pre>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title acc-title--anno"><span class="acc-head"><code>@autoid(SEQUENTIAL | HASH)</code></span><span class="acc-desc">— type 전체 ID 자동 부여</span><span class="acc-meta"><span class="tag">type</span><span class="acc-caret">＋</span></span></button>
          <div class="acc-body">
            <p>struct 위에 한 번 붙이면 모든 멤버에 일괄로 ID 정책이 적용됩니다. <code>SEQUENTIAL</code>은 0,1,2…로 순차, <code>HASH</code>는 각 멤버 이름의 MD5 앞 4바이트. 개별 멤버에 <code>@id</code>/<code>@hashid</code>가 있으면 그쪽이 우선합니다.</p>
            <pre><code>@autoid(HASH)
struct Telemetry {
  long sensor_id;     // id = MD5("sensor_id")[0..4]
  float value;        // id = MD5("value")[0..4]
};</code></pre>
          </div>
        </div>
      </div>

      <h4>B. Key · Optionality · 멤버 속성</h4>
      <div class="accordion">
        <div class="acc-item">
          <button class="acc-title acc-title--anno"><span class="acc-head"><code>@key</code></span><span class="acc-desc">— DDS instance key 표시</span><span class="acc-meta"><span class="tag">member</span><span class="acc-caret">＋</span></span></button>
          <div class="acc-body">
            <p>해당 멤버가 DDS topic의 instance를 구별하는 키임을 표시합니다. 여러 멤버에 붙일 수 있으며 모두 합쳐 instance handle을 계산합니다. 키가 하나도 없으면 single-instance topic이 됩니다.</p>
            <pre><code>struct Vehicle {
  @key long  vehicle_id;     // 키
  @key short fleet_id;       // 복합 키
  float speed;
};</code></pre>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title acc-title--anno"><span class="acc-head"><code>@optional</code></span><span class="acc-desc">— 멤버 값이 샘플마다 생략 가능</span><span class="acc-meta"><span class="tag">member</span><span class="acc-caret">＋</span></span></button>
          <div class="acc-body">
            <p>해당 멤버가 <strong>샘플마다 있을 수도, 없을 수도</strong> 있음을 선언합니다. "0이 들어있음"과 "값이 없음"이 의미적으로 다른 경우 반드시 필요합니다 — 일반 멤버는 누락 시 기본값(0/"")으로 채워져 두 경우를 구분할 수 없습니다.</p>
            <pre><code>struct Reading {
  @id(10) @key long      sensor_id;
  @id(20) @optional float temperature;   // 측정 실패 시 absent
};</code></pre>
            <ul>
              <li><strong>Wire (XCDR2):</strong> 멤버 앞에 1바이트 presence flag (<code>0x00</code>=absent, <code>0x01</code>=present). present일 때만 값이 따라옴.</li>
              <li><strong>Mutable 안에서는</strong> 그냥 EMHEADER가 빠지는 것으로 absent를 표현.</li>
              <li><strong>Language binding:</strong> C++ <code>std::optional&lt;T&gt;</code>, Rust <code>Option&lt;T&gt;</code>로 매핑.</li>
              <li><strong>호환성:</strong> Writer <code>@optional</code> → Reader required는 비호환 (Writer가 생략하면 Reader에 필수값이 없음).</li>
            </ul>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title acc-title--anno"><span class="acc-head"><code>@must_understand</code></span><span class="acc-desc">— 모르면 sample discard</span><span class="acc-meta"><span class="tag">member</span><span class="acc-caret">＋</span></span></button>
          <div class="acc-body">
            <p>Mutable type에서 Reader가 <strong>모르는 member_id</strong>를 만났을 때의 정책을 강제합니다. <code>@must_understand</code>가 붙은 멤버가 들어오면 Reader는 그 sample 전체를 <strong>discard</strong> 해야 합니다 (기본은 silently skip).</p>
            <p>안전 임계(예: <code>safety_override</code>)나 보안 관련 필드에 사용. 모든 <code>@key</code> 멤버는 자동으로 must_understand로 간주됩니다.</p>
            <pre><code>@mutable
struct Brake {
  @id(1) @key long unit_id;
  @id(2) @must_understand boolean emergency;
};</code></pre>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title acc-title--anno"><span class="acc-head"><code>@external</code></span><span class="acc-desc">— 별도 힙에 저장 (indirection)</span><span class="acc-meta"><span class="tag">member</span><span class="acc-caret">＋</span></span></button>
          <div class="acc-body">
            <p>멤버를 <strong>포인터로 간접 참조</strong>하라는 힌트입니다. wire 표현은 동일하지만 language binding에서 smart pointer(C++ <code>shared_ptr</code>)/Rust <code>Box</code>로 매핑되어 (1) 큰 멤버를 inline 저장하지 않거나 (2) 재귀 자료구조를 표현할 때 사용합니다.</p>
            <pre><code>struct Node {
  long value;
  @external Node next;   // 재귀: indirection 필수
};</code></pre>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title acc-title--anno"><span class="acc-head"><code>@default(...)</code></span><span class="acc-desc">— 멤버 누락 시 기본값</span><span class="acc-meta"><span class="tag">member</span><span class="acc-caret">＋</span></span></button>
          <div class="acc-body">
            <p>샘플에 해당 멤버 값이 없을 때(예: 호환성 변환 후 source에 그 ID가 없을 때) 채워질 값을 명시합니다. 지정하지 않으면 type별 zero-value(0, "", FALSE) 사용.</p>
            <pre><code>struct Cfg {
  @id(10) @default(60) long timeout_sec;
  @id(20) @default("auto") string&lt;16&gt; mode;
};</code></pre>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title acc-title--anno"><span class="acc-head"><code>@non_serialized</code></span><span class="acc-desc">— wire에 포함하지 않음</span><span class="acc-meta"><span class="tag">member</span><span class="acc-caret">＋</span></span></button>
          <div class="acc-body">
            <p>해당 멤버는 직렬화 대상에서 제외되며 wire에 나타나지 않습니다. local 캐시·파생 값·디버그 핸들 등 송수신할 필요 없는 필드에 사용합니다.</p>
            <pre><code>struct Frame {
  long id;
  @non_serialized long local_seq;   // wire에 안 나감
};</code></pre>
          </div>
        </div>
      </div>

      <h4>C. Type Extensibility</h4>
      <div class="accordion">
        <div class="acc-item">
          <button class="acc-title acc-title--anno"><span class="acc-head"><code>@final</code></span><span class="acc-desc">— 멤버 추가/삭제/재정렬 모두 금지</span><span class="acc-meta"><span class="tag">type</span><span class="acc-caret">＋</span></span></button>
          <div class="acc-body">
            <p>type을 동결합니다. 호환되는 변경은 <strong>없음</strong>. wire 형식은 가장 단순(헤더 없음) — 멤버를 IDL 순서대로 그대로 직렬화. 변경하려면 새 타입 이름이 필요합니다.</p>
            <pre><code>@final
struct PoseV1 {
  float x; float y; float z;
};</code></pre>
            <p class="small">※ <code>@final</code> / <code>@appendable</code> / <code>@mutable</code> 세 키워드는 모두 <code>@extensibility(FINAL | APPENDABLE | MUTABLE)</code>의 단축형입니다.</p>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title acc-title--anno"><span class="acc-head"><code>@appendable</code></span><span class="acc-desc">— trailing 멤버 추가만 허용</span><span class="acc-meta"><span class="tag">type</span><span class="acc-caret">＋</span></span></button>
          <div class="acc-body">
            <p>기존 멤버 뒤에 새 멤버를 <strong>추가</strong>하는 것만 허용. 삭제·재정렬·타입 변경은 불가. XTypes 기본 extensibility입니다(명시 안 하면 appendable).</p>
            <p><strong>Wire:</strong> 전체 길이를 나타내는 <code>DHEADER</code> (4바이트)가 앞에 붙어 Reader가 모르는 trailing 부분을 skip 할 수 있도록 합니다.</p>
            <pre><code>@appendable
struct Sample {
  long id;
  float value;
  // v2에서 timestamp 추가 가능 (trailing only)
};</code></pre>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title acc-title--anno"><span class="acc-head"><code>@mutable</code></span><span class="acc-desc">— 추가/삭제/재정렬 자유</span><span class="acc-meta"><span class="tag">type</span><span class="acc-caret">＋</span></span></button>
          <div class="acc-body">
            <p>가장 유연. member_id 기준으로 호환성을 판단하므로 멤버 순서 변경, 중간 삭제, 신규 추가 모두 가능. 대신 wire 비용이 가장 큼.</p>
            <p><strong>Wire:</strong> <code>DHEADER</code> + 각 멤버마다 <code>EMHEADER</code>(member_id, length, flags 포함). 누락된 멤버는 EMHEADER 자체가 없음(=absent).</p>
            <pre><code>@mutable
struct DeviceState {
  @id(10) long  state;
  @id(20) float temperature;
  @id(30) string&lt;64&gt; note;
};</code></pre>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title acc-title--anno"><span class="acc-head"><code>@nested</code></span><span class="acc-desc">— top-level topic으로 쓰지 못하게 표시</span><span class="acc-meta"><span class="tag">type</span><span class="acc-caret">＋</span></span></button>
          <div class="acc-body">
            <p>이 type은 다른 struct의 멤버로만 쓰이고, 그 자체로 DDS topic이 될 수 없도록 표시합니다. tool이 topic 후보 목록을 만들 때 제외하는 용도.</p>
            <pre><code>@nested
struct GpsFix { double lat; double lon; };

struct Vehicle {
  @key long id;
  GpsFix gps;   // OK
};</code></pre>
          </div>
        </div>
      </div>

      <h4>D. Type Tuning</h4>
      <div class="accordion">
        <div class="acc-item">
          <button class="acc-title acc-title--anno"><span class="acc-head"><code>@bit_bound(N)</code></span><span class="acc-desc">— enum/bitmask 비트 폭 명시</span><span class="acc-meta"><span class="tag">type</span><span class="acc-caret">＋</span></span></button>
          <div class="acc-body">
            <p>enum이나 bitmask의 wire 폭을 N비트(8/16/32/64)로 고정합니다. 기본은 32-bit. 작은 값 도메인을 좁은 폭으로 직렬화해서 wire 크기를 줄일 때 사용.</p>
            <pre><code>@bit_bound(8)
enum Severity { INFO, WARN, ERROR };   // 1바이트로 직렬화</code></pre>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title acc-title--anno"><span class="acc-head"><code>@try_construct(USE_DEFAULT | TRIM | DISCARD)</code></span><span class="acc-meta"><span class="tag">member</span><span class="acc-caret">＋</span></span></button>
          <div class="acc-body">
            <p>Reader가 받은 값이 자기 타입에 안 맞을 때(예: bound 초과 문자열, enum 정의 외 값)의 대응 정책. 기본은 <code>DISCARD</code> — sample 전체 폐기.</p>
            <ul>
              <li><strong>USE_DEFAULT:</strong> 멤버를 기본값으로 대체하고 sample은 유지.</li>
              <li><strong>TRIM:</strong> bound 초과 string/sequence를 잘라서 수용.</li>
              <li><strong>DISCARD:</strong> sample 자체를 버림.</li>
            </ul>
            <pre><code>struct Msg {
  @try_construct(TRIM) string&lt;32&gt; text;
};</code></pre>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title acc-title--anno"><span class="acc-head"><code>@data_representation(XCDR1 | XCDR2)</code></span><span class="acc-meta"><span class="tag">type</span><span class="acc-caret">＋</span></span></button>
          <div class="acc-body">
            <p>이 type을 직렬화할 때 허용되는 wire format을 제한합니다. 여러 표현을 OR로 명시 가능. 매칭 시 Writer/Reader가 공통으로 지원하는 표현이 있어야 호환.</p>
            <pre><code>@data_representation(XCDR2)
struct Modern { ... };</code></pre>
          </div>
        </div>
      </div>

      <h4>E. 의미·문서 메타</h4>
      <div class="accordion">
        <div class="acc-item">
          <button class="acc-title acc-title--anno"><span class="acc-head"><code>@unit("...")</code></span><span class="acc-desc">— 물리 단위 표기</span><span class="acc-meta"><span class="tag">member</span><span class="tag warn">int2DDS 미지원</span><span class="acc-caret">＋</span></span></button>
          <div class="acc-body">
            <p>멤버의 단위를 문자열로 기록합니다. tool/UI/문서 생성에 활용되며 wire에는 영향이 없습니다.</p>
            <pre><code>struct Reading {
  @unit("m/s") float speed;
  @unit("°C")  float temperature;
};</code></pre>
            <p class="small">※ int2DDS의 <code>#[derive(DdsType)]</code> 매크로는 이 attribute를 인식하지 않으며, 생성되는 TypeObject의 <code>AppliedBuiltinMemberAnnotations::unit</code> 필드는 항상 <code>None</code>으로 emit 됩니다.</p>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title acc-title--anno"><span class="acc-head"><code>@min(N)</code> · <code>@max(N)</code> · <code>@range(min, max)</code></span><span class="acc-meta"><span class="tag">member</span><span class="tag warn">int2DDS 미지원</span><span class="acc-caret">＋</span></span></button>
          <div class="acc-body">
            <p>값의 허용 범위를 명시합니다. 미들웨어/툴이 validation에 사용할 수 있고, IDL 문서·코드 생성·테스트 자동화에 유용합니다.</p>
            <pre><code>struct Throttle {
  @range(0.0, 1.0) float position;
  @min(0)          long  retry_count;
};</code></pre>
            <p class="small">※ int2DDS는 derive에서 인식하지 않으며, TypeObject의 <code>min</code>/<code>max</code> 필드는 항상 <code>None</code>입니다.</p>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title acc-title--anno"><span class="acc-head"><code>@verbatim("language", "code")</code></span><span class="acc-desc">— 언어별 코드 주입</span><span class="acc-meta"><span class="tag">type/member</span><span class="tag warn">int2DDS 부분 지원</span><span class="acc-caret">＋</span></span></button>
          <div class="acc-body">
            <p>특정 language binding의 generated code에 임의의 코드 조각을 삽입합니다. 보통 helper method를 추가하거나 vendor-specific pragma를 끼워 넣을 때 사용. wire 영향 없음.</p>
            <pre><code>struct Pose {
  @verbatim("c++", "public: float magnitude() const;")
  float x; float y; float z;
};</code></pre>
            <p class="small">※ int2DDS는 <code>#[dds_type(verbatim(...))]</code> 문법을 syntactically 받기만 하고 코드 생성에는 반영하지 않습니다(TypeObject의 <code>AppliedBuiltinTypeAnnotations::verbatim</code>은 <code>None</code> 하드코딩).</p>
          </div>
        </div>
      </div>

      <div class="callout">
        이 annotation들 중 int2DDS가 현재 처리하는 것과 무시하는 것의 차이는 <strong>05-B</strong>(<code>#[derive(DdsType)]</code> 매크로가 어떤 attribute를 인식하는지)와 <strong>08장</strong> 호환성 체커에서 다시 확인할 수 있습니다.
      </div>
    `
  },
  {
    id: "typeobject",
    no: "04-A",
    title: "TypeObject / TypeInfo",
    html: `
      <h2>04-A. TypeObject / TypeIdentifier / TypeInformation</h2>
      <h3>TypeIdentifier</h3>
      <p>타입을 식별하는 ID입니다. EquivalenceHash 기반 lookup과 비교에 쓰입니다.</p>
      <h3>TypeObject</h3>
      <p>타입 구조를 표현하는 표준 객체입니다. member, annotation, extensibility 정보를 포함합니다.</p>
      <h3>TypeInformation</h3>
      <p>discovery에서 타입 식별자와 의존 타입 정보를 함께 전달하는 메타데이터 묶음입니다.</p>

      <h3>int2DDS에서는 어떻게 구현되어 있나?</h3>
      <p class="lead">int2DDS의 Rust 타입 경로에서 핵심은 “TypeObject를 만들고, 그 hash를 TypeIdentifier로 만들고, discovery builtin topic에 TypeInformation/TypeObject를 실어 보내는 것”입니다.</p>

      <div class="diagram">
        <div class="flow">
          <div class="node"><strong>derive macro</strong><br /><span class="small">HasTypeObject 생성</span></div>
          <span class="arrow">→</span>
          <div class="node"><strong>TypeSupport</strong><br /><span class="small">TypeIdentifier / TypeObject 노출</span></div>
          <span class="arrow">→</span>
          <div class="node"><strong>DataWriter / DataReader</strong><br /><span class="small">BuiltinTopicData에 설정</span></div>
          <span class="arrow">→</span>
          <div class="node"><strong>SEDP PL-CDR</strong><br /><span class="small">PID 0x0075 / 0x0072 전송</span></div>
        </div>
      </div>

      <div class="accordion">
        <div class="acc-item">
          <button class="acc-title">1. Rust 타입은 derive macro가 TypeObject를 만든다 <span>＋</span></button>
          <div class="acc-body">
            <p><code>derive/src/codegen/type_object.rs</code>에서 필드 타입을 <code>TypeIdentifier</code>로 매핑하고, <code>MinimalStructMember</code>/<code>CompleteStructMember</code>를 만들어 <code>HasTypeObject</code> 구현을 생성합니다.</p>
            <pre><code>impl HasTypeObject for MyType {
  fn type_identifier() -> TypeIdentifier {
    let complete = Self::complete_type_object();
    let type_obj = TypeObject::Complete(complete);
    TypeIdentifier::CompleteTypeId(type_obj.compute_hash())
  }

  fn complete_type_object() -> CompleteTypeObject {
    // TypeFlag(extensibility) + members + annotations
  }
}</code></pre>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title">2. TypeSupport가 discovery용 metadata를 꺼내 준다 <span>＋</span></button>
          <div class="acc-body">
            <p><code>derive/src/codegen/type_struct.rs</code>의 generated <code>TypeSupport</code>는 타입에서 <code>HasTypeObject</code>를 호출해 TypeIdentifier와 Complete TypeObject를 반환합니다.</p>
            <pre><code>fn get_type_identifier(&self) -> Option&lt;TypeIdentifier&gt; {
  Some(&lt;MyType as HasTypeObject&gt;::type_identifier())
}

fn get_type_object(&self) -> Option&lt;TypeObject&gt; {
  Some(TypeObject::Complete(
    &lt;MyType as HasTypeObject&gt;::complete_type_object()
  ))
}</code></pre>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title">3. Writer/Reader 생성 시 BuiltinTopicData에 넣는다 <span>＋</span></button>
          <div class="acc-body">
            <p><code>dds/src/dcps/publication/data_writer.rs</code>와 <code>dds/src/dcps/subscription/data_reader.rs</code>에서 endpoint discovery 데이터에 타입 정보를 설정합니다.</p>
            <pre><code>if let Some(type_id) = self.type_support.get_type_identifier() {
  builtin_topic_data.set_type_identifier(Some(type_id));
}
if let Some(type_obj) = self.type_support.get_type_object() {
  builtin_topic_data.set_type_object(Some(type_obj));
}</code></pre>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title">4. SEDP에서는 PID로 직렬화된다 <span>＋</span></button>
          <div class="acc-body">
            <p><code>dds/src/serialize/pl_cdr/pl_cdr_serialize.rs</code>에서 <code>TypeIdentifier</code>는 <code>TypeInformation</code>으로 감싸 <code>PidTypeInformation</code>에 넣고, <code>TypeObject</code>는 <code>PidTypeObject</code>에 넣습니다.</p>
            <pre><code>TypeInformation::from_type_identifier(type_id.clone())
→ ParameterId::PidTypeInformation  // 0x0075

type_obj.clone()
→ ParameterId::PidTypeObject       // 0x0072</code></pre>
          </div>
        </div>
      </div>

      <div class="callout good"><strong>int2DDS 요약:</strong> <strong>TypeObject</strong>는 “구조 전체 설명”, <strong>TypeIdentifier</strong>는 “그 설명의 hash 기반 이름표”, <strong>TypeInformation</strong>은 discovery에서 <strong>TypeIdentifier</strong>를 실어 나르는 wrapper 역할을 합니다. 실제 전송은 Publication/Subscription BuiltinTopicData가 PL-CDR parameter로 직렬화될 때 이뤄집니다.</div>
    `
  },
  {
    id: "int2dds-flow",
    no: "04-B",
    title: "int2DDS XTypes Flow",
    html: `
      <h2>04-B. int2DDS에서 XTypes 기반 publish/subscribe 흐름</h2>
      <p class="lead">예제는 <code>dds/examples/xtypes/dynamic_type_publisher.rs</code>와 <code>dynamic_type_subscriber.rs</code> 흐름을 기준으로 봅니다. Publisher는 정적 Rust 타입 <code>SensorData</code>를 쓰고, Subscriber는 discovery로 받은 <code>TypeObject</code>만으로 <code>DynamicData</code>를 읽습니다.</p>

      <div class="diagram">
        <div class="flow">
          <div class="node"><strong>compile</strong><br /><span class="small">derive가 TypeObject 생성 코드 준비</span></div>
          <span class="arrow">→</span>
          <div class="node"><strong>discovery</strong><br /><span class="small">SEDP로 TypeInformation/TypeObject 전달</span></div>
          <span class="arrow">→</span>
          <div class="node"><strong>match</strong><br /><span class="small">topic/type/qos 매칭</span></div>
          <span class="arrow">→</span>
          <div class="node"><strong>data</strong><br /><span class="small">XCDR/CDR payload 송수신</span></div>
          <span class="arrow">→</span>
          <div class="node"><strong>read</strong><br /><span class="small">정적 타입 또는 DynamicData로 복원</span></div>
        </div>
      </div>

      <div class="accordion">
        <div class="acc-item open">
          <button class="acc-title">1. 컴파일 시점: derive macro가 타입 메타데이터 생성 <span>＋</span></button>
          <div class="acc-body">
            <p><code>#[derive(DdsType)]</code>는 serialize/deserialize 코드뿐 아니라 <code>HasTypeObject</code> 구현도 생성합니다. 이 구현 안에는 member ID, key flag, bound string, extensibility 같은 XTypes 정보가 들어갑니다.</p>
            <div class="bytes"><span class="byte data">Rust struct</span><span class="byte meta">DdsType derive</span><span class="byte data">TypeSupport</span><span class="byte data">HasTypeObject</span></div>
            <pre><code>SensorData::complete_type_object()
→ CompleteStructType {
  name: "SensorData",
  members: sensor_id[key], temperature, humidity, location[bound=32]
}

TypeObject::Complete(...)
→ compute_hash()
→ TypeIdentifier::CompleteTypeId(hash)</code></pre>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title">2. Publisher 생성: Topic과 DataWriter에 TypeSupport 연결 <span>＋</span></button>
          <div class="acc-body">
            <p>publisher 예제는 <code>create_topic&lt;SensorData&gt;(...)</code>와 <code>create_datawriter&lt;SensorData&gt;(...)</code>를 호출합니다. 내부적으로 participant는 타입 이름에 대한 <code>TypeSupport</code>를 등록하고, writer는 이 TypeSupport를 들고 있습니다.</p>
            <pre><code>let topic = participant.create_topic::&lt;SensorData&gt;(
  "SensorTopic",
  "SensorData",
  TopicQos::default(),
  None,
  StatusMask::default(),
)?;

let writer = publisher.create_datawriter::&lt;SensorData&gt;(...)?;</code></pre>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title">3. SEDP discovery: TypeInformation과 TypeObject를 BuiltinTopicData에 실음 <span>＋</span></button>
          <div class="acc-body">
            <p>DataWriter/DataReader가 enable될 때 int2DDS는 <code>type_support.get_type_identifier()</code>와 <code>get_type_object()</code>를 호출해서 BuiltinTopicData에 넣습니다. SEDP 직렬화 단계에서는 TypeIdentifier가 <code>TypeInformation</code>으로 감싸져 <code>PID 0x0075</code> (PidTypeInformation), TypeObject는 <code>PID 0x0072</code>로 전송됩니다.</p>
            <div class="bytes"><span class="byte head">SEDP DATA</span><span class="byte meta">TopicName</span><span class="byte meta">TypeName</span><span class="byte meta">PID_TYPE_INFORMATION</span><span class="byte meta">PID_TYPE_OBJECT</span><span class="byte meta">QoS</span></div>
            <pre><code>publication_builtin_topic_data.set_type_identifier(Some(type_id));
publication_builtin_topic_data.set_type_object(Some(type_obj));

TypeInformation::from_type_identifier(type_id)
→ ParameterId::PidTypeInformation

type_obj
→ ParameterId::PidTypeObject</code></pre>

            <p style="margin-top: 1rem;"><strong>받은 쪽에서 보면 이렇게 보입니다.</strong> Subscriber가 SEDP로 <code>PublicationBuiltinTopicData</code>를 받아 <code>type_object()</code>를 꺼내고, 그 TypeObject를 introspect한 결과를 그대로 출력한 로그입니다 — 필드 이름과 함께 <em>Type System</em> 레벨의 정보(<code>Primitive(Int32)</code>, <code>String { bound: None }</code>, <code>[KEY]</code> flag)가 그대로 살아 있는 것을 볼 수 있습니다. 그 다음 매칭이 성립되고 실제 데이터(<code>[RECV]</code> 라인)가 흐릅니다.</p>
            <p style="text-align: center; margin: 1rem 0;"><img src="/type_discovery.png" alt="int2DDS dynamic_type_subscriber가 SEDP로 받은 SensorData TypeObject를 introspect한 로그" style="max-width: 100%; border: 1px solid var(--line); border-radius: 6px;" /></p>
            <p class="small" style="text-align: center; color: var(--muted);">int2DDS <code>dynamic_type_subscriber</code> 실행 로그. 컴파일 타임에 <code>SensorData</code>를 모르는 subscriber지만, discovery 단계에서 받은 TypeObject만으로 구조 전체를 알아낼 수 있습니다.</p>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title">4. Dynamic subscriber: TypeObject를 발견하고 DynamicTypeSupport 생성 <span>＋</span></button>
          <div class="acc-body">
            <p><code>dynamic_type_subscriber</code>는 builtin subscriber의 <code>DCPSPublication</code> reader를 읽고, publisher가 보낸 <code>PublicationBuiltinTopicData</code>에서 <code>type_object()</code>를 꺼냅니다. 그 다음 <code>create_dynamic_type_from_type_object()</code>로 런타임 타입 지원 객체를 만듭니다.</p>
            <pre><code>let publication_reader =
  builtin_subscriber.lookup_datareader::&lt;PublicationBuiltinTopicData&gt;("DCPSPublication")?;

let type_object = pub_data.type_object()?.clone();
let type_support =
  participant.create_dynamic_type_from_type_object(type_object)?;

let topic = participant.create_topic_dynamic(
  "SensorTopic",
  Arc::new(type_support),
  TopicQos::default(),
  None,
  StatusMask::default(),
)?;</code></pre>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title">5. User data 전송: write()에서 payload 직렬화 후 RTPS DATA로 전달 <span>＋</span></button>
          <div class="acc-body">
            <p>discovery가 endpoint와 타입 정보를 맞춘 뒤 실제 sample은 별도 RTPS DATA로 흐릅니다. <code>writer.write(&data, ...)</code>는 QoS의 DataRepresentation과 타입 extensibility를 보고 포맷을 고른 다음, <code>TypeSupport::serialize_into()</code>로 재사용 가능한 <code>CacheChange</code> buffer에 payload를 씁니다.</p>
            <div class="bytes"><span class="byte data">SensorData value</span><span class="byte meta">resolve format</span><span class="byte head">encapsulation</span><span class="byte data">serialized payload</span><span class="byte meta">CacheChange</span><span class="byte head">RTPS DATA</span></div>
            <pre><code>let format = resolve_serialization_format(
  qos.data_representation.value,
  type_support.get_extensibility_kind(),
)?;

change.reset(ChangeKind::Alive, writer_guid, handle, seq_num, timestamp);
type_support.serialize_into(data, change.data_mut(), Some(&format))?;
cache.add_change_with_cleanup(Arc::new(change))?;</code></pre>
          </div>
        </div>

        <div class="acc-item">
          <button class="acc-title">6. 수신: CacheChange를 읽고 정적 타입 또는 DynamicData로 역직렬화 <span>＋</span></button>
          <div class="acc-body">
            <p>reader 쪽 history cache에 들어온 <code>CacheChange</code>는 <code>read()</code>/<code>take()</code> 결과인 <code>DataSample</code>로 노출됩니다. 실제 역직렬화는 사용자가 <code>sample.data()</code>를 호출할 때 lazy하게 일어납니다. Dynamic reader라면 결과는 <code>DynamicData</code>이고, 필드 이름으로 값을 꺼낼 수 있습니다.</p>
            <pre><code>// dds/src/dcps/subscription/data_sample.rs
let any_box = type_support.deserialize(change.data_value(), None)?;

// dynamic_type_subscriber.rs
let sensor_id: i32 = data.get("sensor_id").unwrap_or_default();
let temperature: f64 = data.get("temperature").unwrap_or_default();
let location: String = data.get("location").unwrap_or_default();</code></pre>
          </div>
        </div>
      </div>
    `
  },
  {
    id: "datarep",
    no: "05",
    title: "Data Representation",
    html: `
      <h2>05. Data Representation — 값을 바이트로 적는 방법</h2>
      <p class="lead">데이터 sample(값) 객체를 네트워크에 보내거나 파일에 저장하기 위해 바이트 배열로 만드는 영역입니다. <strong>"data serialization"</strong> 또는 <strong>"data marshaling"</strong>이라고도 부릅니다. XTypes는 3가지 표현을 정의하며, 같은 sample이라도 어떤 표현을 쓰느냐에 따라 wire 위 모양이 달라집니다.</p>

      <table>
        <thead><tr><th>Data Representation</th><th>ID (PID 0x0073에 실리는 값)</th><th>특징</th></tr></thead>
        <tbody>
          <tr><td><strong>XCDR (version 1)</strong></td><td><code>XCDR_DATA_REPRESENTATION = 0</code></td><td>PLAIN_CDR + PL_CDR. 기존 OMG CDR과 호환.</td></tr>
          <tr><td><strong>XML</strong></td><td><code>XML_DATA_REPRESENTATION = 1</code></td><td>사람이 읽기 좋지만 사이즈 10~20배. optional profile (int2dds 미구현).</td></tr>
          <tr><td><strong>XCDR2 (version 2)</strong></td><td><code>XCDR2_DATA_REPRESENTATION = 2</code></td><td>PLAIN_CDR2 + DELIMITED_CDR + PL_CDR2. <strong>XTypes 1.2+ 권장</strong>.</td></tr>
        </tbody>
      </table>

      <h3>XCDR1 vs XCDR2 — 같은 sample, 다른 wire</h3>
      <p>두 인코딩이 어떻게 다른지 한 줄로 정리:</p>
      <table>
        <thead><tr><th>Extensibility</th><th>XCDR1</th><th>XCDR2</th></tr></thead>
        <tbody>
          <tr><td>FINAL</td><td>PLAIN_CDR (CDR 그대로)</td><td>PLAIN_CDR2 (64-bit 정렬을 4-byte로 완화)</td></tr>
          <tr><td>APPENDABLE</td><td>PLAIN_CDR과 동일하게 보임 (skip 경계 불명확)</td><td><strong>DELIMITED_CDR</strong> — 앞에 DHEADER(4byte size) 붙여 skip 경계 명시</td></tr>
          <tr><td>MUTABLE</td><td><strong>PL_CDR</strong> — PID/Length list + sentinel</td><td><strong>PL_CDR2</strong> — DHEADER + 각 멤버에 EMHEADER (sentinel 없음)</td></tr>
        </tbody>
      </table>

      <h3>이 영역이 받는 입력</h3>
      <p>Data Representation은 단독으로 결정되지 않습니다. 다음을 입력으로 받아 wire 포맷이 정해집니다.</p>
      <div class="diagram"><div class="flow">
        <div class="node"><strong>Type</strong><br /><span class="small">(Type System)</span></div>
        <span class="arrow">+</span>
        <div class="node"><strong>Extensibility</strong><br /><span class="small">final/appendable/mutable</span></div>
        <span class="arrow">+</span>
        <div class="node"><strong>DataRepresentation QoS</strong><br /><span class="small">XCDR1 vs XCDR2 선택</span></div>
        <span class="arrow">=</span>
        <div class="node"><strong>Wire format</strong><br /><span class="small">실제 byte stream</span></div>
      </div></div>
      <p>Writer와 Reader가 같은 wire format에 도달하려면 DataRepresentation QoS의 교집합이 비어 있지 않아야 합니다 — 이 협상은 SEDP의 PID <code>0x0073</code> (<strong>07</strong> 참조)을 통해 일어납니다.</p>

      <h3>이어지는 절</h3>
      <ul>
        <li><strong>06-A</strong> — CDR 기본 (alignment, padding, primitive layout, sequence/string layout)</li>
        <li><strong>06-B</strong> — XCDR1 / XCDR2의 차이와 각 변형(PLAIN_CDR, PL_CDR, PLAIN_CDR2, DELIMITED_CDR, PL_CDR2)</li>
        <li><strong>06-C</strong> — Extensibility(Final/Appendable/Mutable)가 wire 포맷에 미치는 영향, 선택 기준</li>
        <li><strong>06-D</strong> — Extensibility × XCDR 조합 6가지의 wire layout 비교</li>
      </ul>
    `
  },
  {
    id: "cdr",
    no: "05-A",
    title: "CDR 기본",
    html: `
      <h2>05-A. CDR 기본: “값을 바이트로 바꾸는 규칙”</h2>
      <p class="lead">CDR을 이해하려면 <strong>endian, alignment, padding, primitive layout, sequence/string layout</strong>을 먼저 이해해야 합니다.</p>
      <h3>CDR이 하는 일</h3>
      <ul>
        <li>정수, 실수, 문자열, 배열, sequence, struct 값을 byte stream에 기록</li>
        <li>타입별 alignment를 맞추기 위해 padding 삽입</li>
        <li>Little/Big endian 정보를 encapsulation header로 표현</li>
      </ul>
      <h3>CDR이 하지 않는 일</h3>
      <ul>
        <li>필드 이름을 매번 payload에 넣지 않음</li>
        <li>Reader 타입과 호환되는지 직접 판단하지 않음</li>
        <li>Dynamic API 자체는 아님</li>
      </ul>
      <h3>간단한 struct 직렬화 예시</h3>
      <pre><code>struct Sensor {
  id: u32,
  temperature: f32,
  status: u8,
}</code></pre>
      <div class="diagram">
        <p><strong>개념적 byte layout 예시</strong></p>
        <div class="bytes"><span class="byte head">encap</span><span class="byte data">id0</span><span class="byte data">id1</span><span class="byte data">id2</span><span class="byte data">id3</span><span class="byte data">t0</span><span class="byte data">t1</span><span class="byte data">t2</span><span class="byte data">t3</span><span class="byte data">st</span><span class="byte pad">pad</span></div>
      </div>
    `
  },
  {
    id: "xcdr",
    no: "05-B",
    title: "XCDR1 / XCDR2",
    html: `
      <h2>05-B. XCDR1 / XCDR2: XTypes 시대의 데이터 표현</h2>
      <p class="lead">XTypes는 타입 메타데이터만 정의하지 않습니다. 타입이 실제 네트워크로 전송될 때 어떤 바이트 표현을 사용할지도 함께 정의합니다.</p>
      <div class="callout good"><strong>한 줄 요약:</strong> 기존 CDR은 같은 타입을 안다는 전제의 순차 직렬화, XCDR1은 CDR 호환성을 유지한 XTypes 표현, XCDR2는 타입 진화와 skip을 더 명확히 지원하는 표현입니다.</div>

      <div class="tabs" data-tabs>
        <div class="tab-buttons">
          <button class="tab-button active">기존 CDR</button>
          <button class="tab-button">XCDR1</button>
          <button class="tab-button">XCDR2</button>
        </div>
        <div class="tab-panel active">
          <h3>기존 CDR: 같은 타입을 전제로 한 순차 직렬화</h3>
          <p>일반적인 struct는 필드가 payload에 이름표를 달고 들어가는 것이 아니라, <strong>정해진 순서 그대로</strong> 들어갑니다.</p>
          <div class="bytes"><span class="byte head">encap</span><span class="byte data">field #1</span><span class="byte data">field #2</span><span class="byte data">field #3</span><span class="byte pad">pad</span></div>
          <ul><li>장점: 단순하고 빠르며 overhead가 작습니다.</li><li>단점: Reader가 모르는 필드가 중간에 생기거나 순서가 바뀌면 해석이 깨집니다.</li></ul>
        </div>
        <div class="tab-panel">
          <h3>XCDR1: 기존 CDR 호환성을 유지하면서 XTypes를 수용</h3>
          <p>XCDR1은 기존 CDR 기반 시스템과의 호환성을 강하게 의식한 표현입니다. Final/Appendable은 기존 CDR처럼 보이는 경우가 많고, Mutable은 member header를 사용합니다.</p>
          <div class="bytes"><span class="byte head">XCDR1 encap</span><span class="byte data">Final/Appendable fields</span><span class="byte meta">Mutable member header</span><span class="byte data">member value</span></div>
        </div>
        <div class="tab-panel">
          <h3>XCDR2: 타입 진화와 skip을 더 명확하게 지원</h3>
          <p>XCDR2는 Appendable에 DHEADER, Mutable에 EMHEADER를 사용합니다. Reader는 자신이 모르는 필드를 안전하게 건너뛸 수 있습니다.</p>
          <div class="bytes"><span class="byte head">XCDR2 encap</span><span class="byte meta">DHEADER</span><span class="byte data">known fields</span><span class="byte data">unknown trailing fields</span></div>
          <div class="bytes"><span class="byte head">XCDR2 encap</span><span class="byte meta">EMH #10</span><span class="byte data">value</span><span class="byte meta">EMH #20</span><span class="byte data">value</span></div>
        </div>
      </div>

      <h3>실무에서 자주 생기는 오해</h3>
      <div class="accordion">
        <div class="acc-item open"><button class="acc-title">오해 1. "XTypes를 쓰면 무조건 XCDR2를 써야 한다?" <span>＋</span></button><div class="acc-body"><p>아닙니다. 실제 데이터 표현은 DataRepresentation QoS에 따라 XCDR1일 수도 있고 XCDR2일 수도 있습니다.</p></div></div>
        <div class="acc-item"><button class="acc-title">오해 2. "XCDR2는 항상 XCDR1보다 빠르다?" <span>＋</span></button><div class="acc-body"><p>항상 그렇지는 않습니다. XCDR2의 장점은 단순 속도보다 타입 진화와 skip 처리의 명확성에 있습니다.</p></div></div>
        <div class="acc-item"><button class="acc-title">오해 3. "Appendable이면 아무 필드나 마음대로 바꿔도 된다?" <span>＋</span></button><div class="acc-body"><p>아닙니다. 기존 필드 순서를 유지하고 뒤쪽에 새 필드를 추가하는 방식이 자연스럽습니다.</p></div></div>
      </div>

      <p class="lead" style="margin-top: 1.25rem;">Extensibility(Final/Appendable/Mutable) 개념은 다음 05-C, wire 조합별 상세 layout은 05-D에서 다룹니다.</p>
    `
  },
  {
    id: "extensibility-deepdive",
    no: "05-C",
    title: "Extensibility 심화",
    html: `
      <h2>05-C. Final / Appendable / Mutable은 왜 생겼나?</h2>
      <p class="lead">Extensibility는 "이 타입이 앞으로 어떻게 변경될 수 있는가?"를 표준적으로 표현하기 위해 생겼습니다. 여기서는 <strong>개념과 선택 기준</strong>에 집중하고, 각 extensibility가 wire 위에 어떻게 그려지는지는 다음 05-D의 6개 조합 매트릭스에서 봅니다.</p>

      <div class="tabs" data-tabs>
        <div class="tab-buttons">
          <button class="tab-button active">Final</button>
          <button class="tab-button">Appendable</button>
          <button class="tab-button">Mutable</button>
          <button class="tab-button">선택 기준</button>
        </div>
        <div class="tab-panel active">
          <h3>Final: 타입 구조 고정</h3>
          <p>Reader와 Writer가 사실상 같은 구조를 공유해야 하며, 필드 추가/삭제/순서 변경/타입 변경에 가장 엄격합니다. payload에 별도 header가 없어 가장 짧지만, 장기 호환성은 가장 약합니다.</p>
          <span class="tag good">작은 overhead</span><span class="tag warn">진화 어려움</span>
        </div>
        <div class="tab-panel">
          <h3>Appendable: 뒤쪽 필드 추가 허용</h3>
          <p>기존 필드 순서를 유지하면서 뒤에 새 필드를 추가하는 evolution을 허용합니다. 중간 삽입이나 필드 순서 변경은 안전하지 않습니다. XCDR2에서는 DHEADER가 trailing 영역의 skip 경계를 명확히 알려줍니다.</p>
          <span class="tag good">필드 추가 가능</span><span class="tag warn">순서 변경 부적합</span>
        </div>
        <div class="tab-panel">
          <h3>Mutable: member ID 기반 매칭</h3>
          <p>필드 순서가 아니라 member ID로 필드를 식별합니다. 가장 유연하지만 member마다 header(XCDR1은 PID+length, XCDR2는 EMHEADER)가 붙어 overhead가 증가합니다.</p>
          <span class="tag good">가장 유연</span><span class="tag warn">header overhead</span>
        </div>
        <div class="tab-panel">
          <h3>선택 기준</h3>
          <table>
            <thead><tr><th>Extensibility</th><th>추천 상황</th><th>주의할 점</th></tr></thead>
            <tbody>
              <tr><td>Final</td><td>타입 변경 가능성이 낮고 성능/payload 크기가 중요할 때</td><td>장기 호환성에는 불리</td></tr>
              <tr><td>Appendable</td><td>뒤에 필드가 추가될 수 있는 일반적인 Topic</td><td>중간 삽입, 순서 변경, key 변경은 위험</td></tr>
              <tr><td>Mutable</td><td>schema evolution, generic tool, recorder, bridge가 중요할 때</td><td>header overhead와 구현 복잡도 증가</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <h3>타입(확장)이 다른 Reader/Writer는 매칭되나? — 호환은 "방향"에 따라 다르다</h3>
      <p>같은 Topic이지만 한쪽이 필드를 추가/삭제한 새 타입 버전일 때, 결과는 <strong>누가 더 많은 필드를 가졌는지</strong>에 달려 있습니다. 핵심 원리는 한 줄입니다 — <strong>Reader가 필요한 것보다 많이 들어오면 버리면 그만(안전), 모자라면 어떻게든 채워야 한다(까다로움).</strong></p>

      <table>
        <thead><tr><th>방향</th><th>Reader의 처리</th></tr></thead>
        <tbody>
          <tr><td><strong>Writer ⊃ Reader</strong><br /><span class="small">Writer가 Reader는 모르는 필드까지 더 보내는</span></td><td>Reader가 모르는 필드는 <strong>그냥 무시</strong> → 항상 안전</td></tr>
          <tr><td><strong>Reader ⊃ Writer</strong><br /><span class="small">Reader 타입엔 있는 필드를 Writer가 보내지 않는경우</span></td><td>빠진 필드를 <strong>default로 채움</strong>(mutable) 또는 <strong>호환 실패</strong>(final·appendable)</td></tr>
        </tbody>
      </table>

      <p>이를 extensibility별로 정리하면 다음과 같습니다 (Reader의 TypeConsistencyEnforcement가 기본값 <code>AllowTypeCoercion</code>이라고 가정):</p>

      <table>
        <thead><tr><th>타입 진화</th><th>@final</th><th>@appendable</th><th>@mutable</th></tr></thead>
        <tbody>
          <tr><td>변경 없음</td><td>✅</td><td>✅</td><td>✅</td></tr>
          <tr><td>Writer가 끝에 필드 추가 <span class="small">(Writer ⊃ Reader)</span></td><td>❌</td><td>✅ trailing 무시</td><td>✅ 모르는 member ID 무시</td></tr>
          <tr><td>Reader가 더 요구 / Writer가 끝 필드 삭제 <span class="small">(Reader ⊃ Writer)</span></td><td>❌</td><td>❌ 받는 바이트 부족</td><td>✅ 빠진 필드 default로 채움</td></tr>
          <tr><td>필드 순서 변경</td><td>❌</td><td>❌ 위치 기반이라 어긋남</td><td>✅ member ID로 매칭</td></tr>
        </tbody>
      </table>
      <p class="small">이 표는 08장 "XTypes 호환성 체커" 위젯이 계산하는 규칙과 동일하며, DDS-XTypes 1.3 §7.2.4.4 (Assignability)를 단순화한 모델입니다.</p>

      <h3>"빠진 필드를 default로 채운다"는 게 무슨 뜻?</h3>
      <p>위 표에서 <strong>Reader ⊃ Writer + @mutable</strong> 칸이 가장 헷갈리는 부분입니다. <strong>Reader 타입에는 있지만 Writer가 보내주지 않은 필드</strong>를, Reader가 디시리얼라이즈할 때 <strong>미리 정해진 기본값으로 메꿔 정상 샘플을 완성</strong>한다는 뜻입니다.</p>
      <p>예를 들어 Reader는 <code>{ id, speed, battery, mode }</code> 4개 필드를 가진 신버전이고, Writer는 <code>{ id, speed }</code>만 가진 구버전이라고 해봅시다.</p>

      <h4>구버전 Writer가 보내는 바이트</h4>
      <pre><code>// id, speed 만 직렬화됨.
// battery, mode 는 Writer 타입에 존재하지 않아 전송 자체가 안 됨.</code></pre>

      <p>신버전 Reader가 이 샘플을 읽을 때:</p>
      <ul>
        <li><code>id</code>, <code>speed</code> → 스트림에서 찾아 채움</li>
        <li><code>battery</code>, <code>mode</code> → 스트림에 <strong>없음</strong> → 샘플을 버리는 대신 <strong>기본값</strong>으로 채움</li>
      </ul>
      <p>그래서 Reader 앱은 <code>battery == 0.0</code>, <code>mode == ""</code> 인 정상 샘플 하나를 받습니다. Writer엔 그 필드 개념조차 없었지만, Reader는 "값이 안 옴 = 기본값"으로 해석합니다. @mutable이라 member ID로 "어느 멤버가 빠졌는지" 콕 집어 알 수 있기 때문에 가능한 동작입니다 (@appendable은 위치 기반이라 바이트가 부족하면 그냥 실패).</p>

      <table>
        <thead><tr><th>멤버 타입</th><th>기본값</th></tr></thead>
        <tbody>
          <tr><td>정수 / 실수</td><td><code>0</code> / <code>0.0</code></td></tr>
          <tr><td>string</td><td><code>""</code> (빈 문자열)</td></tr>
          <tr><td>sequence / array</td><td>빈 컬렉션</td></tr>
          <tr><td>enum</td><td>첫(또는 <code>@default</code>로 지정한) 라벨</td></tr>
        </tbody>
      </table>

      <h3><code>@try_construct</code>로 "못 채울 때"의 동작을 바꾼다</h3>
      <p>"채울 수 없거나 채우고 싶지 않을 때" 어떻게 할지를 멤버별로 정하는 어노테이션이 <code>@try_construct</code>입니다 (XTypes의 3가지 정책).</p>
      <table>
        <thead><tr><th>정책</th><th>동작</th></tr></thead>
        <tbody>
          <tr><td><code>USE_DEFAULT</code> <span class="small">(기본)</span></td><td>위처럼 기본값으로 채워 샘플을 살림.</td></tr>
          <tr><td><code>DISCARD</code></td><td>못 채우면 <strong>샘플 전체를 버림</strong> → Reader는 그 샘플을 받지 못함.</td></tr>
          <tr><td><code>TRIM</code></td><td>주로 string/sequence가 bound를 넘칠 때 잘라 맞춤(narrowing 케이스).</td></tr>
        </tbody>
      </table>

      <h4>예시 — 같은 "빠진 필드"에 정책만 바꿔보기</h4>
      <p>앞의 default-fill 상황 그대로입니다. Reader는 <code>{ id, speed, battery, mode }</code> 4개 필드를 가진 신버전이고, 구버전 Writer는 <code>{ id, speed }</code>만 보냅니다. <code>battery</code>·<code>mode</code>가 스트림에 없을 때, <strong>그 두 멤버에 어떤 <code>@try_construct</code>를 달았느냐</strong>에 따라 결과가 갈립니다.</p>
      <pre><code>// Reader 타입 — 멤버별로 "못 채울 때"의 정책을 지정
@mutable
struct Telemetry {
  @id(10) uint32 id;
  @id(20) float  speed;

  @id(30) @try_construct(USE_DEFAULT) float       battery;  // 못 채우면 0.0
  @id(40) @try_construct(DISCARD)     string&lt;8&gt; mode;     // 못 채우면 샘플 통째로 버림
};</code></pre>
      <p>구버전 Writer가 <code>{ id=7, speed=12.5 }</code>만 담은 샘플을 Reader가 디시리얼라이즈할 때:</p>
      <table>
        <thead><tr><th>적용 정책</th><th>battery</th><th>mode</th><th>샘플 전체</th></tr></thead>
        <tbody>
          <tr><td>표의 정책 그대로<br /><span class="small">battery=USE_DEFAULT, mode=DISCARD</span></td><td>0.0 로 채움</td><td>채울 수 없음</td><td><span class="tag warn">버려짐</span> — <code>mode</code> 하나 때문에 멀쩡한 id·speed·battery까지 통째로 폐기</td></tr>
          <tr><td>둘 다 <code>USE_DEFAULT</code>로 바꾸면</td><td>0.0</td><td>"" (빈 문자열)</td><td><span class="tag good">살아남음</span> <code>{ 7, 12.5, 0.0, "" }</code></td></tr>
        </tbody>
      </table>
      <p class="small">핵심: <code>battery</code>는 <code>USE_DEFAULT</code>라 없어도 0.0으로 메꿔지지만, <code>mode</code>에 <code>DISCARD</code>가 달려 있으면 그 한 멤버를 못 채우는 순간 <strong>샘플 전체가 폐기</strong>됩니다. "이 필드 없이는 의미 없는 데이터"를 아예 거르고 싶을 때 쓰는 정책입니다.</p>

      <h4>TRIM은 "모자랄 때"가 아니라 "넘칠 때"</h4>
      <p><code>TRIM</code>만은 빠진 필드가 아니라 <strong>bound를 초과한 값</strong>을 다룹니다. 위 <code>mode</code>가 <code>string&lt;8&gt;</code>인데 Writer가 그보다 긴 문자열을 보낸 경우입니다.</p>
      <pre><code>Writer가 보낸 값:  mode = "charging-fast"   // 13 글자
Reader 타입:       @id(40) @try_construct(TRIM) string&lt;8&gt; mode;

-> TRIM:        mode = "charging"   // 앞 8글자로 잘라 맞춰 샘플은 살아남음
   USE_DEFAULT: mode = ""           // 통째로 기본값
   DISCARD:     샘플 폐기</code></pre>

      <div class="callout warn">
        <strong>default 채우기 vs <code>@optional</code> — 헷갈리지 말 것:</strong>
        <ul>
          <li><strong>required(비-optional) 멤버가 빠짐</strong> → 기본값으로 채움. Reader 앱은 그게 <em>진짜 0인지, 안 와서 0인지 구분하지 못함</em>.</li>
          <li><strong><code>@optional</code> 멤버가 빠짐</strong> → 값으로 채우지 않고 <strong>"없음(absent)"</strong> 상태로 표시. Reader 앱은 <code>is_present()</code> 등으로 <em>"이 필드는 안 왔다"</em>를 명확히 구분 가능.</li>
        </ul>
        08장 호환성 체커의 <code>add_optional</code> · <code>optional_required_mismatch</code> 시나리오가 이 차이를 보여줍니다.
      </div>
    `
  },
  {
    id: "serialize-by-extensibility",
    no: "05-D",
    title: "Serialize 비교",
    html: `
      <h2>05-D. Extensibility × XCDR 조합별 wire layout</h2>
      <p class="lead">같은 IDL이라도 Extensibility와 DataRepresentation 조합에 따라 payload에 붙는 header, skip 방식, padding 위치가 달라집니다.</p>

      <h3>기준 IDL</h3>
      <pre><code>struct Telemetry {
  @id(10) uint32 id;
  @id(15) uint8 flag;
  @id(20) float speed;
  @id(30) float battery;
};</code></pre>
      <h3>비교 관점</h3>
      <ul>
        <li>Final/Appendable은 기본적으로 필드 순서 기반입니다.</li>
        <li>Mutable은 member ID 기반이라 필드 순서가 바뀌어도 찾을 수 있습니다.</li>
        <li>uint8 flag 뒤의 float speed 때문에 4바이트 정렬 padding이 발생합니다.</li>
        <li>XCDR2는 DHEADER/EMHEADER로 skip 경계를 더 명확히 표현합니다.</li>
      </ul>

      <table>
        <thead><tr><th>구분</th><th>padding이 붙는 위치</th><th>읽는 포인트</th></tr></thead>
        <tbody>
          <tr><td>XCDR1 Final/Appendable</td><td>필드 값 사이</td><td>CDR과 유사하게 다음 primitive의 alignment를 맞추기 위해 값 앞에 padding을 넣습니다.</td></tr>
          <tr><td>XCDR1 Mutable</td><td>member value 뒤 또는 다음 member header 앞</td><td>각 member header와 value를 독립적으로 읽기 때문에, 다음 header/value 정렬을 맞추는 padding이 생깁니다.</td></tr>
          <tr><td>XCDR2 Appendable</td><td>DHEADER와 필드 값 사이</td><td>DHEADER 자체는 길이 경계를 만들고, 실제 필드 값들은 여전히 필요한 alignment에 맞춰 padding됩니다.</td></tr>
          <tr><td>XCDR2 Mutable</td><td>EMHEADER와 member value 사이, 또는 다음 EMHEADER 앞</td><td>EMHEADER가 member ID/길이를 알려주고, value와 다음 header가 정렬되도록 padding이 들어갈 수 있습니다.</td></tr>
        </tbody>
      </table>

      <div class="tabs" data-tabs>
        <div class="tab-buttons">
          <button class="tab-button active">XCDR1 Final</button>
          <button class="tab-button">XCDR1 Appendable</button>
          <button class="tab-button">XCDR1 Mutable</button>
          <button class="tab-button">XCDR2 Final</button>
          <button class="tab-button">XCDR2 Appendable</button>
          <button class="tab-button">XCDR2 Mutable</button>
        </div>

        <div class="tab-panel active">
          <h3>XCDR1 + Final: 기존 CDR에 가장 가까운 순차 배치</h3>
          <div class="bytes"><span class="byte head">XCDR1 encap</span><span class="byte data">id:u32</span><span class="byte data">flag:u8</span><span class="byte pad">pad 3</span><span class="byte data">speed:f32</span><span class="byte data">battery:f32</span></div>
          <table>
            <thead><tr><th>특징</th><th>의미</th></tr></thead>
            <tbody>
              <tr><td>필드 header</td><td>없음. IDL에 정의된 순서대로 읽습니다.</td></tr>
              <tr><td>padding</td><td>flag 1바이트 뒤에 speed의 4바이트 정렬을 맞추기 위한 padding 3바이트가 들어갑니다.</td></tr>
              <tr><td>타입 진화</td><td>필드 추가/삭제/순서 변경에 가장 엄격합니다.</td></tr>
              <tr><td>오버헤드</td><td>가장 작고 빠르지만 호환성 여지가 적습니다.</td></tr>
            </tbody>
          </table>
        </div>

        <div class="tab-panel">
          <h3>XCDR1 + Appendable: Final과 거의 같은 순차 배치</h3>
          <div class="bytes"><span class="byte head">XCDR1 encap</span><span class="byte data">id:u32</span><span class="byte data">flag:u8</span><span class="byte pad">pad 3</span><span class="byte data">speed:f32</span><span class="byte data">battery:f32</span></div>
          <table>
            <thead><tr><th>특징</th><th>의미</th></tr></thead>
            <tbody>
              <tr><td>필드 header</td><td>일반 멤버마다 별도 header를 붙이지 않습니다.</td></tr>
              <tr><td>padding</td><td>Final과 마찬가지로 순서 기반 값 사이에 padding이 들어갑니다.</td></tr>
              <tr><td>타입 진화</td><td>기존 필드 뒤에 추가된 trailing field를 허용하는 전략입니다.</td></tr>
              <tr><td>주의점</td><td>XCDR1에서는 trailing 영역의 경계 표현이 XCDR2보다 명확하지 않습니다.</td></tr>
            </tbody>
          </table>
        </div>

        <div class="tab-panel">
          <h3>XCDR1 + Mutable: PL-CDR 스타일 member header 사용</h3>
          <div class="bytes"><span class="byte head">XCDR1 encap</span><span class="byte meta">PID #10 + len</span><span class="byte data">id:u32</span><span class="byte meta">PID #15 + len</span><span class="byte data">flag:u8</span><span class="byte pad">pad to header</span><span class="byte meta">PID #20 + len</span><span class="byte data">speed:f32</span><span class="byte meta">PID #30 + len</span><span class="byte data">battery:f32</span><span class="byte meta">sentinel</span></div>
          <table>
            <thead><tr><th>특징</th><th>의미</th></tr></thead>
            <tbody>
              <tr><td>필드 header</td><td>각 멤버 앞에 member ID와 길이 정보가 붙습니다.</td></tr>
              <tr><td>padding</td><td>짧은 flag 값을 쓴 뒤 다음 member header 정렬을 맞추는 padding이 들어갈 수 있습니다.</td></tr>
              <tr><td>타입 진화</td><td>Reader가 모르는 member ID는 길이를 보고 건너뛸 수 있습니다.</td></tr>
              <tr><td>오버헤드</td><td>Final/Appendable보다 payload가 커지고 구현도 복잡합니다.</td></tr>
            </tbody>
          </table>
        </div>

        <div class="tab-panel">
          <h3>XCDR2 + Final: plain CDR2 표현</h3>
          <div class="bytes"><span class="byte head">XCDR2 encap</span><span class="byte data">id:u32</span><span class="byte data">flag:u8</span><span class="byte pad">pad 3</span><span class="byte data">speed:f32</span><span class="byte data">battery:f32</span></div>
          <table>
            <thead><tr><th>특징</th><th>의미</th></tr></thead>
            <tbody>
              <tr><td>필드 header</td><td>없음. Final은 여전히 고정 구조를 전제로 합니다.</td></tr>
              <tr><td>padding</td><td>XCDR2 Final도 primitive 값의 alignment는 맞춥니다. flag 뒤 speed 앞 padding은 그대로 보입니다.</td></tr>
              <tr><td>XCDR1과 차이</td><td>기본 정렬/인코딩 규칙은 XCDR2 계열을 따르지만 진화 방식은 여전히 엄격합니다.</td></tr>
              <tr><td>선택 기준</td><td>구조 변경이 거의 없고 XCDR2 representation을 통일하고 싶을 때 적합합니다.</td></tr>
            </tbody>
          </table>
        </div>

        <div class="tab-panel">
          <h3>XCDR2 + Appendable: DHEADER로 전체 appendable 영역 길이 표시</h3>
          <div class="bytes"><span class="byte head">XCDR2 encap</span><span class="byte meta">DHEADER len</span><span class="byte data">id:u32</span><span class="byte data">flag:u8</span><span class="byte pad">pad 3</span><span class="byte data">speed:f32</span><span class="byte data">battery:f32</span></div>
          <table>
            <thead><tr><th>특징</th><th>의미</th></tr></thead>
            <tbody>
              <tr><td>필드 header</td><td>개별 필드마다 붙지는 않지만 구조 앞에 DHEADER가 붙습니다.</td></tr>
              <tr><td>padding</td><td>DHEADER 뒤의 본문 안에서도 각 필드 alignment를 맞춥니다. DHEADER 길이는 skip할 본문 경계를 알려주는 역할입니다.</td></tr>
              <tr><td>타입 진화</td><td>Reader는 자신이 아는 앞부분만 읽고 DHEADER 길이만큼 남은 데이터를 건너뛸 수 있습니다.</td></tr>
              <tr><td>XCDR1과 차이</td><td>Appendable skip 경계가 명시적이라 trailing field 처리 의도가 더 분명합니다.</td></tr>
            </tbody>
          </table>
        </div>

        <div class="tab-panel">
          <h3>XCDR2 + Mutable: DHEADER + EMHEADER로 영역 길이와 member ID를 표현</h3>
          <div class="bytes"><span class="byte head">XCDR2 encap</span><span class="byte meta">DHEADER (mutable size)</span><span class="byte meta">EMH #10</span><span class="byte data">id:u32</span><span class="byte meta">EMH #15</span><span class="byte data">flag:u8</span><span class="byte pad">pad to EMH</span><span class="byte meta">EMH #20</span><span class="byte data">speed:f32</span><span class="byte meta">EMH #30</span><span class="byte data">battery:f32</span></div>
          <table>
            <thead><tr><th>특징</th><th>의미</th></tr></thead>
            <tbody>
              <tr><td>delimited</td><td>맨 앞 4-byte <strong>DHEADER</strong>가 전체 mutable 영역의 byte 길이를 알려주어, sentinel 없이도 끝을 판단할 수 있습니다 (XCDR1 PL_CDR의 <code>0x3F02</code> sentinel과 대조). OMG XTypes 1.3 §7.4.3.4.2에서 PL_CDR2는 delimited type으로 정의됩니다.</td></tr>
              <tr><td>필드 header</td><td>각 멤버 앞에 EMHEADER가 붙고 member ID 기반으로 매칭합니다. wire 순서는 declaration 순서와 달라도 무방하지만, 일반적으로 writer는 declaration 순서를 따릅니다.</td></tr>
              <tr><td>padding</td><td>짧은 member 값 뒤에는 다음 EMHEADER 또는 다음 value의 alignment를 맞추기 위한 padding이 들어갈 수 있습니다.</td></tr>
              <tr><td>타입 진화</td><td>필드 순서 변경, 선택적 필드, 모르는 필드 skip에 가장 유연합니다.</td></tr>
              <tr><td>XCDR1과 차이</td><td>XCDR1 PL_CDR은 sentinel(<code>0x3F02</code>)로 끝을 표시하지만, PL_CDR2는 sentinel 없이 DHEADER 길이만으로 끝을 판단합니다.</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="callout good"><strong>정리:</strong> Final은 작고 엄격합니다. Appendable은 뒤에 추가되는 필드를 다루기 위한 전략이고, XCDR2에서는 DHEADER 때문에 skip 경계가 더 명확합니다. Mutable은 member ID 기반이며 XCDR2에서는 EMHEADER로 이 의도가 더 직접적으로 표현됩니다. Padding은 데이터가 아니라 다음 값이나 header를 정렬하기 위한 빈 바이트입니다.</div>
    `
  },
  {
    id: "dynamic",
    no: "06",
    title: "Language Binding",
    html: `
      <h2>06. Language Binding — Plain & Dynamic</h2>
      <p class="lead">Language Binding은 XTypes 4영역 중 마지막 — <strong>"애플리케이션이 Type과 Data 객체에 어떻게 접근하는가"</strong>를 정의합니다. 컴파일 타임에 타입을 아는 경우(Plain)와 모르는 경우(Dynamic), 두 가지 방식이 표준화되어 있습니다.</p>

      <table>
        <thead><tr><th>Binding</th><th>특징</th><th>장점</th><th>단점</th></tr></thead>
        <tbody>
          <tr><td><strong>Plain</strong></td><td>type → native struct/class. IDL→코드 생성</td><td>자연스러움 · 컴팩트 · 효율적</td><td>컴파일 타임 type 지식 필요 · 변경 시 재컴파일</td></tr>
          <tr><td><strong>Dynamic</strong></td><td>모든 type을 단일 <code>DynamicData</code> 컨테이너로</td><td>type 지식 불필요 · code-gen 불필요 · evolution 친화적</td><td>type-safety 없음 · 상대적 성능 |</td></tr>
        </tbody>
      </table>

      <h3>1) Plain Language Binding (간단히)</h3>
      <p>스펙 7.5.1은 IDL → C/C++/Java mapping을 재사용하고 XTypes에서 추가된 개념(<code>@optional</code>, <code>@external</code>, bitmask, map)에 대한 확장을 정의합니다. <strong>int2DDS는 Rust로 옮긴 형태</strong>로 <code>#[derive(DdsType)]</code> 매크로가 그 역할을 합니다 — 이 흐름은 <strong>05-B</strong>에서 이미 자세히 다뤘습니다.</p>

      <pre><code>// int2DDS Plain Binding 예시
#[derive(DdsType)]
struct SensorData {
    #[dds(key)] sensor_id: i32,
    temperature: f64,
    location: String,
}

let writer = publisher.create_datawriter::&lt;SensorData&gt;(&topic, ...)?;
writer.write(&SensorData { sensor_id: 1, temperature: 21.5, location: "lab-1".into() }, ...)?;
//          ^^^^^^^^^^^^^^^^^^^^^ 타입이 코드에 박혀 있음</code></pre>

      <p class="small">스펙 매핑: primitive는 platform typedef, <code>@optional</code>은 <code>std::optional</code>/<code>Option&lt;T&gt;</code>, <code>@external</code>은 smart pointer wrapper, bitmask는 정수+상수, map은 표준 라이브러리 map 또는 사양이 정의한 C API.</p>

      <h3>2) Dynamic Language Binding (메인)</h3>
      <p>컴파일 타임에 타입을 모른 채 sample을 읽고 쓰는 모델입니다. <strong>discovery로 받은 TypeObject</strong>(또는 IDL URI, 다른 DynamicType의 복사)로부터 런타임에 type schema를 만들고, 그 schema 위에 reflective getter/setter로 데이터를 다룹니다.</p>

      <div class="diagram">
        <div class="flow">
          <div class="node"><strong>TypeObject</strong><br /><span class="small">discovery에서 수신</span></div>
          <span class="arrow">→</span>
          <div class="node"><strong>DynamicTypeBuilderFactory</strong><br /><span class="small">type schema 빌드</span></div>
          <span class="arrow">→</span>
          <div class="node"><strong>DynamicType</strong><br /><span class="small">런타임 type 메타데이터</span></div>
          <span class="arrow">→</span>
          <div class="node"><strong>DynamicData</strong><br /><span class="small">필드를 이름·ID로 get/set</span></div>
        </div>
      </div>

      <h4>스펙이 정의한 핵심 클래스 (7.5.2)</h4>
      <table>
        <thead><tr><th>클래스</th><th>역할</th></tr></thead>
        <tbody>
          <tr><td><code>DynamicType</code></td><td>type의 schema 표현. name, kind, member descriptors, annotations introspection</td></tr>
          <tr><td><code>DynamicTypeBuilder</code></td><td>DynamicType을 단계적으로 구성: <code>add_member</code>, <code>apply_annotation</code>, <code>build()</code></td></tr>
          <tr><td><code>DynamicTypeBuilderFactory</code></td><td>(logical) singleton. URI/IDL/TypeObject로부터 builder를 만들어내는 진입점</td></tr>
          <tr><td><code>DynamicData</code></td><td>개별 sample. 필드를 이름 또는 MemberId로 get/set, <code>loan_value</code>로 nested 접근</td></tr>
          <tr><td><code>DynamicDataFactory</code></td><td>(logical) singleton. DynamicData 인스턴스 생성</td></tr>
          <tr><td><code>TypeDescriptor</code> · <code>MemberDescriptor</code> · <code>AnnotationDescriptor</code></td><td>builder에 넘기는 값 객체. type/member의 모든 속성을 담음</td></tr>
        </tbody>
      </table>

      <div class="tabs" data-tabs>
        <div class="tab-buttons">
          <button class="tab-button active">Type 만들기</button>
          <button class="tab-button">Data 읽기/쓰기</button>
          <button class="tab-button">TypeObject로 구성</button>
          <button class="tab-button">int2DDS 구현</button>
        </div>

        <div class="tab-panel active">
          <h4>DynamicTypeBuilderFactory로 새 타입 만들기</h4>
          <p>코드에서 직접 타입을 짜는 경우입니다. <code>DynamicTypeBuilderFactory</code>의 다양한 <code>create_*_type</code> operation을 조합합니다.</p>
          <pre><code>// 스펙 7.5.2.2의 operations (Table 48)
get_primitive_type(kind)                          // int32, float64 등
create_type(TypeDescriptor)                       // 직접 descriptor로 생성
create_type_copy(DynamicType)
create_type_w_type_object(TypeObject)             // ← discovery 시나리오
create_type_w_uri(url, type_name, include_paths)  // IDL 파일 참조
create_type_w_document(doc, type_name, paths)
create_string_type(bound)    / create_wstring_type(bound)
create_sequence_type(element_type, bound)
create_array_type(element_type, bound[])
create_map_type(key_type, element_type, bound)
create_bitmask_type(bound)</code></pre>
          <p>builder에 멤버를 추가한 뒤 <code>build()</code>로 완성합니다.</p>
          <pre><code>let mut builder = factory.create_type(TypeDescriptor {
    kind: TypeKind::Structure,
    name: "VehicleStatus".into(),
    extensibility: ExtensibilityKind::Appendable,
    ..Default::default()
});
builder.add_member(MemberDescriptor { id: 10, name: "vehicle_id".into(),
    type_: factory.get_primitive_type(TypeKind::UInt32), is_key: true, ..Default::default() })?;
builder.add_member(MemberDescriptor { id: 20, name: "speed".into(),
    type_: factory.get_primitive_type(TypeKind::Float32), ..Default::default() })?;
let dyn_type: DynamicType = builder.build();</code></pre>
        </div>

        <div class="tab-panel">
          <h4>DynamicData get/set</h4>
          <p>schema가 정해진 DynamicType으로 sample 객체를 만들고, 필드 이름이나 MemberId로 값을 다룹니다.</p>
          <pre><code>// 7.5.2.11 DynamicData operations (Table 58)
get_&lt;T&gt;_value(MemberId)            // primitive별 getter (int32, float64, string 등)
set_&lt;T&gt;_value(MemberId, value)
clear_value(MemberId)
loan_value(MemberId)        → DynamicData   // nested struct/seq 접근
return_loaned_value(loaned)
get_member_id_by_name(name) → MemberId
get_member_id_at_index(i)   → MemberId
equals(other)               → Boolean</code></pre>
          <pre><code>let data: DynamicData = factory.create_data(&dyn_type);

// MemberId로 set
let speed_id = data.get_member_id_by_name("speed");
data.set_float32_value(speed_id, 80.5)?;

// nested 멤버 접근 (loan)
let inner = data.loan_value(location_id)?;
inner.set_string_value(inner.get_member_id_by_name("name"), "lab-1".into())?;
data.return_loaned_value(inner)?;

// 이름으로 read
let id:    i32 = data.get("sensor_id")?;
let temp:  f64 = data.get("temperature")?;</code></pre>
          <div class="callout good">
            <strong>핵심 비교:</strong> Plain Binding은 <code>data.sensor_id = 1</code>처럼 <em>필드를 컴파일러가 안다</em>. Dynamic은 <code>data.get("sensor_id")</code>처럼 <em>이름이나 ID를 런타임에 lookup</em>한다. 같은 wire payload(XCDR)지만 위에서 보는 API가 다르다.
          </div>
        </div>

        <div class="tab-panel">
          <h4>TypeObject만으로 reader 만들기 (discovery 시나리오)</h4>
          <p>Dynamic Language Binding의 가장 큰 강점입니다. publisher가 어떤 타입을 쓰는지 모르는 상태에서, builtin discovery로 받은 <code>TypeObject</code>만 가지고 DataReader를 구성합니다.</p>
          <pre><code>// 1. discovery로 TypeObject 수신
let (type_object, _) = wait_for_type_object(&builtin_sub, "Sensor", ...)?;

// 2. 받은 TypeObject로 런타임 TypeSupport 구성 (컴파일 타임 struct 없음!)
let ts = Arc::new(participant.create_dynamic_type_from_type_object(type_object)?);

let topic  = participant.create_topic_dynamic("Sensor", ts.clone(), ...)?;
let reader = subscriber.create_datareader_dynamic(&topic, ts.clone(), ...)?;

// 3. 필드를 "이름"으로 읽음
for sample in reader.take(...)? {
    let data = sample.data()?;                       // DynamicData
    let id:   i32 = data.get("sensor_id")?;
    let temp: f64 = data.get("temperature")?;
    println!("{id} = {temp}");
}</code></pre>
          <p class="small">이 흐름은 int2DDS TCP relay나 generic recorder, 시각화 도구처럼 <strong>어떤 Topic이든 받아서 처리해야 하는</strong> 컴포넌트에서 그대로 쓰입니다.</p>
        </div>

        <div class="tab-panel">
          <h4>int2DDS의 Dynamic 구현 매핑</h4>
          <p>int2DDS의 <code>dds/src/xtypes/</code> 아래에 Dynamic Binding이 그대로 옮겨져 있습니다.</p>
          <table>
            <thead><tr><th>스펙 클래스</th><th>int2DDS 파일</th><th>핵심 타입</th></tr></thead>
            <tbody>
              <tr><td><code>DynamicType</code></td><td><code>dds/src/xtypes/dynamic_type.rs</code></td><td><code>pub struct DynamicType</code>, <code>DynamicTypeKind</code>, <code>PrimitiveKind</code></td></tr>
              <tr><td><code>TypeDescriptor</code> / <code>MemberDescriptor</code></td><td>같은 파일</td><td><code>StructDescriptor</code>, <code>MemberDescriptor</code>, <code>EnumDescriptor</code></td></tr>
              <tr><td><code>DynamicData</code></td><td><code>dds/src/xtypes/dynamic_data.rs</code></td><td><code>pub struct DynamicData</code>, <code>pub enum DynamicValue</code></td></tr>
              <tr><td>DataReader/Writer 통합</td><td><code>dds/src/xtypes/dynamic_type_support.rs</code></td><td><code>DynamicTypeSupport</code></td></tr>
              <tr><td>XCDR ↔ DynamicData 변환</td><td><code>dds/src/xtypes/dynamic_serialization.rs</code></td><td>—</td></tr>
              <tr><td>실행 예제</td><td><code>dds/examples/xtypes/dynamic_type_publisher.rs</code><br /><code>dds/examples/xtypes/dynamic_type_subscriber.rs</code></td><td>—</td></tr>
            </tbody>
          </table>
          <pre><code>// dds/src/xtypes/dynamic_data.rs
pub struct DynamicData {
    // type schema와 멤버 값을 함께 들고 있음
}

pub enum DynamicValue {
    // primitive variants + nested DynamicData
    Bool(bool), Int8(i8), Int16(i16), Int32(i32), Int64(i64),
    UInt8(u8), UInt16(u16), UInt32(u32), UInt64(u64),
    Float32(f32), Float64(f64),
    String(String),
    Sequence(Vec&lt;DynamicValue&gt;),
    Nested(DynamicData),
    // ...
}

impl DynamicData {
    pub fn get&lt;T: FromDynamicValue&gt;(&self, name: &str) -&gt; Option&lt;T&gt; { ... }
    pub fn set&lt;T: IntoDynamicValue&gt;(&mut self, name: &str, value: T) { ... }
}</code></pre>
        </div>
      </div>

      <div class="callout good">
        <strong>요약:</strong> Plain Binding은 컴파일 타임에 타입을 박아 넣어 빠르고 안전합니다. Dynamic Binding은 같은 wire payload를 런타임 schema(DynamicType)와 reflective container(DynamicData)로 다뤄, 모르는 타입도 받을 수 있게 합니다. 호환성 판정(<strong>03</strong>의 4))이 이 schema 정보를 입력으로 쓰고, discovery(<strong>07</strong>)는 schema(TypeObject)를 실어 나릅니다.
      </div>
    `
  },
  {
    id: "sedp-xtypes-params",
    no: "07",
    title: "SEDP XTypes 파라미터",
    html: `
      <h2>07. SEDP에 필요한 XTypes 관련 파라미터</h2>
      <p class="lead">
        SEDP(Simple Endpoint Discovery Protocol)는 DataWriter/DataReader 정보를 PL-CDR
        <strong>ParameterList</strong>에 담아 builtin topic(<code>DCPSPublication</code>,
        <code>DCPSSubscription</code>)으로 announce 합니다. XTypes는 이 ParameterList에
        <strong>타입 식별과 호환성 판단에 필요한 4개의 PID</strong>를 추가합니다.
      </p>

      <div class="callout good">
        <strong>한 줄 요약:</strong> XTypes 시대의 SEDP는 “TopicName/TypeName”만으로 매칭하지 않습니다.
        TypeInformation(hash), TypeObject(구조), DataRepresentation(인코딩 협상),
        TypeConsistencyEnforcement(coercion 정책)를 함께 교환해야 Writer와 Reader가 안전하게 연결됩니다.
      </div>

      <div class="accordion">
        <div class="acc-item">
          <button class="acc-title">SEDP ParameterList 안의 XTypes 파라미터 한눈에 보기 <span>＋</span></button>
          <div class="acc-body">
            <table>
              <thead>
                <tr>
                  <th>PID</th>
                  <th>이름</th>
                  <th>출처</th>
                  <th>대상</th>
                  <th>역할</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>0x0005</code></td>
                  <td>PID_TOPIC_NAME</td>
                  <td>RTPS 2.5 Table 9.18</td>
                  <td>Pub / Sub</td>
                  <td>레거시. Topic 이름 기반 1차 매칭에 그대로 쓰입니다.</td>
                </tr>
                <tr>
                  <td><code>0x0007</code></td>
                  <td>PID_TYPE_NAME</td>
                  <td>RTPS 2.5 Table 9.18</td>
                  <td>Pub / Sub</td>
                  <td>레거시. IDL 타입 이름 기반 1차 매칭. XTypes가 켜지면 hash 기반으로 보완됩니다.</td>
                </tr>
                <tr>
                  <td><code>0x0060</code></td>
                  <td>PID_TYPE_MAX_SIZE_SERIALIZED</td>
                  <td>RTPS 2.5 Table 9.18</td>
                  <td>Pub / Sub</td>
                  <td>해당 타입을 직렬화했을 때의 최대 byte 길이. buffer 사전 할당과 fragmentation 판단에 사용합니다.</td>
                </tr>
                <tr>
                  <td><code>0x0075</code></td>
                  <td>PID_TYPE_INFORMATION</td>
                  <td>DDS-XTypes 1.2~1.3</td>
                  <td>Pub / Sub</td>
                  <td>TypeIdentifier(hash)와 의존 타입의 hash 목록을 묶은 TypeInformation 구조체. 코드 생성 없이 타입을 식별합니다.</td>
                </tr>
                <tr>
                  <td><code>0x0069</code></td>
                  <td>PID_TYPE_ID_V1 <span class="tag warn">legacy</span></td>
                  <td>DDS-XTypes 1.1</td>
                  <td>Pub / Sub</td>
                  <td>XTypes 1.1 호환용. TypeIdentifier 하나만 직접 직렬화. XTypes 1.2부터는 0x0075로 대체. int2DDS는 현재 builtin topic data의 <code>type_identifier</code> 필드를 이 PID로 직렬화합니다.</td>
                </tr>
                <tr>
                  <td><code>0x0072</code></td>
                  <td>PID_TYPE_OBJECTV1 <span class="tag warn">legacy</span></td>
                  <td>DDS-XTypes 1.1~1.3</td>
                  <td>Pub / Sub</td>
                  <td>XTypes 1.1 호환용 TypeObject 직렬화. XTypes 1.2부터는 TypeLookup으로 가져오므로 보통 생략 가능합니다.</td>
                </tr>
                <tr>
                  <td><code>0x0073</code></td>
                  <td>PID_DATA_REPRESENTATION</td>
                  <td>DDS-XTypes 1.3</td>
                  <td>Pub / Sub</td>
                  <td>지원 가능한 인코딩 목록. Writer의 offered 중 <strong>첫 번째</strong>가 Reader requested 안에 들어 있어야 매칭됩니다(§7.6.3.1.2). 미지정 시 default는 <code>[XCDR1]</code>이라, XCDR2를 쓰려면 양쪽 모두 명시해야 합니다.</td>
                </tr>
                <tr>
                  <td><code>0x0074</code></td>
                  <td>PID_TYPE_CONSISTENCY_ENFORCEMENT</td>
                  <td>DDS-XTypes 1.3</td>
                  <td>Sub 전용</td>
                  <td>Reader가 어느 정도의 coercion을 허용할지 알리는 정책. assignability 판단의 기준이 됩니다.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="acc-item">
          <button class="acc-title">int2DDS의 PID 정의 한 곳에서 보기 <span>＋</span></button>
          <div class="acc-body">
            <p>int2DDS는 모든 PID를 <code>dds/src/rtps/common/parameters.rs</code>의 <code>enum ParameterId</code>에 모아두고, 코멘트에 “DDS-XTypes 1.1 ~ 1.3”과 어떤 PID가 XTypes 영역인지 표기합니다.</p>
            <pre><code>// dds/src/rtps/common/parameters.rs
/*
DDS-XTypes 1.1 ~ 1.3 - 0x0069, 0x0072, 0x0073, 0x0074, 0x0075, 0x0076
DDS-Security 1.1     - 0x1000 ~ 0x1FFF, 0x5000 ~ 0x5FFF
DDS-RPC 1.0          - 0x0080, 0x0081, 0x0082, 0x0083
*/
#[derive(Debug, Clone, Copy, PartialEq, Eq, Readable, Writable, EnumIter)]
#[repr(u16)]
pub enum ParameterId {
    // ... 표준 RTPS PID ...
    PidTopicName              = 0x0005,
    PidTypeName               = 0x0007,
    PidTypeMaxSizeSerialized  = 0x0060,

    /* DDS-XTypes 1.1 legacy */
    PidTypeIdV1               = 0x0069,  // legacy TypeIdentifier (XTypes 1.1)
    PidTypeObject             = 0x0072,  // legacy TypeObject V1

    /* DDS-XTypes 1.2~1.3 */
    PidDataRepresentation     = 0x0073,
    PidTypeConsistencyEnforcement = 0x0074,
    PidTypeInformation        = 0x0075,  // 표준 TypeInformation
    // ...
}</code></pre>
          </div>
        </div>
      </div>

      <div class="tabs" data-tabs>
        <div class="tab-buttons">
          <button class="tab-button active">TypeInformation (0x0075)</button>
          <button class="tab-button">TypeObject (0x0072)</button>
          <button class="tab-button">DataRepresentation (0x0073)</button>
          <button class="tab-button">TypeConsistencyEnforcement (0x0074)</button>
          <button class="tab-button">레거시 TopicName / TypeName</button>
        </div>

        <div class="tab-panel active">
          <h3>PID_TYPE_INFORMATION (0x0075)</h3>
          <p>
            TypeIdentifier(EquivalenceHash)와 의존 타입의 hash 목록을 묶은 구조체입니다.
            “이 endpoint가 사용하는 타입은 hash X이고, 그 타입을 풀려면 hash Y, Z의 type lookup이 필요하다”라는 정보를
            한 파라미터로 알립니다. Reader는 이 hash로 같은 타입의 다른 vendor/언어 endpoint도 식별할 수 있습니다.
          </p>
          <p><strong>int2DDS에서 정의된 데이터 모델</strong></p>
          <pre><code>// dds/src/xtypes/type_object.rs
pub struct TypeInformation {
    pub minimal:  TypeIdentifierWithDependencies, // EK_MINIMAL hash + deps
    pub complete: TypeIdentifierWithDependencies, // EK_COMPLETE hash + deps
}

impl TypeInformation {
    pub fn from_type_identifier(type_id: TypeIdentifier) -> Self {
        let tws = TypeIdentifierWithSize::new(type_id.clone(), 0);
        Self {
            minimal:  TypeIdentifierWithDependencies::new(
                          TypeIdentifierWithSize::new(type_id, 0)),
            complete: TypeIdentifierWithDependencies::new(tws),
        }
    }
}</code></pre>
          <p><strong>SEDP 직렬화 경로</strong>: <code>dds/src/serialize/pl_cdr/pl_cdr_serialize.rs</code>에서
            <code>TypeIdentifier</code>를 <code>TypeInformation</code>으로 감싼 뒤 <code>PidTypeInformation</code>으로 추가합니다.</p>
          <pre><code>// TypeInformation (DDS-XTypes)
if let Some(type_id) = &self.type_identifier {
    let type_info = crate::xtypes::TypeInformation::from_type_identifier(type_id.clone());
    parameters.push(PlCdrParameter {
        id:    ParameterId::PidTypeInformation,    // 0x0075
        value: ParameterValue::TypeInformation(type_info),
    });
}</code></pre>
        </div>

        <div class="tab-panel">
          <h3>PID_TYPE_OBJECT (0x0072)</h3>
          <p>
            구조체의 필드 목록, member ID, key 표시, bound 정보, extensibility(Final/Appendable/Mutable),
            annotation을 모두 담는 “타입 구조 그 자체”입니다. PL-CDR parameter value 안에서는 XCDR2로 다시 직렬화되며,
            EK_MINIMAL 또는 EK_COMPLETE 표식이 앞에 붙습니다.
          </p>
          <p>
            int2DDS의 <code>PlCdrSerializer::serialize_parameter_value</code>는 TypeObject를 별도 XCDR2 직렬화 함수에
            맡기고, 결과 byte를 그대로 PL-CDR value 영역에 끼워 넣은 뒤 4-byte 정렬 padding을 붙입니다.
          </p>
          <pre><code>// dds/src/serialize/pl_cdr/pl_cdr_serialize.rs
ParameterValue::TypeObject(type_obj) =&gt; {
    // TypeObject: XCDR2 직렬화 결과를 그대로 사용 (EK_MINIMAL/EK_COMPLETE marker 포함)
    buffer.extend_from_slice(&type_obj.serialize());
    let padding = (4 - (buffer.len() % 4)) % 4;
    if padding &gt; 0 {
        buffer.extend(std::iter::repeat_n(0u8, padding));
    }
}</code></pre>
          <p>
            Builtin topic data가 PL-CDR로 나갈 때 TypeObject는 “있을 수도, 없을 수도 있는” optional 필드로 표시됩니다.
            상대측이 이미 같은 hash로 TypeObject를 알고 있다면 type lookup으로 가져오면 되기 때문입니다.
          </p>
          <pre><code>// dds/src/common/builtin/topic/publication_builtin_topic_data.rs
#[dds(id = 0x0073)] // PidDataRepresentation
data_representation: DataRepresentationQosPolicy,
#[dds(optional, id = 0x0069)] // PidTypeIdV1 (XTypes 1.1 legacy)
type_identifier: Option&lt;TypeIdentifier&gt;,
#[dds(optional, id = 0x0072)] // PidTypeObjectV1 (XTypes 1.1 legacy)
type_object: Option&lt;TypeObject&gt;,</code></pre>
          <div class="callout warn">
            <strong>표준 차이:</strong> int2DDS는 현재 builtin topic data 필드를 XTypes 1.1 legacy PID
            (<code>0x0069</code>, <code>0x0072</code>)로 직렬화합니다. XTypes 1.2+ 표준은
            <code>PID_TYPE_INFORMATION (0x0075)</code>에 TypeIdentifier+의존성을 묶어 보내는 흐름을 정의하고,
            int2DDS의 <code>pl_cdr_serialize.rs</code>는 그 표준 흐름도 추가로 만들어 동봉합니다
            (앞서 보인 <code>ParameterId::PidTypeInformation</code> 직렬화 경로).
          </div>
        </div>

        <div class="tab-panel">
          <h3>PID_DATA_REPRESENTATION (0x0073)</h3>
          <p>
            “나는 어떤 인코딩 포맷을 받을/보낼 수 있는가?”를 알리는 sequence입니다.
            Writer와 Reader가 적어도 한 가지 공통 포맷을 가져야 매칭이 성립합니다.
            매칭 후에는 Writer가 선택한 포맷으로 sample이 직렬화되어 나갑니다.
          </p>
          <p><strong>int2DDS의 ID enum과 정책 구조</strong></p>
          <pre><code>// dds/src/dcps/infrastructure/qos_policy.rs
pub enum DataRepresentationId {
    #[default]
    XcdrDataRepresentation  = 0, // XCDR1 (legacy)
    XmlDataRepresentation   = 1, // XML (미지원)
    Xcdr2DataRepresentation = 2, // XCDR2 (권장)
}

pub struct DataRepresentationQosPolicy {
    pub value: Vec&lt;DataRepresentationId&gt;,
}</code></pre>
          <p>PL-CDR로 나갈 때는 CDR sequence처럼 “길이 + u16 list + 4-byte padding”으로 직렬화됩니다.</p>
          <pre><code>// dds/src/serialize/pl_cdr/pl_cdr_serialize.rs
ParameterValue::DataRepresentation(data_rep) =&gt; {
    // CDR sequence format: length + data
    self.write_u32(&mut buffer, data_rep.value.len() as u32);
    for rep_id in &data_rep.value {
        self.write_u16(&mut buffer, *rep_id as u16);
    }
    let padding = (4 - (buffer.len() % 4)) % 4;
    if padding &gt; 0 {
        buffer.extend(std::iter::repeat_n(0u8, padding));
    }
}</code></pre>
          <div class="callout warn">
            <strong>주의:</strong> <code>DataRepresentationQosPolicy::default()</code>는 빈 vec이 아니라
            <code>vec![XcdrDataRepresentation]</code>입니다. SEDP에 비어 있는 값을 실어 보내면 상대가 “지원 포맷 없음”으로
            해석할 수 있어, int2DDS는 빈 값일 때 파라미터 자체를 빼고 보냅니다.
          </div>
        </div>

        <div class="tab-panel">
          <h3>PID_TYPE_CONSISTENCY_ENFORCEMENT (0x0074)</h3>
          <p>
            <strong>Subscription에만 들어가는</strong> 파라미터입니다. Reader가 “Writer 타입과 100% 같은 타입만 받겠다”
            라고 할지, 아니면 “호환되는 타입은 coercion을 허용해서 받겠다”라고 할지를 결정합니다.
            sequence/string bound 무시 여부, member 이름 무시 여부, type widening 차단 여부도 함께 보냅니다.
          </p>
          <p><strong>int2DDS 정책 구조</strong></p>
          <pre><code>// dds/src/dcps/infrastructure/qos_policy.rs
pub enum TypeConsistencyKind {
    DisallowTypeCoercion = 0, // 엄격 - 타입이 완전히 같아야 함
    #[default]
    AllowTypeCoercion    = 1, // 호환 가능한 타입까지 허용 (XTypes 기본값)
}

pub struct TypeConsistencyEnforcementQosPolicy {
    pub kind: TypeConsistencyKind,
    pub ignore_sequence_bounds: bool,
    pub ignore_string_bounds:   bool,
    pub ignore_member_names:    bool, // hash 기반 매칭 사용
    pub prevent_type_widening:  bool,
    pub force_type_validation:  bool, // hash가 같아도 TypeObject 비교
}</code></pre>
          <p><strong>SEDP PL-CDR으로 직렬화될 때의 byte layout</strong>: kind(u16) + bool 5개 + padding 1바이트로 총 8바이트입니다.</p>
          <pre><code>// dds/src/serialize/pl_cdr/pl_cdr_serialize.rs
ParameterValue::TypeConsistencyEnforcement(tce) =&gt; {
    // TypeConsistencyEnforcementQosPolicy: kind(2) + 5 bools(5) + padding(1) = 8 bytes
    self.write_u16(&mut buffer, tce.kind as u16);
    buffer.push(if tce.ignore_sequence_bounds { 1 } else { 0 });
    buffer.push(if tce.ignore_string_bounds   { 1 } else { 0 });
    buffer.push(if tce.ignore_member_names    { 1 } else { 0 });
    buffer.push(if tce.prevent_type_widening  { 1 } else { 0 });
    buffer.push(if tce.force_type_validation  { 1 } else { 0 });
    buffer.push(0); // padding to 8 bytes total
}</code></pre>
          <p>SubscriptionBuiltinTopicData에는 처음부터 이 필드가 들어 있고, 0x0074 PID로 직접 매핑되어 있습니다.</p>
          <pre><code>// dds/src/common/builtin/topic/subscription_builtin_topic_data.rs
#[dds(id = 0x0073)] // PidDataRepresentation
data_representation: DataRepresentationQosPolicy,
#[dds(optional, id = 0x0069)] // PidTypeIdV1 (XTypes 1.1 legacy)
type_identifier: Option&lt;TypeIdentifier&gt;,
#[dds(optional, id = 0x0072)] // PidTypeObjectV1 (XTypes 1.1 legacy)
type_object: Option&lt;TypeObject&gt;,
#[dds(id = 0x0074)] // PidTypeConsistencyEnforcement
type_consistency_enforcement: TypeConsistencyEnforcementQosPolicy,</code></pre>
        </div>

        <div class="tab-panel">
          <h3>레거시 PID_TOPIC_NAME / PID_TYPE_NAME</h3>
          <p>
            XTypes 도입 이전부터 존재한 파라미터입니다. XTypes가 활성화돼도 사라지지 않고
            <strong>“이름 기반 1차 매칭”</strong>으로 계속 쓰입니다. 같은 Topic 이름 + 같은 Type 이름인 endpoint들끼리만
            TypeInformation/TypeObject 비교 단계로 넘어갑니다.
          </p>
          <pre><code>// dds/src/serialize/pl_cdr/pl_cdr_serialize.rs (SEDP subscription 생성 헬퍼)
RtpsMessageBuilder::new(true)
    .add_parameter(PlCdrParameter {
        id:    ParameterId::PidTopicName,   // 0x0005
        value: ParameterValue::TopicName(topic_name),
    })
    .add_parameter(PlCdrParameter {
        id:    ParameterId::PidTypeName,    // 0x0007
        value: ParameterValue::TypeName(type_name),
    })
    .add_parameter(/* PidReliability ... */)
    .add_parameter(/* PidDurability ... */)
    .build()</code></pre>
        </div>
      </div>

    `
  },
  {
    id: "examples",
    no: "08",
    title: "Pub-Sub 예제",
    html: `
      <h2>08. XTypes로 진행할 수 있는 Pub-Sub 예제</h2>
      <p class="lead">이 섹션은 두 개의 인터랙티브 위젯으로 구성됩니다. 첫 번째 위젯에서 Writer/Reader QoS와 타입 진화 시나리오를 직접 바꿔보며 매칭 결과를 관찰하고, 두 번째 위젯에서 SEDP 패킷의 PL-CDR 바이트를 PID 단위로 파싱해봅니다.</p>

      <h3>예제 A. XTypes 호환성 체커</h3>
      <p>아래 노브를 바꿔보면서 "이 조합이 매칭될까?"를 예측한 뒤 실제 결과와 이유를 확인하세요. 매칭 규칙은 DDS-XTypes 1.3 §7.2.4.4 (Assignability)와 int2DDS의 <code>TypeConsistencyEnforcementQosPolicy</code>를 단순화한 모델입니다.</p>
      <div class="callout">
        <strong>시나리오 그룹:</strong>
        <ul>
          <li><b>Writer 측 변화</b> — Writer 쪽에서 필드를 추가/삭제. trailing 필드가 늘면 Reader는 무시할 수 있는지가 관건.</li>
          <li><b>Reader 측 변화</b> — Reader 쪽에서 필드를 추가/삭제. Reader가 새로 요구하는 필드가 <code>required</code>인지 <code>@optional</code>인지에 따라 결과가 달라지고, Reader가 필드를 지우면 Writer가 보낸 바이트를 skip만 하면 되는지 봅니다.</li>
          <li><b>양측 타입 표현 차이</b> — 같은 멤버라도 타입/이름/bound가 어긋난 경우. <code>TypeConsistencyEnforcement</code> 완화 플래그에 따라 매칭 여부가 갈립니다.</li>
        </ul>
        Assignability는 본질적으로 비대칭 관계(<code>T_writer ⊑ T_reader</code>)이므로, Writer 측 add ↔ Reader 측 remove는 짝을 이루고, Reader 측 add는 Writer 측 add와는 전혀 다른 동작을 보입니다.
      </div>

      <div id="xtypes-checker" class="widget">
        <div class="widget-controls">
          <div class="control-group control-group-narrow">
            <div class="control-label">DataRepresentation</div>
            <div class="sub-row stacked">
              <span class="sub-label">Writer</span>
              <div class="chip-row">
                <label class="radio-chip"><input type="checkbox" name="w-rep" value="xcdr1"/> XCDR1</label>
                <label class="radio-chip"><input type="checkbox" name="w-rep" value="xcdr2" checked/> XCDR2</label>
              </div>
            </div>
            <div class="sub-row stacked">
              <span class="sub-label">Reader</span>
              <div class="chip-row">
                <label class="radio-chip"><input type="checkbox" name="r-rep" value="xcdr1"/> XCDR1</label>
                <label class="radio-chip"><input type="checkbox" name="r-rep" value="xcdr2" checked/> XCDR2</label>
              </div>
            </div>
          </div>

          <div class="control-group">
            <div class="control-label">TypeConsistencyEnforcement (Reader)</div>
            <div class="sub-row">
              <span class="sub-label">Kind</span>
              <select id="tce-kind">
                <option value="allow" selected>AllowTypeCoercion (기본)</option>
                <option value="disallow">DisallowTypeCoercion</option>
              </select>
            </div>
            <div class="sub-row stacked">
              <span class="sub-label">완화</span>
              <div class="chip-col">
                <label class="radio-chip"><input type="checkbox" id="tce-ignore-names"/> ignore_member_names</label>
                <label class="radio-chip"><input type="checkbox" id="tce-ignore-strbnd" checked/> ignore_string_bounds</label>
                <label class="radio-chip"><input type="checkbox" id="tce-prevent-widening"/> prevent_type_widening</label>
              </div>
            </div>
          </div>

          <div class="control-group control-group-wide">
            <div class="control-label">Extensibility (양쪽 동일)</div>
            <div class="chip-row">
              <label class="radio-chip"><input type="radio" name="ext" value="final"/> @final</label>
              <label class="radio-chip"><input type="radio" name="ext" value="appendable" checked/> @appendable</label>
              <label class="radio-chip"><input type="radio" name="ext" value="mutable"/> @mutable</label>
            </div>
            <div class="control-label" style="margin-top: .9rem;">타입 진화 시나리오 (Writer / Reader 변화)</div>
            <select id="scenario-select">
              <option value="identical">변경 없음 (baseline)</option>
              <optgroup label="Writer 측 변화">
                <option value="add_trailing" selected>Writer가 끝에 필드 추가 (required)</option>
                <option value="remove_trailing">Writer가 끝 필드 삭제</option>
                <option value="add_optional">Writer가 @optional 필드 추가</option>
              </optgroup>
              <optgroup label="Reader 측 변화">
                <option value="reader_add_required">Reader가 끝에 required 필드 추가</option>
                <option value="reader_add_optional">Reader가 끝에 @optional 필드 추가</option>
                <option value="reader_remove_trailing">Reader가 끝 필드 삭제</option>
              </optgroup>
              <optgroup label="양측 타입 표현 차이">
                <option value="reorder">필드 순서 변경 (mutable에서만 유효)</option>
                <option value="widen_type">타입 widening (int32 → int64)</option>
                <option value="rename">동일 member_id, 이름만 변경</option>
                <option value="string_bound">string bound 변경</option>
                <option value="optional_required_mismatch">@optional ↔ required 불일치</option>
                <option value="mutable_id_mismatch">@id 매핑 불일치 (@mutable에서 PID-기반 매칭 실패)</option>
              </optgroup>
            </select>
          </div>
        </div>

        <div class="compare" style="grid-template-columns: 1fr 1fr;">
          <div class="lane">
            <h3>Writer IDL</h3>
            <div id="writer-fields" class="field-list"></div>
          </div>
          <div class="lane">
            <h3>Reader IDL</h3>
            <div id="reader-fields" class="field-list"></div>
          </div>
        </div>

        <div class="widget-result">
          <div id="match-verdict" class="match-verdict"></div>
          <ul id="match-reasoning" class="reasoning"></ul>
        </div>

        <details class="snippet-toggle">
          <summary>현재 설정에 해당하는 int2DDS Rust 코드 보기</summary>
          <pre><code id="match-snippet"></code></pre>
        </details>
      </div>

      <h3>예제 B. PL-CDR PID 인스펙터</h3>
      <p>SEDP DATA 서브메시지에서 빠져나온 ParameterList의 바이트를 붙여넣으면 PID 단위로 파싱해 보여줍니다. 사용된 PID 이름 매핑은 int2DDS의 <code>dds/src/rtps/common/parameters.rs</code> <code>enum ParameterId</code>와 동일합니다.</p>

      <div id="pid-inspector" class="widget">
        <div class="widget-controls" style="margin-bottom: .8rem;">
          <div class="control-group">
            <div class="control-label">샘플 로드</div>
            <button class="tab-button" data-sample="sedp_pub" type="button">SEDP publication</button>
            <button class="tab-button" data-sample="tce_sample" type="button">+ TypeConsistencyEnforcement</button>
            <button class="tab-button" data-sample="inline_qos" type="button">Inline QoS (KeyHash)</button>
            <button class="tab-button" data-clear="1" type="button">Clear</button>
          </div>
        </div>

        <textarea id="pid-hex-input" class="pid-input" rows="6" spellcheck="false"
          placeholder="hex bytes here, e.g. 00 03 00 00 05 00 18 00 0B 00 00 00 ..."></textarea>

        <div id="pid-status" class="pid-status"></div>
        <div id="pid-output" class="pid-output"></div>
      </div>

      <div class="callout warn">
        <strong>읽는 법:</strong> 각 행은 한 개의 Parameter (TLV). <code>PID(2B) + length(2B) + value(length B, 4-byte aligned)</code> 형태로 이어 붙어 있고, <code>PidSentinel(0x0001)</code>을 만나면 끝납니다. <span class="tag good">XTypes</span> 태그가 붙은 PID 4개(0x0075, 0x0072, 0x0073, 0x0074)가 이번 세미나의 주제입니다. (0x0069 PidTypeIdV1은 XTypes 1.1 legacy로 int2DDS 구현에서도 보조 매핑됩니다)
      </div>

      <pre><code>// dds/src/rtps/common/parameters.rs (관련 enum 정의)
pub enum ParameterId {
    PidTopicName              = 0x0005,
    PidTypeName               = 0x0007,
    // ... 생략 ...
    PidTypeInformation        = 0x0075,  // XTypes 1.2~1.3
    PidTypeIdV1               = 0x0069,  // XTypes 1.1 legacy
    PidTypeObject             = 0x0072,  // XTypes
    PidDataRepresentation     = 0x0073,  // XTypes
    PidTypeConsistencyEnforcement = 0x0074, // XTypes
    PidSentinel               = 0x0001,
}</code></pre>
    `
  }
];
