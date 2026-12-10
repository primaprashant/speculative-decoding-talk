.PHONY: install test demo bench lint format

install:  ## Install Python and the dependencies into .venv
	uv sync

test:  ## Correctness tests on tiny random models, no download (~25 s)
	uv run pytest -q

demo:  ## The race: plain vs speculative on one prompt (downloads ~8.5 GB the first time)
	uv run demo.py

bench:  ## Plain vs speculative on four kinds of text
	uv run bench.py --k 2 4 6

lint:  ## Check style
	uv run ruff check .
	uv run ruff format --check .

format:  ## Fix style
	uv run ruff format .
