# 산타의 선물 찾기

집 안 곳곳에 QR 카드를 숨겨두고, 아이들이 휴대폰으로 찍으며 문제를 풀어 숫자 자물쇠를 여는 크리스마스 방탈출 웹앱입니다.

- 설계: `docs/superpowers/specs/2026-12-15-santa-escape-design.md`
- 구현 계획: `docs/superpowers/plans/2026-12-15-santa-escape.md`

## 처음 한 번: 배포 켜기

1. GitHub 저장소 → **Settings → Pages**
2. **Source**를 **GitHub Actions**로 바꿉니다.
3. 이후 push할 때마다 자동으로 `https://five-crystal.github.io/QRgame/` 에 올라갑니다.

작업 브랜치(`claude/...`)에서 배포가 거절되면 **Settings → Environments → github-pages**의 배포 허용 브랜치에 그 브랜치를 추가하거나, main에 합친 뒤 배포합니다.

## 개발

```bash
npm install
npm run dev     # 같은 Wi-Fi의 폰에서 https://<PC IP>:5173/QRgame/ 접속 (인증서 경고는 통과)
npm test
npm run build
```
