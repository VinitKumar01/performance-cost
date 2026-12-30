.PHONY: up down seed warmup bench psql logs

up:
	docker compose up -d --build --wait

down:
	docker compose down -v

seed:
	docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U app -d flowpulse -f /db/seed.sql

warmup:
	@echo "==> Running 5s warm-up (results discarded)..."
	@docker compose --profile bench run --rm k6 run --quiet /bench/warmup.js >/dev/null

bench: warmup
	@echo "==> Running 20s measured benchmark (20 VUs)..."
	@docker compose --profile bench run --rm k6 run --summary-trend-stats="avg,min,med,max,p(90),p(95),p(99)" /bench/load.js

psql:
	docker compose exec postgres psql -U app -d flowpulse

logs:
	docker compose logs -f --tail=100
