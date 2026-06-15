.PHONY: install run-backend run-frontend lint lint-frontend clean

install: install-backend install-frontend

install-backend:
	pip install -r backend/requirement.txt

install-frontend:
	npm --prefix frontend install

run-backend:
	cp -n backend/.env.example backend/.env 2>/dev/null || true
	cd backend && python3 -m uvicorn main:app --reload

run-frontend:
	npm --prefix frontend run dev

lint:
	ruff check backend/

lint-frontend:
	npm --prefix frontend run lint

clean:
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
	rm -rf frontend/node_modules
