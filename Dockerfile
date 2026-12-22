## 1단계: 빌드 (React 코드 -> 정적 파일)
# Node 24 이미지에서 시작, build 단계
# $BUILDPLATFORM: 빌드는 내 컴퓨터 CPU로 (결과물은 CPU와 상관없음)
FROM --platform=$BUILDPLATFORM node:24-alpine AS build
# 컨테이너 안의 작업 폴더
WORKDIR /app

# 라이브러리 목록 먼저 복사 (안 바뀌면 캐시를 재사용)
COPY package.json package-lock.json ./
# package-lock.json의 버전 그대로 설치
RUN npm ci

# 소스 코드 복사 후 정적 파일(dist) 만들기
COPY . .
RUN npm run build

## 2단계: 실행 (dist만 옮겨 담기)
# 실행에는 nginx만 있으면 돼서 이미지가 작아짐
FROM nginx:stable-alpine
# nginx 기본 설정을 우리 설정으로 교체
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 빌드 단계에서 만든 dist만 가져오기
COPY --from=build /app/dist /usr/share/nginx/html

# 이 앱이 쓰는 포트
EXPOSE 80