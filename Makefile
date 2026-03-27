.PHONY: install dev build start db-setup db-seed db-studio lint clean

install:
	npm install

dev:
	npm run dev

build:
	npm run build

start:
	npm run start

db-setup:
	npx prisma generate
	npx prisma db push
	npx tsx prisma/seed.ts

db-seed:
	npx tsx prisma/seed.ts

db-studio:
	npx prisma studio

lint:
	npm run lint

clean:
	rm -rf .next node_modules
