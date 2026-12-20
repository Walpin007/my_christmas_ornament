# 나는 어떤 오너먼트일까?
Vercel 정적 사이트와 Node API, Supabase PostgreSQL로 구성됩니다. 기존 배포에서는 DB 초기화를 다시 실행하지 마세요.

- public 폴더에 설문, 3D 트리와 재질 이미지가 있습니다.
- api/tree.js에서 브라우저별 UUID를 해시한 뒤 Supabase RPC를 호출합니다. 기록 삭제 전 비공개 열쇠 카드를 보관하면 홈에서 이미지나 코드로 기존 트리를 복구할 수 있습니다. 기기에 저장된 설문 답변은 복구되지 않습니다.
- 새 장식을 걸 때 125비트 난수 코드를 기기에서 만들고 기존 사용자는 내 열쇠에서 발급합니다. DB에는 코드의 해시만 저장합니다. 재발급은 이전 코드를 무효화하며 연결된 기기는 유지됩니다. 초대 링크와 별개로 보관하세요.
- QR 처리는 기기에서만 수행합니다. public/qr.js는 qrcode-generator 1.4.4와 jsQR 1.4.0을 번들한 모듈입니다. 라이선스는 public/qr-licenses.txt에 있습니다.
- 최초 초대자의 직접 참여자와 내가 초대한 사람까지 보입니다. 동의한 다른 그룹의 장식은 한국 날짜 기준으로 추첨합니다.
- Vercel에는 SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, TREE_GATE 세 가지 서버 환경 변수가 필요합니다. 개발용은 별도 DB 사용을 권장합니다.
- 새 DB에서만 안전한 무작위 32바이트를 hex 문자열로 생성해 TREE_GATE로 설정하고 해당 문자열의 SHA-256 hex를 db/setup.sql의 __GATE_HASH__ 자리에 넣어 실행합니다. 키 원문은 커밋하지 마세요.
- Node 22 이상에서 npm test로 API와 화면 동기화를 검사합니다. tests/tree.sql은 별도 테스트 DB의 키를 __TEST_GATE__에 주입하여 실행합니다. 데이터 변경은 롤백됩니다.
- Vercel의 프로젝트 루트는 저장소 최상위, 프레임워크는 Other, 출력 폴더는 public입니다. 운영 주소를 유지해야 기존 초대 링크와 브라우저 소유권이 유지됩니다.
