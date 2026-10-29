FROM node:20-alpine

WORKDIR /app

# パッケージ定義を先にコピー
COPY package*.json ./

# コンテナ内部で直接依存関係をインストール
RUN npm install

# 残りのソースコードをコピー
COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]