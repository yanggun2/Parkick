# Parkick 신기술세미나 Docker 실습

Parkick은 공유 개인형 이동장치(PM)의 불법주차 신고를 접수하고 신고 처리 결과 조회와 관리자·수거자 업무를 지원합니다. 실습은 Nginx가 제공하는 React 화면, Express API, PostgreSQL 16으로 구성됩니다. Prisma 마이그레이션과 실습용 기관·지역·신고 유형 등록이 끝난 뒤 API가 시작됩니다.

## 빌드 및 실행

기존 실습과 별도 디렉터리에서 실행합니다. Docker Engine, Docker Compose v2, OpenSSL이 필요합니다.

1. 프로젝트 루트에서 실습용 비밀번호와 암호화 키를 한 번 생성합니다. 같은 볼륨을 사용하는 동안 이 파일을 보관합니다.

   ```sh
   if [ ! -e .env.docker ]; then
     (
       umask 077
       {
         printf 'PARKICK_DB_PASSWORD=%s\n' "$(openssl rand -hex 24)"
         printf 'PHONE_ENCRYPTION_KEY=%s\n' "$(openssl rand -base64 32)"
         printf 'PHONE_LOOKUP_HMAC_KEY=%s\n' "$(openssl rand -base64 32)"
       } > .env.docker
     )
   fi
   ```

2. 설정을 검증하고 앱 이미지 두 개를 빌드합니다.

   ```sh
   docker compose --env-file .env.docker config --quiet
   ```

   ```sh
   docker compose --env-file .env.docker build api web
   ```

3. 이미지 목록을 캡처합니다.

   ```sh
   docker images --filter 'reference=parkick-*:seminar'
   ```

4. 실행한 뒤 Compose 상태를 캡처합니다. 마이그레이션 컨테이너의 종료 코드 0은 정상입니다.

   ```sh
   docker compose --env-file .env.docker up -d --no-build
   ```

   ```sh
   docker compose --env-file .env.docker ps -a
   ```

   ```sh
   curl -fsS http://localhost:8082/api/health
   ```

5. 브라우저에서 `http://localhost:8082`를 열고 결과 화면을 캡처합니다. EC2에서 실행하는 경우 기존 SSH 연결에 로컬 포워딩 옵션 `-L 8082:127.0.0.1:8082`를 추가해 회사 PC 브라우저에서 엽니다. 포트가 사용 중이면 `.env.docker`에 `PARKICK_PORT`를 지정하고 브라우저와 포워딩 포트도 맞춥니다.

사진 AI와 챗봇은 실습용 모의 응답을 사용하며 사진은 로컬 볼륨에 저장합니다. 실시간 지도는 등록된 브라우저용 NAVER Maps 클라이언트 ID와 허용 URL이 필요합니다. 실습 초기화는 관리자·수거자 계정을 생성하지 않습니다. 보고서에는 실제로 확인한 화면과 기능을 기록합니다.

## Docker Hub 업로드

Docker Hub 계정에 로그인하고, 아래에서 `YOUR_DOCKERHUB_NAME`을 본인 계정명으로 바꿉니다.

```sh
docker login
```

```sh
docker tag parkick-frontend:seminar YOUR_DOCKERHUB_NAME/parkick-frontend:seminar
```

```sh
docker tag parkick-backend:seminar YOUR_DOCKERHUB_NAME/parkick-backend:seminar
```

```sh
docker push YOUR_DOCKERHUB_NAME/parkick-frontend:seminar
```

```sh
docker push YOUR_DOCKERHUB_NAME/parkick-backend:seminar
```

Docker Hub에서 두 저장소의 `seminar` 태그가 표시되는 화면을 캡처합니다. 보고서에는 `frontend/Dockerfile`과 `backend/Dockerfile` 전체, 검증에 사용한 환경과 명령, 이미지 목록, Compose 상태, 브라우저 결과, Docker Hub 태그 화면을 넣습니다.
